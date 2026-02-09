
import { GoogleGenAI, Type, Modality, LiveServerMessage, Chat, GenerateContentResponse } from "@google/genai";
import { CertificationTier, CertificationROI, MarketplaceData, TrainingCurriculum, ProgressUpdate, GovBenefitsResponse } from "../types";

export type BiosecurityModelType = 'PPE_FOOTBATH' | 'ANIMAL_HEALTH' | 'FEED_WATER';

const BACKEND_URL = 'http://localhost:8000';

const SYSTEM_INSTRUCTIONS = {
  PPE_FOOTBATH: "Detect PPE and footbaths. Rules: 1. Presence of pit. 2. Liquid check. 3. Boots/Gloves check.",
  ANIMAL_HEALTH: "Poultry health expert. Detect sick/dead birds and count them.",
  FEED_WATER: "Farm hygiene auditor. Check lids, cleanliness, and pests."
};

// Token Tracking
let tokenUsage = { input: 0, output: 0 };

const trackUsage = (inputText: string, outputText: string) => {
  const inputTokens = Math.ceil(inputText.length / 4);
  const outputTokens = Math.ceil(outputText.length / 4);
  tokenUsage.input += inputTokens;
  tokenUsage.output += outputTokens;
};

export const getTokenUsage = () => tokenUsage;

export const checkBackendHealth = async () => {
  try {
    const response = await fetch(`${BACKEND_URL}/health`);
    return await response.json();
  } catch (e) {
    return { status: "offline", detail: "Using local demo mode" };
  }
};

