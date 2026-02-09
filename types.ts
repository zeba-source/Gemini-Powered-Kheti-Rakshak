
export enum UserRole {
  FARMER = 'FARMER',
  VET = 'VET',
  GOV = 'GOV'
}

export enum RiskLevel {
  SAFE = 'SAFE',
  MODERATE = 'MODERATE',
  HIGH = 'HIGH'
}

export enum AlertPriority {
  P0 = 'CRITICAL',
  P1 = 'WARNING',
  P2 = 'ROUTINE'
}

export type AlertCategory = 
  | 'DAILY_REMINDER' 
  | 'RISK_TRANSITION' 
  | 'MORTALITY_SPIKE' 
  | 'COMPLIANCE_VIOLATION' 
  | 'OUTBREAK_PREDICTION'
  | 'WEEKLY_SUMMARY';

export interface Alert {
  id: string;
  targetId: string;
  category: AlertCategory;
  priority: AlertPriority;
  stakeholder: UserRole;
  title: string;
  message: string;
  suggestedActions?: string[];
  channels: ('APP' | 'SMS' | 'EMAIL' | 'VOIP')[];
  status: 'SENT' | 'READ' | 'ACTIONED';
  timestamp: string;
  metadata?: any;
}

export interface User {
  id: string;
  name: string;
  role: UserRole;
  email: string;
}

export interface Farm {
  id: string;
  ownerId: string;
  name: string;
  location: { lat: number; lng: number };
  type: string;
  lastRiskScore: number;
}

export interface RegionalStats {
  district: string;
  complianceRate: number;
  mortalityRate: number;
  activeIncidents: number;
  riskTrend: 'improving' | 'declining' | 'stable';
  outbreakProbability: number;
}

export interface RiskDataPoint {
  date: string;
  score: number;
}

export interface Incident {
  id: string;
  farmId: string;
  reportedBy: string;
  type: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  description: string;
  status: 'open' | 'investigating' | 'resolved';
  createdAt: string;
}

export interface OutbreakForecast {
  district: string;
  probability: number;
  daysToPeak: number;
  confidenceInterval: [number, number];
  riskAssessment: string;
  preventiveActions: string[];
  contributingFactors: string[];
}

export interface CertificationRequirement {
  id: string;
  category: string;
  name: string;
  description: string;
  criteria: {
    type: string;
    target: number;
    current_progress: number;
  };
  verification_method: string;
  estimated_days: number;
  points_awarded: number;
  why_important: string;
  failure_conditions: string;
}

export interface CertificationTier {
  tier: string;
  requirements: CertificationRequirement[];
  total_points_required: number;
  estimated_completion_time: string;
  certification_validity: string;
}

export interface CertificationROI {
  current_status: {
    tier: string;
    annual_revenue: number;
    annual_costs: number;
    net_profit: number;
    price_per_kg: number;
  };
  target_status: {
    tier: string;
    annual_revenue: number;
    annual_costs: number;
    net_profit: number;
    price_per_kg: number;
  };
  financial_impact: {
    extra_revenue_per_batch: number;
    extra_annual_revenue: number;
    extra_net_profit: number;
    percentage_increase: string;
  };
  additional_benefits: {
    benefit: string;
    value?: number;
    frequency?: string;
    annual_value?: number;
    source?: string;
    current_loss?: string;
    certified_loss?: string;
    savings?: number;
    explanation?: string;
  }[];
  investment_required: {
    time_daily: string;
    infrastructure: {
      item: string;
      cost: number;
      one_time: boolean;
    }[];
    total_investment: number;
  };
  roi_analysis: {
    total_first_year_benefit: number;
    total_investment: number;
    break_even_days: number;
    first_year_roi: string;
    five_year_cumulative_benefit: number;
  };
  simple_summary: string;
  call_to_action: string;
}

export interface BuyerListing {
  id: string;
  company_name: string;
  buyer_type: string;
  logo_placeholder: string;
  certification_required: string;
  status: 'available' | 'locked';
  offer_details: {
    price_per_kg: number;
    premium_vs_market: string;
    volume_required: string;
    contract_duration: string;
    payment_terms: string;
    delivery_location: string;
  };
  requirements: string[];
  why_good_opportunity: string;
  unlock_message?: string;
  potential_monthly_revenue?: number;
  estimated_monthly_revenue?: number;
  days_to_unlock?: number;
}

