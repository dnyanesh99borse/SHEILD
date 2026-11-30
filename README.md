<div align="center">

<img width="1917" height="1080" alt="Screenshot 2026-11-30 151405" src="https://github.com/user-attachments/assets/d0ccb784-a9f0-4175-be67-bc46231f5e7e" />



# 🌸 SHIELD
### Gender Equity Intelligence Platform

**Bridging the Gender Gap Through Data, Technology & AI**

> *She Was Born Equal. Treated Less.*

An AI-powered platform that turns gender equity data into awareness, insight, and action.

<br>

[![Live Website](https://img.shields.io/badge/🌐_Live_Website-Visit_SHIELD-2E8B57?style=for-the-badge)](https://sheild-six.vercel.app/)
[![GitHub](https://img.shields.io/badge/GitHub-Source_Code-181717?style=for-the-badge&logo=github)](https://github.com/dnyanesh99borse/SHEILD)

[![React](https://img.shields.io/badge/Frontend-React-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![Node.js](https://img.shields.io/badge/Backend-Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)](https://nodejs.org/)
[![Vercel](https://img.shields.io/badge/Deployed_on-Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white)](https://sheild-six.vercel.app/)

<br>

**Explore. Understand. Empower.**

</div>

---

## 📌 Table of Contents

- [About SHIELD](#-about-shield)
- [The Problem](#-the-problem)
- [Our Vision](#-our-vision)
- [Key Features](#-key-features)
- [Platform Screenshots](#-platform-screenshots)
- [Technology Stack](#-technology-stack)
- [System Architecture](#-system-architecture)
- [How SHIELD Works](#-how-shield-works)
- [Project Structure](#-project-structure)
- [Getting Started](#-getting-started)
- [Environment Variables](#-environment-variables)
- [API Overview](#-api-overview)
- [Database & Data Management](#-database--data-management)
- [Deployment](#-deployment)
- [Security](#-security)
- [Future Enhancements](#-future-enhancements)
- [Contributing](#-contributing)
- [Acknowledgements](#-acknowledgements)
- [Author](#-author)
- [License](#-license)

---

## 🌍 About SHIELD

**SHIELD (Gender Equity Intelligence Platform)** is a technology-driven initiative that uses data analytics, artificial intelligence, and accessible design to understand, visualize, and address gender inequality.

It brings gender equity indicators, district-level insights, an AI-powered assistant, and awareness resources into one unified ecosystem. Instead of treating gender inequality as an abstract social issue, SHIELD makes it **measurable, understandable, and actionable**.

Through interactive visualizations and conversational AI, users can explore regional disparities, understand key indicators, and find reliable information about gender equality.

### 🎯 Our Mission

> To make gender equity information more accessible, transparent, and actionable by combining technology, data, and artificial intelligence.

---

## ⚠️ The Problem

Gender inequality affects access to education, healthcare, economic opportunity, safety, and social participation. Several barriers make it hard to understand and address:

| Challenge | Impact |
|---|---|
| **Fragmented information** | Gender-related indicators are scattered across many sources |
| **Limited accessibility** | Complex datasets are hard for ordinary citizens to interpret |
| **Lack of regional visibility** | Local disparities hide behind national averages |
| **Information gaps** | Reliable, understandable resources are hard to find |
| **Limited data interaction** | Traditional dashboards lack conversational, user-friendly exploration |

SHIELD addresses these challenges through one integrated, data-driven platform.

---

## 💡 Our Vision

> A world where gender equity is not just discussed, but **measured, understood, and actively improved.**

- Citizens can explore gender-related information easily
- Regional disparities become more visible
- Data supports better-informed decisions
- AI makes complex information easier to understand
- Awareness and technology work together to create meaningful change

---

## ✨ Key Features

### 🗺️ Interactive Gender Equity Risk Map
Explore geographical variations in gender equity across regions, down to the district level. `[VERIFY: describe the map interactions, e.g. hover details, color-coded risk levels, filters]`

### 🤖 AI-Powered Assistant
A conversational assistant that explains indicators, answers questions about gender equity, and helps users navigate the platform in plain language. `[VERIFY: name the model/API and what it can answer]`

### 📊 District-Level Insights
Region-specific indicators that surface disparities national statistics hide. `[VERIFY: list indicators, e.g. education, health, economic participation, safety]`

### 📚 Awareness & Resources
Curated, easy-to-understand information on gender-related issues, so that awareness leads to action. `[VERIFY]`

### 📱 Accessible, Responsive Experience
A clean interface designed so non-technical users can explore complex data. `[VERIFY: mention mobile support, accessibility choices]`

---

## 🖼️ Platform Screenshots

<table>
  <tr>
    <td align="center" width="50%">
      <b>🏠 Home</b><br><br>
      <img width="100%" alt="SHIELD Home" src="https://github.com/user-attachments/assets/37412063-ba81-4f71-a2fd-4242948e72f5" />
    </td>
    <td align="center" width="50%">
      <b>🗺️ Risk Map</b><br><br>
      <img width="100%" alt="SHIELD Risk Map" src="https://github.com/user-attachments/assets/0a6f642d-2142-4223-8d06-f1340a2d86de" />
    </td>
  </tr>
  <tr>
    <td align="center" width="50%">
      <b>🤖 AI Assistant</b><br><br>
      <img width="100%" alt="SHIELD AI Assistant" src="https://github.com/user-attachments/assets/989c15df-a809-4915-83eb-b829e5921548" />
    </td>
    <td align="center" width="50%">
      <b>📊 District Insights</b><br><br>
      <img width="100%" alt="SHIELD District Insights" src="https://github.com/user-attachments/assets/4213f181-3f0a-46c1-82b8-f7c81cdc0de8" />
    </td>
  </tr>
</table>

---

## 🧰 Technology Stack

| Layer | Technologies |
|---|---|
| **Frontend** | React `[VERIFY: + Vite/CRA, Tailwind, map library e.g. Leaflet/D3]` |
| **Backend** | Node.js `[VERIFY: + Express]` |
| **Database** | `[VERIFY: MongoDB / PostgreSQL / static JSON datasets]` |
| **AI / NLP** | `[VERIFY: LLM API used for the assistant]` |
| **Data Visualization** | `[VERIFY: charting/map libraries]` |
| **Deployment** | Vercel (frontend) `[VERIFY: backend host]` |

---

## 🏗️ System Architecture

```mermaid
flowchart LR
    U[👤 User] --> F[React Frontend]
    F --> M[Interactive Risk Map]
    F --> C[AI Assistant UI]
    F --> A[Node.js API]
    A --> D[(Gender Equity Data)]
    A --> L[AI / LLM Service]
    L --> A
    D --> A
    A --> F
```

> `[VERIFY]` Adjust the nodes to match your actual services.

---

## 🔄 How SHIELD Works

1. **Explore:** the user opens the platform and views the interactive risk map.
2. **Drill down:** selecting a region reveals district-level equity indicators.
3. **Ask:** the user questions the AI assistant in natural language.
4. **Understand:** the platform returns clear, contextual explanations of the data.
5. **Act:** awareness resources help users move from information to action.

---

## 📂 Project Structure

```
SHEILD/
├── frontend/              # React application          [VERIFY]
│   ├── public/
│   └── src/
│       ├── components/
│       ├── pages/
│       └── assets/
├── backend/               # Node.js server             [VERIFY]
│   ├── routes/
│   ├── controllers/
│   └── server.js
├── docs/
│   └── images/            # README banner & screenshots
├── .env.example
├── README.md
└── LICENSE
```

> `[VERIFY]` Replace with the output of `tree -L 3 -I node_modules`.

---

## 🚀 Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) v18 or higher
- npm or yarn
- Git

### Installation

```bash
# 1. Clone the repository
git clone https://github.com/dnyanesh99borse/SHEILD.git
cd SHEILD

# 2. Install backend dependencies
cd backend
npm install

# 3. Install frontend dependencies
cd ../frontend
npm install
```

### Run Locally

```bash
# Terminal 1: start the backend
cd backend
npm start

# Terminal 2: start the frontend
cd frontend
npm start        # or: npm run dev
```

Open **http://localhost:3000** `[VERIFY: port]` in your browser.

---

## 🔐 Environment Variables

Create a `.env` file in the relevant directory (see `.env.example`):

```env
# Backend
PORT=5000
[AI_API_KEY]=your_api_key_here
[DATABASE_URL]=your_database_url_here

# Frontend
REACT_APP_API_URL=http://localhost:5000
```

| Variable | Description |
|---|---|
| `PORT` | Backend server port |
| `[AI_API_KEY]` | API key for the AI assistant |
| `[DATABASE_URL]` | Database connection string |
| `REACT_APP_API_URL` | Backend base URL used by the frontend |

> ⚠️ Never commit real keys. Make sure `.env` is listed in `.gitignore`.

---

## 📡 API Overview

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/[VERIFY]` | Fetch district-level equity indicators |
| `GET` | `/api/[VERIFY]` | Fetch risk-map data |
| `POST` | `/api/[VERIFY]` | Send a message to the AI assistant |

---

## 🗄️ Database & Data Management

- **Data sources:** `[VERIFY: e.g. NFHS, Census, government open data, with links]`
- **Processing:** `[VERIFY: how data is cleaned and normalized into risk scores]`
- **Risk scoring:** `[VERIFY: briefly explain how the map's risk levels are computed]`

> Documenting your data sources and scoring method is the single strongest credibility boost for a project like this.

---

## ☁️ Deployment

- **Frontend:** deployed on [Vercel](https://sheild-six.vercel.app/)
- **Backend:** `[VERIFY: Render / Railway / Vercel serverless]`

---

## 🛡️ Security

- API keys and secrets are stored in environment variables, never in source control
- `[VERIFY: input validation / rate limiting on the AI endpoint]`
- `[VERIFY: CORS configuration]`
- Found a vulnerability? Please report it privately via GitHub Security Advisories instead of opening a public issue.

---

## 🔭 Future Enhancements

- [ ] Multilingual support for wider accessibility
- [ ] Additional equity indicators and datasets
- [ ] Trend analysis and year-over-year comparisons
- [ ] Downloadable reports for policymakers and NGOs
- [ ] Community-contributed awareness resources
- [ ] Expanded AI assistant capabilities

---

## 🤝 Contributing

Contributions are welcome!

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/your-feature`
3. Commit your changes: `git commit -m "feat: add your feature"`
4. Push to the branch: `git push origin feature/your-feature`
5. Open a Pull Request

---

## 🙏 Acknowledgements

- `[VERIFY: data providers and open datasets]`
- `[VERIFY: libraries, mentors, or organizations that supported the project]`
- Everyone working toward a more equal world

---

## 👨‍💻 Author

**Dnyanesh Borse**
B.Tech Information Technology, NMIMS MPSTME, Mumbai

[![GitHub](https://img.shields.io/badge/GitHub-dnyanesh99borse-181717?style=flat&logo=github)](https://github.com/dnyanesh99borse)
[![LinkedIn](https://img.shields.io/badge/LinkedIn-Connect-0A66C2?style=flat&logo=linkedin)](https://www.linkedin.com/in/YOUR-HANDLE)

---

## 📄 License

Distributed under the MIT License. See [`LICENSE`](LICENSE) for details. `[VERIFY: add a LICENSE file if none exists]`

---

<div align="center">

**🌸 If SHIELD resonates with you, give it a ⭐ and help spread awareness.**

*Explore. Understand. Empower.*

</div>
