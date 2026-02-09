# 🧬 Gemini Integration Strategy

## 🎯 Model Selection Rationale

| Task | Model | Rationale |
| :--- | :--- | :--- |
| **Checklist Vision** | `gemini-3-flash-preview` | Sub-second latency for real-time camera feedback. Low cost for high-volume daily uploads. |
| **Outbreak Forecast** | `gemini-3-pro-preview` | Requires high-context reasoning over multi-dimensional time-series data (weather + compliance + mortality). |
| **AI Sahayak (Chat)** | `gemini-3-pro-preview` | Nuanced understanding of local dialects and complex agricultural advice. |
| **Voice Feedback** | `gemini-2.5-flash-tts` | Provides human-like, multi-speaker support for low-literacy farmers in rural environments. |

---

## 🛠️ Prompt Engineering Strategies

### 1. Multimodal Compliance Check
We use **JSON Output Steering** with Gemini 3 Flash to ensure deterministic results for our Risk Engine.
*   **System Prompt:** `You are a specialized Biosecurity Vision Agent. Detect if a footbath is present and if PPE is worn. Output MUST be valid JSON.`
*   **Chain of Thought:** The model is instructed to locate the ground plane, identify the disinfection container, and then check for liquid reflection before making a final boolean decision.

### 2. Predictive Forecasting
We use **Structured Time-Series Analysis** with Gemini 3 Pro.
*   **Context Injection:** We feed the model a JSON blob containing:
    *   Last 14 days of mortality counts.
    *   Regional compliance averages.
    *   External weather forecast (Humidity/Temp).
*   **Output:** The model calculates `outbreak_probability` (0.0 - 1.0) and provides `days_to_peak` estimates.

---

## ⚙️ Implementation Examples

### Multimodal Vision Call
```typescript
const response = await ai.models.generateContent({
  model: 'gemini-3-flash-preview',
  contents: {
    parts: [
      { inlineData: { mimeType: 'image/jpeg', data: base64Image } },
      { text: "Check if the farmer is wearing boots and gloves." }
    ]
  },
  config: {
    responseMimeType: "application/json",
    responseSchema: { ... }
  }
});
```

### Multilingual TTS Call
```typescript
const response = await ai.models.generateContent({
  model: "gemini-2.5-flash-preview-tts",
  contents: [{ parts: [{ text: "नमस्ते, आपका फॉर्म आज सुरक्षित है।" }] }],
  config: {
    responseModalities: [Modality.AUDIO],
    speechConfig: {
      voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Kore' } },
    },
  },
});
```