export interface MarketplaceData {
  available_buyers: BuyerListing[];
  locked_buyers: BuyerListing[];
  marketplace_statistics: {
    total_active_buyers: number;
    available_to_you: number;
    locked_for_you: number;
    average_premium_vs_local_market: string;
    farms_already_connected: number;
  };
  success_story: {
    farmer_name: string;
    location: string;
    testimonial: string;
    income_increase: string;
  };
}

export interface TrainingModule {
  module_id: string;
  title: string;
  subtitle: string;
  duration_minutes: number;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  learning_objectives: string[];
  topics: string[];
  content_format: {
    video?: {
      title: string;
      duration: string;
      language_available: string[];
      key_scenes: string[];
    };
    infographic?: string;
    interactive_demo?: string;
  };
  real_world_scenarios: {
    scenario: string;
    correct_action: string;
    why_important: string;
  }[];
  quiz: {
    passing_score: number;
    total_questions: number;
    questions: {
      id: string;
      question: string;
      options: string[];
      correct_answer: string;
      explanation: string;
    }[];
  };
  certificate_earned: string;
  points_toward_gold: number;
}

export interface TrainingCurriculum {
  curriculum: {
    certification_tier: string;
    total_modules: number;
    estimated_total_time: string;
    pass_requirement: string;
    modules: TrainingModule[];
  };
  progress_tracking: {
    modules_completed: number;
    total_time_spent: number;
    average_quiz_score: number;
    badges_earned: string[];
    percent_complete: number;
  };
  unlock_schedule: {
    recommendation: string;
    estimated_completion: string;
  };
}

export interface ProgressUpdate {
  greeting: string;
  milestone_celebration: {
    achievement: string;
    impact: string;
    badge_earned: string;
    points_earned: number;
  };
  current_status: {
    tier: string;
    progress_to_gold: string;
    days_remaining_estimate: string;
    visual: string;
  };
  what_you_have_achieved: string[];
  your_next_3_steps: {
    step: string;
    why: string;
    time_required: string;
    deadline: string;
  }[];
  financial_reminder: {
    message: string;
    breakdown: string;
    annual_impact: string;
  };
  motivational_message: string;
  peer_comparison: {
    message: string;
    insight: string;
  };
  quick_wins: string[];
  support_available: {
    chat_with_expert: string;
    video_tutorial: string;
    farmer_community: string;
  };
}

export interface GovBenefit {
  id: string;
  scheme_name: string;
  department: string;
  tier_required: string;
  status: 'unlocked' | 'locked';
  benefit_type: string;
  monetary_value: {
    amount?: number;
    frequency?: string;
    annual_total?: number;
    currency?: string;
    subsidy_percentage?: number;
    typical_premium_without?: number;
    typical_premium_with?: number;
    annual_savings?: number;
    interest_rate_difference?: string;
    typical_loan_amount?: number;
    annual_interest_savings?: number;
    '5_year_savings'?: number;
  };
  eligibility_criteria?: string[];
  how_to_claim: {
    method: string;
    steps: string[];
    required_documents?: string[];
    processing_time?: string;
    payment_mode?: string;
  };
  contact_for_queries?: {
    helpline: string;
    email: string;
    office: string;
  };
  auto_claim_available?: boolean;
  auto_claim_explanation?: string;
  renewal?: string;
  how_it_works?: string;
  unlock_message?: string;
  why_worth_upgrading?: string;
  days_to_unlock?: number;
}

export interface GovBenefitsResponse {
  farmer_location: {
    state: string;
    district: string;
  };
  current_tier: string;
  total_benefits_unlocked: number;
  total_annual_value: string;
  benefits: GovBenefit[];
  locked_benefits: GovBenefit[];
  state_specific_schemes: {
    [key: string]: string[];
  };
  how_our_app_helps: string[];
  total_first_year_benefit_summary: {
    direct_subsidies: number;
    insurance_savings: number;
    reduced_mortality_savings: number;
    total: number;
    message: string;
  };
}
