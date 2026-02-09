# 🏗️ System Architecture

## 🗺️ System Diagram (Mermaid)

```mermaid
graph TD
    subgraph "Edge Layer (Mobile)"
        Farmer[Farmer App] --> |Offline Storage| IDB[(IndexedDB)]
        Farmer --> |Photo Capture| Cam[Camera API]
    end

    subgraph "AI Logic (Gemini API)"
        Flash[Gemini 3 Flash] --> |Vision Compliance| Analysis[Checklist Result]
        Pro[Gemini 3 Pro] --> |Forecasting| Forecast[Outbreak Prediction]
        TTS[Gemini 2.5 TTS] --> |Voice| Sahayak[AI Sahayak]
    end

    subgraph "Backend Services"
        Risk[Risk Engine] --> |Calculate Score| DB[(PostgreSQL)]
        Alerts[Alert Dispatcher] --> |FCM/SMS| Notif[Notification Service]
    end

    Farmer --> |Submit| Risk
    Risk --> Flash
    Vet[Vet Dashboard] --> |Review| DB
    Gov[Gov Analytics] --> |Query| Pro
    Pro --> DB
```

## 📊 Data Flow
1.  **Input:** Farmer uploads a photo of a footbath via the mobile checklist.
2.  **Inference:** Gemini 3 Flash analyzes the photo for `liquid_present` and `ppe_worn`.
3.  **Risk Calculation:** The Risk Engine consumes the AI score (40% weight), daily mortality (30%), and 7-day trend (30%).
4.  **Action:** If Risk Level transitions from `SAFE` to `HIGH`, an alert is dispatched via WebSockets to the Vet Dashboard.
5.  **Analytics:** Government officials run 14-day simulations where Gemini 3 Pro correlates weather humidity spikes with declining regional compliance to predict outbreaks.

## 🗄️ Database Schema (PostgreSQL)
*   `users`: RBAC for Farmers, Vets, and Gov.
*   `farms`: Spatial metadata (GIS) and current risk metrics.
*   `daily_checklists`: Time-series logs of compliance evidence.
*   `incidents`: Escalated biosecurity breaches or mortality spikes.
*   `risk_logs`: Audit trail of weighted scores for predictive modeling.

## 🔌 API Documentation (REST)
*   `POST /api/v1/compliance/verify`: Multimodal endpoint for Gemini Vision checks.
*   `GET /api/v1/risk/forecast`: Strategic district-level prediction.
*   `POST /api/v1/alerts/broadcast`: Regional notification trigger.