export const calculateRiskViaBackend = async (checklistData: any) => {
  try {
    const response = await fetch(`${BACKEND_URL}/risk/calculate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ checklist: checklistData })
    });
    return await response.json();
  } catch (e) {
    return null;
  }
};

export const analyzeDiseaseViaBackend = async (file: File, animalType: string, symptoms?: string) => {
  try {
    const formData = new FormData();
    formData.append('image', file);
    formData.append('animal_type', animalType);
    if (symptoms) formData.append('symptoms', symptoms);

    const response = await fetch(`${BACKEND_URL}/ai/analyze-disease`, {
      method: 'POST',
      body: formData
    });
    return await response.json();
  } catch (e) {
    return null;
  }
};

export function encodeAudio(bytes: Uint8Array) {
  let binary = '';
  const len = bytes.byteLength;
  for (let i = 0; i < len; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

export function decodeAudio(base64: string) {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

export async function decodeAudioData(
  data: Uint8Array,
  ctx: AudioContext,
  sampleRate: number,
  numChannels: number,
): Promise<AudioBuffer> {
  const dataInt16 = new Int16Array(data.buffer);
  const frameCount = dataInt16.length / numChannels;
  const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);

  for (let channel = 0; channel < numChannels; channel++) {
    const channelData = buffer.getChannelData(channel);
    for (let i = 0; i < frameCount; i++) {
      channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
    }
  }
  return buffer;
}

export const connectLiveAssistant = (callbacks: any, language: string) => {
  const ai = new GoogleGenAI({ apiKey: import.meta.env.VITE_GEMINI_API_KEY });
  return ai.live.connect({
    model: 'gemini-2.5-flash-native-audio-preview-12-2025',
    callbacks,
    config: {
      responseModalities: [Modality.AUDIO],
      systemInstruction: `You are AI Sahayak, a biosecurity assistant for Indian farmers. Speak ${language}. Provide technical but encouraging advice.`,
      speechConfig: {
        voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Zephyr' } },
      },
    },
  });
};

export const runBiosecurityCheck = async (modelType: BiosecurityModelType, base64Image: string) => {
  const ai = new GoogleGenAI({ apiKey: import.meta.env.VITE_GEMINI_API_KEY });
  const schemas: Record<BiosecurityModelType, any> = {
    PPE_FOOTBATH: {
      type: Type.OBJECT,
      properties: {
        footbath_present: { type: Type.BOOLEAN },
        footbath_filled: { type: Type.BOOLEAN },
        ppe_worn: { type: Type.BOOLEAN },
        confidence: { type: Type.NUMBER },
        reasoning: { type: Type.STRING }
      },
      required: ["footbath_present", "footbath_filled", "ppe_worn", "confidence", "reasoning"]
    },
    ANIMAL_HEALTH: {
      type: Type.OBJECT,
      properties: {
        health_status: { type: Type.STRING },
        count: { type: Type.NUMBER },
        symptoms: { type: Type.ARRAY, items: { type: Type.STRING } },
        confidence: { type: Type.NUMBER },
        reasoning: { type: Type.STRING }
      },
      required: ["health_status", "count", "symptoms", "confidence", "reasoning"]
    },
    FEED_WATER: {
      type: Type.OBJECT,
      properties: {
        covered: { type: Type.BOOLEAN },
        clean: { type: Type.BOOLEAN },
        pest_signs: { type: Type.BOOLEAN },
        confidence: { type: Type.NUMBER },
        reasoning: { type: Type.STRING }
      },
      required: ["covered", "clean", "pest_signs", "confidence", "reasoning"]
    }
  };

  try {
    const promptText = "Analyze the compliance of this image and provide the results in JSON.";
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: {
        parts: [
          { inlineData: { mimeType: 'image/jpeg', data: base64Image.split(',')[1] } },
          { text: promptText }
        ]
      },
      config: {
        systemInstruction: SYSTEM_INSTRUCTIONS[modelType],
        responseMimeType: "application/json",
        responseSchema: schemas[modelType]
      }
    });

    const result = response.text || "{}";
    trackUsage(SYSTEM_INSTRUCTIONS[modelType] + promptText, result);
    return JSON.parse(result);
  } catch (error) {
    console.error(`Gemini ${modelType} analysis failed:`, error);
    return { status: "ERROR", reasoning: "Processing failed." };
  }
};

export const getCertificationRequirements = async (params: {
  animal_type: string;
  flock_size: number;
  state: string;
  current_tier: string;
  next_tier: string;
}): Promise<CertificationTier> => {
  const ai = new GoogleGenAI({ apiKey: import.meta.env.VITE_GEMINI_API_KEY });
  const promptText = `
    You are a livestock biosecurity certification expert designing tier-based certification programs for poultry and pig farmers in India.
  `;

  const response = await ai.models.generateContent({
    model: 'gemini-3-pro-preview',
    contents: { parts: [{ text: promptText }] },
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          tier: { type: Type.STRING },
          total_points_required: { type: Type.NUMBER },
          estimated_completion_time: { type: Type.STRING },
          certification_validity: { type: Type.STRING },
          requirements: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                id: { type: Type.STRING },
                category: { type: Type.STRING },
                name: { type: Type.STRING },
                description: { type: Type.STRING },
                criteria: {
                  type: Type.OBJECT,
                  properties: {
                    type: { type: Type.STRING },
                    target: { type: Type.NUMBER },
                    current_progress: { type: Type.NUMBER }
                  },
                  required: ["type", "target", "current_progress"]
                },
                verification_method: { type: Type.STRING },
                estimated_days: { type: Type.NUMBER },
                points_awarded: { type: Type.NUMBER },
                why_important: { type: Type.STRING },
                failure_conditions: { type: Type.STRING }
              },
              required: ["id", "category", "name", "description", "criteria", "verification_method", "points_awarded", "why_important", "failure_conditions"]
            }
          }
        },
        required: ["tier", "requirements", "total_points_required", "estimated_completion_time", "certification_validity"]
      }
    }
  });

  const result = response.text || "{}";
  trackUsage(promptText, result);
  return JSON.parse(result);
};

export const getCertificationROI = async (params: {
  current_tier: string;
  target_tier: string;
  flock_size: number;
  animal_type: string;
  avg_weight: number;
  batches_per_year: number;
  current_price: number;
  state: string;
}): Promise<CertificationROI> => {
  const ai = new GoogleGenAI({ apiKey: import.meta.env.VITE_GEMINI_API_KEY });
  const promptText = `
    You are an agricultural economist helping farmers understand the financial benefits of biosecurity certification in India.
  `;

  const response = await ai.models.generateContent({
    model: 'gemini-3-pro-preview',
    contents: { parts: [{ text: promptText }] },
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          current_status: {
            type: Type.OBJECT,
            properties: {
              tier: { type: Type.STRING },
              annual_revenue: { type: Type.NUMBER },
              annual_costs: { type: Type.NUMBER },
              net_profit: { type: Type.NUMBER },
              price_per_kg: { type: Type.NUMBER }
            },
            required: ["tier", "annual_revenue", "annual_costs", "net_profit", "price_per_kg"]
          },
          target_status: {
            type: Type.OBJECT,
            properties: {
              tier: { type: Type.STRING },
              annual_revenue: { type: Type.NUMBER },
              annual_costs: { type: Type.NUMBER },
              net_profit: { type: Type.NUMBER },
              price_per_kg: { type: Type.NUMBER }
            },
            required: ["tier", "annual_revenue", "annual_costs", "net_profit", "price_per_kg"]
          },
          financial_impact: {
            type: Type.OBJECT,
            properties: {
              extra_revenue_per_batch: { type: Type.NUMBER },
              extra_annual_revenue: { type: Type.NUMBER },
              extra_net_profit: { type: Type.NUMBER },
              percentage_increase: { type: Type.STRING }
            },
            required: ["extra_revenue_per_batch", "extra_annual_revenue", "extra_net_profit", "percentage_increase"]
          },
          additional_benefits: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                benefit: { type: Type.STRING },
                value: { type: Type.NUMBER },
                frequency: { type: Type.STRING },
                annual_value: { type: Type.NUMBER },
                source: { type: Type.STRING },
                current_loss: { type: Type.STRING },
                certified_loss: { type: Type.STRING },
                savings: { type: Type.NUMBER },
                explanation: { type: Type.STRING }
              },
              required: ["benefit"]
            }
          },
          investment_required: {
            type: Type.OBJECT,
            properties: {
              time_daily: { type: Type.STRING },
              infrastructure: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    item: { type: Type.STRING },
                    cost: { type: Type.NUMBER },
                    one_time: { type: Type.BOOLEAN }
                  },
                  required: ["item", "cost", "one_time"]
                }
              },
              total_investment: { type: Type.NUMBER }
            },
            required: ["time_daily", "infrastructure", "total_investment"]
          },
          roi_analysis: {
            type: Type.OBJECT,
            properties: {
              total_first_year_benefit: { type: Type.NUMBER },
              total_investment: { type: Type.NUMBER },
              break_even_days: { type: Type.NUMBER },
              first_year_roi: { type: Type.STRING },
              five_year_cumulative_benefit: { type: Type.NUMBER }
            },
            required: ["total_first_year_benefit", "total_investment", "break_even_days", "first_year_roi", "five_year_cumulative_benefit"]
          },
          simple_summary: { type: Type.STRING },
          call_to_action: { type: Type.STRING }
        },
        required: ["current_status", "target_status", "financial_impact", "additional_benefits", "investment_required", "roi_analysis", "simple_summary", "call_to_action"]
      }
    }
  });

  const result = response.text || "{}";
  trackUsage(promptText, result);
  return JSON.parse(result);
};

export const getMarketplaceListings = async (params: {
  tier: string;
  district: string;
  state: string;
  capacity: number;
  animal_type: string;
  certifications_list: string[];
  months_certified: number;
  incident_count: number;
}): Promise<MarketplaceData> => {
  const ai = new GoogleGenAI({ apiKey: import.meta.env.VITE_GEMINI_API_KEY });
  const promptText = `
    You are a B2B marketplace specialist creating buyer listings for certified farms in India.
  `;

  const response = await ai.models.generateContent({
    model: 'gemini-3-pro-preview',
    contents: { parts: [{ text: promptText }] },
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          available_buyers: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                id: { type: Type.STRING },
                company_name: { type: Type.STRING },
                buyer_type: { type: Type.STRING },
                logo_placeholder: { type: Type.STRING },
                certification_required: { type: Type.STRING },
                status: { type: Type.STRING },
                offer_details: {
                  type: Type.OBJECT,
                  properties: {
                    price_per_kg: { type: Type.NUMBER },
                    premium_vs_market: { type: Type.STRING },
                    volume_required: { type: Type.STRING },
                    contract_duration: { type: Type.STRING },
                    payment_terms: { type: Type.STRING },
                    delivery_location: { type: Type.STRING }
                  },
                  required: ["price_per_kg", "premium_vs_market", "volume_required", "contract_duration", "payment_terms", "delivery_location"]
                },
                requirements: { type: Type.ARRAY, items: { type: Type.STRING } },
                why_good_opportunity: { type: Type.STRING },
                estimated_monthly_revenue: { type: Type.NUMBER }
              },
              required: ["id", "company_name", "buyer_type", "logo_placeholder", "certification_required", "status", "offer_details", "requirements", "why_good_opportunity"]
            }
          },
          locked_buyers: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                id: { type: Type.STRING },
                company_name: { type: Type.STRING },
                buyer_type: { type: Type.STRING },
                logo_placeholder: { type: Type.STRING },
                certification_required: { type: Type.STRING },
                status: { type: Type.STRING },
                unlock_message: { type: Type.STRING },
                offer_details: {
                  type: Type.OBJECT,
                  properties: {
                    price_per_kg: { type: Type.NUMBER },
                    premium_vs_market: { type: Type.STRING },
                    volume_required: { type: Type.STRING }
                  },
                  required: ["price_per_kg", "premium_vs_market", "volume_required"]
                },
                potential_monthly_revenue: { type: Type.NUMBER },
                days_to_unlock: { type: Type.NUMBER }
              },
              required: ["id", "company_name", "buyer_type", "logo_placeholder", "certification_required", "status", "unlock_message", "offer_details", "potential_monthly_revenue"]
            }
          },
          marketplace_statistics: {
            type: Type.OBJECT,
            properties: {
              total_active_buyers: { type: Type.NUMBER },
              available_to_you: { type: Type.NUMBER },
              locked_for_you: { type: Type.NUMBER },
              average_premium_vs_local_market: { type: Type.STRING },
              farms_already_connected: { type: Type.NUMBER }
            },
            required: ["total_active_buyers", "available_to_you", "locked_for_you", "average_premium_vs_local_market", "farms_already_connected"]
          },
          success_story: {
            type: Type.OBJECT,
            properties: {
              farmer_name: { type: Type.STRING },
              location: { type: Type.STRING },
              testimonial: { type: Type.STRING },
              income_increase: { type: Type.STRING }
            },
            required: ["farmer_name", "location", "testimonial", "income_increase"]
          }
        },
        required: ["available_buyers", "locked_buyers", "marketplace_statistics", "success_story"]
      }
    }
  });

  const result = response.text || "{}";
  trackUsage(promptText, result);
  return JSON.parse(result);
};

export const getTrainingCurriculum = async (params: {
  animal_type: string;
  current_tier: string;
  state: string;
  language: string;
}): Promise<TrainingCurriculum> => {
  const ai = new GoogleGenAI({ apiKey: import.meta.env.VITE_GEMINI_API_KEY });
  const promptText = `
    You are an agricultural extension specialist designing training modules for poultry/pig farmers in India seeking Gold biosecurity certification.
  `;

  const response = await ai.models.generateContent({
    model: 'gemini-3-pro-preview',
    contents: { parts: [{ text: promptText }] },
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          curriculum: {
            type: Type.OBJECT,
            properties: {
              certification_tier: { type: Type.STRING },
              total_modules: { type: Type.NUMBER },
              estimated_total_time: { type: Type.STRING },
              pass_requirement: { type: Type.STRING },
              modules: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    module_id: { type: Type.STRING },
                    title: { type: Type.STRING },
                    subtitle: { type: Type.STRING },
                    duration_minutes: { type: Type.NUMBER },
                    difficulty: { type: Type.STRING },
                    learning_objectives: { type: Type.ARRAY, items: { type: Type.STRING } },
                    topics: { type: Type.ARRAY, items: { type: Type.STRING } },
                    content_format: {
                      type: Type.OBJECT,
                      properties: {
                        video: {
                          type: Type.OBJECT,
                          properties: {
                            title: { type: Type.STRING },
                            duration: { type: Type.STRING },
                            language_available: { type: Type.ARRAY, items: { type: Type.STRING } },
                            key_scenes: { type: Type.ARRAY, items: { type: Type.STRING } }
                          }
                        },
                        infographic: { type: Type.STRING },
                        interactive_demo: { type: Type.STRING }
                      }
                    },
                    real_world_scenarios: {
                      type: Type.ARRAY,
                      items: {
                        type: Type.OBJECT,
                        properties: {
                          scenario: { type: Type.STRING },
                          correct_action: { type: Type.STRING },
                          why_important: { type: Type.STRING }
                        },
                        required: ["scenario", "correct_action", "why_important"]
                      }
                    },
                    quiz: {
                      type: Type.OBJECT,
                      properties: {
                        passing_score: { type: Type.NUMBER },
                        total_questions: { type: Type.NUMBER },
                        questions: {
                          type: Type.ARRAY,
                          items: {
                            type: Type.OBJECT,
                            properties: {
                              id: { type: Type.STRING },
                              question: { type: Type.STRING },
                              options: { type: Type.ARRAY, items: { type: Type.STRING } },
                              correct_answer: { type: Type.STRING },
                              explanation: { type: Type.STRING }
                            },
                            required: ["id", "question", "options", "correct_answer", "explanation"]
                          }
                        }
                      },
                      required: ["passing_score", "total_questions", "questions"]
                    },
                    certificate_earned: { type: Type.STRING },
                    points_toward_gold: { type: Type.NUMBER }
                  },
                  required: ["module_id", "title", "duration_minutes", "learning_objectives", "quiz", "points_toward_gold"]
                }
              }
            },
            required: ["certification_tier", "total_modules", "modules"]
          },
          progress_tracking: {
            type: Type.OBJECT,
            properties: {
              modules_completed: { type: Type.NUMBER },
              total_time_spent: { type: Type.NUMBER },
              average_quiz_score: { type: Type.NUMBER },
              badges_earned: { type: Type.ARRAY, items: { type: Type.STRING } },
              percent_complete: { type: Type.NUMBER }
            },
            required: ["modules_completed", "percent_complete"]
          },
          unlock_schedule: {
            type: Type.OBJECT,
            properties: {
              recommendation: { type: Type.STRING },
              estimated_completion: { type: Type.STRING }
            },
            required: ["recommendation", "estimated_completion"]
          }
        },
        required: ["curriculum", "progress_tracking", "unlock_schedule"]
      }
    }
  });

  const result = response.text || "{}";
  trackUsage(promptText, result);
  return JSON.parse(result);
};

export const getPersonalizedProgressUpdate = async (params: {
  farmer_name: string;
  current_tier: string;
  days_since_start: number;
  progress_percentage: number;
  streak_days: number;
  modules_completed: number;
  zero_mortality_days: number;
  vet_inspection_status: string;
  photo_compliance: number;
  incomplete_requirements: string[];
}): Promise<ProgressUpdate> => {
  const ai = new GoogleGenAI({ apiKey: import.meta.env.VITE_GEMINI_API_KEY });
  const promptText = `
    You are a supportive agricultural coach helping a farmer progress toward their certification goal in India.
  `;

  const response = await ai.models.generateContent({
    model: 'gemini-3-pro-preview',
    contents: { parts: [{ text: promptText }] },
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          greeting: { type: Type.STRING },
          milestone_celebration: {
            type: Type.OBJECT,
            properties: {
              achievement: { type: Type.STRING },
              impact: { type: Type.STRING },
              badge_earned: { type: Type.STRING },
              points_earned: { type: Type.NUMBER }
            },
            required: ["achievement", "impact", "badge_earned", "points_earned"]
          },
          current_status: {
            type: Type.OBJECT,
            properties: {
              tier: { type: Type.STRING },
              progress_to_gold: { type: Type.STRING },
              days_remaining_estimate: { type: Type.STRING },
              visual: { type: Type.STRING }
            },
            required: ["tier", "progress_to_gold", "days_remaining_estimate", "visual"]
          },
          what_you_have_achieved: { type: Type.ARRAY, items: { type: Type.STRING } },
          your_next_3_steps: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                step: { type: Type.STRING },
                why: { type: Type.STRING },
                time_required: { type: Type.STRING },
                deadline: { type: Type.STRING }
              },
              required: ["step", "why", "time_required", "deadline"]
            }
          },
          financial_reminder: {
            type: Type.OBJECT,
            properties: {
              message: { type: Type.STRING },
              breakdown: { type: Type.STRING },
              annual_impact: { type: Type.STRING }
            },
            required: ["message", "breakdown", "annual_impact"]
          },
          motivational_message: { type: Type.STRING },
          peer_comparison: {
            type: Type.OBJECT,
            properties: {
              message: { type: Type.STRING },
              insight: { type: Type.STRING }
            },
            required: ["message", "insight"]
          },
          quick_wins: { type: Type.ARRAY, items: { type: Type.STRING } },
          support_available: {
            type: Type.OBJECT,
            properties: {
              chat_with_expert: { type: Type.STRING },
              video_tutorial: { type: Type.STRING },
              farmer_community: { type: Type.STRING }
            },
            required: ["chat_with_expert", "video_tutorial", "farmer_community"]
          }
        },
        required: ["greeting", "milestone_celebration", "current_status", "what_you_have_achieved", "your_next_3_steps", "financial_reminder", "motivational_message", "peer_comparison", "quick_wins", "support_available"]
      }
    }
  });

  const result = response.text || "{}";
  trackUsage(promptText, result);
  return JSON.parse(result);
};

export const getGovernmentBenefits = async (params: {
  state: string;
  district: string;
  tier: string;
  animal_type: string;
  size_category: string;
}): Promise<GovBenefitsResponse> => {
  const ai = new GoogleGenAI({ apiKey: import.meta.env.VITE_GEMINI_API_KEY });
  const promptText = `
    You are a government agriculture scheme expert helping farmers understand benefits available through biosecurity certification.
    
    FARMER PROFILE:
    - State: ${params.state}
    - District: ${params.district}
    - Certification Tier: ${params.tier}
    - Farm Type: ${params.animal_type}
    - Farm Size: ${params.size_category}
    
    TASK:
    Research and explain ALL central and state government benefits available to this farmer based on their biosecurity certification.
    Use ONLY real Indian government schemes (NLM, Rashtriya Gokul Mission, KCC, state-specific ones).
  `;

  const response = await ai.models.generateContent({
    model: 'gemini-3-pro-preview',
    contents: { parts: [{ text: promptText }] },
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          farmer_location: {
            type: Type.OBJECT,
            properties: {
              state: { type: Type.STRING },
              district: { type: Type.STRING }
            },
            required: ["state", "district"]
          },
          current_tier: { type: Type.STRING },
          total_benefits_unlocked: { type: Type.NUMBER },
          total_annual_value: { type: Type.STRING },
          benefits: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                id: { type: Type.STRING },
                scheme_name: { type: Type.STRING },
                department: { type: Type.STRING },
                tier_required: { type: Type.STRING },
                status: { type: Type.STRING },
                benefit_type: { type: Type.STRING },
                monetary_value: {
                  type: Type.OBJECT,
                  properties: {
                    amount: { type: Type.NUMBER },
                    frequency: { type: Type.STRING },
                    annual_total: { type: Type.NUMBER },
                    currency: { type: Type.STRING },
                    subsidy_percentage: { type: Type.NUMBER },
                    annual_savings: { type: Type.NUMBER }
                  }
                },
                eligibility_criteria: { type: Type.ARRAY, items: { type: Type.STRING } },
                how_to_claim: {
                  type: Type.OBJECT,
                  properties: {
                    method: { type: Type.STRING },
                    steps: { type: Type.ARRAY, items: { type: Type.STRING } },
                    required_documents: { type: Type.ARRAY, items: { type: Type.STRING } },
                    processing_time: { type: Type.STRING },
                    payment_mode: { type: Type.STRING }
                  },
                  required: ["method", "steps"]
                },
                contact_for_queries: {
                  type: Type.OBJECT,
                  properties: {
                    helpline: { type: Type.STRING },
                    email: { type: Type.STRING },
                    office: { type: Type.STRING }
                  }
                },
                auto_claim_available: { type: Type.BOOLEAN },
                auto_claim_explanation: { type: Type.STRING },
                renewal: { type: Type.STRING }
              },
              required: ["id", "scheme_name", "department", "tier_required", "status", "benefit_type", "how_to_claim"]
            }
          },
          locked_benefits: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                id: { type: Type.STRING },
                scheme_name: { type: Type.STRING },
                tier_required: { type: Type.STRING },
                status: { type: Type.STRING },
                unlock_message: { type: Type.STRING },
                monetary_value: { type: Type.OBJECT },
                why_worth_upgrading: { type: Type.STRING },
                days_to_unlock: { type: Type.NUMBER }
              },
              required: ["id", "scheme_name", "tier_required", "status", "unlock_message"]
            }
          },
          state_specific_schemes: { type: Type.OBJECT },
          how_our_app_helps: { type: Type.ARRAY, items: { type: Type.STRING } },
          total_first_year_benefit_summary: {
            type: Type.OBJECT,
            properties: {
              direct_subsidies: { type: Type.NUMBER },
              insurance_savings: { type: Type.NUMBER },
              reduced_mortality_savings: { type: Type.NUMBER },
              total: { type: Type.NUMBER },
              message: { type: Type.STRING }
            },
            required: ["direct_subsidies", "total", "message"]
          }
        },
        required: ["farmer_location", "current_tier", "total_benefits_unlocked", "total_annual_value", "benefits", "locked_benefits", "total_first_year_benefit_summary"]
      }
    }
  });

  const result = response.text || "{}";
  trackUsage(promptText, result);
  return JSON.parse(result);
};

export const getAssistantChatResponse = async (message: string, history: any[], language: string = 'en') => {
  const ai = new GoogleGenAI({ apiKey: import.meta.env.VITE_GEMINI_API_KEY });
  const systemInstruction = `You are AI Sahayak, for Indian farmers. Speak ${language}.`;
  const chat: Chat = ai.chats.create({
    model: 'gemini-3-pro-preview',
    config: { systemInstruction },
    history: history
  });

  const response: GenerateContentResponse = await chat.sendMessage({ message });
  const result = response.text || "";
  trackUsage(systemInstruction + message, result);
  return result;
};

export const getOutbreakForecast = async (district: string, historicalData: any) => {
  const ai = new GoogleGenAI({ apiKey: import.meta.env.VITE_GEMINI_API_KEY });
  const systemInstruction = "Epidemiological forecast model. Return JSON.";
  const promptText = `Generate an outbreak forecast for ${district} based on ${JSON.stringify(historicalData)}.`;
  const response = await ai.models.generateContent({
    model: 'gemini-3-pro-preview',
    contents: { parts: [{ text: promptText }] },
    config: { 
      systemInstruction, 
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          district: { type: Type.STRING },
          probability: { type: Type.NUMBER },
          daysToPeak: { type: Type.INTEGER },
          confidenceInterval: { type: Type.ARRAY, items: { type: Type.NUMBER } },
          riskAssessment: { type: Type.STRING },
          preventiveActions: { type: Type.ARRAY, items: { type: Type.STRING } },
          contributingFactors: { type: Type.ARRAY, items: { type: Type.STRING } }
        },
        required: ["district", "probability", "daysToPeak", "confidenceInterval", "riskAssessment", "preventiveActions", "contributingFactors"]
      }
    }
  });
  const result = response.text || "{}";
  trackUsage(systemInstruction + promptText, result);
  return JSON.parse(result);
};

export const analyzeDiseaseSymptoms = async (base64Image: string, animalType: string, symptoms?: string) => {
  const ai = new GoogleGenAI({ apiKey: import.meta.env.VITE_GEMINI_API_KEY });
  const systemInstruction = "Veterinary expert. Return JSON assessment.";
  const promptText = `Analyze ${animalType}. Symptoms: ${symptoms || 'None'}.`;
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: {
      parts: [
        { inlineData: { mimeType: 'image/jpeg', data: base64Image.split(',')[1] } },
        { text: promptText }
      ]
    },
    config: { 
      systemInstruction, 
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          health_status: { type: Type.STRING },
          severity: { type: Type.STRING },
          suspected_issue: { type: Type.STRING },
          immediate_actions: { type: Type.ARRAY, items: { type: Type.STRING } },
          confidence: { type: Type.NUMBER },
          reasoning: { type: Type.STRING }
        },
        required: ["health_status", "severity", "suspected_issue", "immediate_actions", "confidence", "reasoning"]
      }
    }
  });
  const result = response.text || "{}";
  trackUsage(systemInstruction + promptText, result);
  return JSON.parse(result);
};

export const generateIncidentSummary = async (incidentData: any) => {
  const ai = new GoogleGenAI({ apiKey: import.meta.env.VITE_GEMINI_API_KEY });
  const systemInstruction = "Professional vet summary as JSON.";
  const promptText = `Generate summary for ${JSON.stringify(incidentData)}`;
  const response = await ai.models.generateContent({
    model: 'gemini-3-pro-preview',
    contents: { parts: [{ text: promptText }] },
    config: { 
      systemInstruction, 
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          summary: { type: Type.STRING },
          biosecurity_issues: { type: Type.ARRAY, items: { type: Type.STRING } },
          recommended_actions: { type: Type.ARRAY, items: { type: Type.STRING } }
        },
        required: ["summary", "biosecurity_issues", "recommended_actions"]
      }
    }
  });
  const result = response.text || "{}";
  trackUsage(systemInstruction + promptText, result);
  return JSON.parse(result);
};

export const generateGovInsights = async (regionalStats: any) => {
  const ai = new GoogleGenAI({ apiKey: import.meta.env.VITE_GEMINI_API_KEY });
  const promptText = `Analyze stats: ${JSON.stringify(regionalStats)}`;
  const response = await ai.models.generateContent({
    model: 'gemini-3-pro-preview',
    contents: { parts: [{ text: promptText }] },
    config: { tools: [{ googleSearch: {} }] }
  });
  const resultText = response.text || "";
  return { executive_summary: resultText, risk_assessment: [], policy_recommendations: [], sources: [] };
};
