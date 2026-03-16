# 🛡️ AI-Based Livestock Disease Surveillance Platform
### *Next-Gen Digital Biosecurity Management Platform*

**Hackathon Submission:** Gemini 3 Hackathon 2025
**Stakeholders:** Farmers, Veterinarians, Government Officials

**Deploy link:** https://gemini-powered-kheti-rakshak-sj81.vercel.app/

---

## 📖 Project Overview
Kheti-Rakshak is an end-to-end biosecurity platform designed to safeguard the Indian poultry industry. In rural India, biosecurity breaches often go unnoticed until a mass mortality event occurs. Our platform uses **Gemini 3** to provide real-time, offline-first compliance monitoring, intelligent triage for vets, and predictive outbreak forecasting for government authorities.

### 🔴 The Problem
*   **Rural Connectivity:** Farmers lack reliable internet for real-time reporting.
*   **Compliance Gaps:** Manual biosecurity checks are often falsified or misunderstood.
*   **Reactive Response:** Authorities usually respond *after* an outbreak, not before.

### 🟢 The Solution
*   **Gemini Vision AI:** Automated daily compliance checks via photo uploads (PPE, sanitation, bird health).
*   **AI Sahayak:** A multimodal, multi-language assistant for low-literacy farmers.
*   **Predictive Analytics:** 14-day outbreak forecasting using district-level data.
*   **Stakeholder Triage:** Interactive heatmaps for vets and strategic command for officials.

---

## 🛠️ Tech Stack
*   **Frontend:** React, Tailwind CSS, Recharts
*   **AI Engine:** Google Gemini API (Gemini 3 Pro, Gemini 3 Flash, Gemini 2.5 Flash TTS)
*   **Database:** PostgreSQL (Schema provided in `ARCHITECTURE.md`)
*   **Offline Support:** Service Workers + IndexedDB (Concept represented in UI)

---

## 🧠 Gemini 3 Integration
We leverage the full breadth of the Gemini family:
1.  **Gemini 3 Flash:** Real-time multimodal analysis for checklist compliance (PPE, Footbaths, Bird Health).
2.  **Gemini 3 Pro:** Complex reasoning for regional risk assessments and 14-day predictive forecasting.
3.  **Gemini 2.5 Flash TTS:** High-fidelity voice responses for the "AI Sahayak" assistant in multiple Indian languages.

---

## 🚀 Setup Instructions
1.  **Environment Variables:**
    ```env
    API_KEY=your_gemini_api_key
    ```
2.  **Installation:**
    ```bash
    npm install
    npm run start
    ```
3.  **Demo Access:**
    *   Navigate to the **"Hackathon Demo"** tab in the app.
    *   Use the **"Stakeholder Context"** dropdown in the top-right to switch between Farmer, Vet, and Gov views.

---

## 👥 Demo Credentials
The demo is pre-seeded. No login required.
*   **Farmer:** Ramesh Singh (Rohtak Cluster)
*   **Vet:** Dr. Sanjay Verma (Regional Triage)
*   **Gov:** Command Center (Predictive Analytics)
