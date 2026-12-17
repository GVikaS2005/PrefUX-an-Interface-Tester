# PrefUX
### A/B User Interface Testing & UX Analytics Platform

<p align="center">
  <strong>Measure. Compare. Understand. Improve.</strong>
  <br/>
  An integrated platform for evaluating interface usability through controlled A/B testing, interaction tracking, and data-driven UX analytics.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Project-Academic%20Research-blueviolet?style=for-the-badge" />
  <img src="https://img.shields.io/badge/Frontend-Vanilla%20JavaScript-yellow?style=for-the-badge" />
  <img src="https://img.shields.io/badge/Backend-Node.js-green?style=for-the-badge" />
  <img src="https://img.shields.io/badge/Deployment-Docker-2496ED?style=for-the-badge" />
</p>

---

## Overview

**PrefUX** is an A/B user interface testing and analytics platform developed to investigate how different interface designs influence user behaviour, usability, and task performance.

The platform enables researchers to compare two interface variants under controlled testing conditions. Participants complete identical tasks using both designs while the system captures interaction events, task completion times, usability scores, and perceived cognitive workload.

Unlike conventional A/B testing tools focused primarily on conversion rates, PrefUX emphasizes **Human–Computer Interaction (HCI), navigation efficiency, task performance, and user experience evaluation.**

## Key Features

| Feature | Description |
|---|---|
| A/B Interface Testing | Compare two alternative interface designs. |
| Task Evaluation | Eight predefined tasks across different difficulty levels. |
| Interaction Tracking | Record clicks, navigation events, inputs, and timestamps. |
| Automated Evaluation | Track task completion, success, and abandonment. |
| SUS Questionnaire | Measure perceived system usability. |
| NASA-TLX | Evaluate perceived cognitive workload. |
| Researcher Dashboard | Monitor participants and compare testing results. |
| Data Analytics | Export datasets for Python and Power BI analysis. |

## Interface Comparison

PrefUX uses a sample university Learning Management System (LMS) to simulate realistic student activities.

| Interface A | Interface B |
|:---:|:---:|
| Sidebar Navigation | Top Navigation |
| Persistent side navigation | Horizontal navigation structure |
| Alternative information hierarchy | Alternative information hierarchy |

Both interfaces provide equivalent functionality and content, allowing researchers to evaluate how navigation and layout differences affect usability.

## Testing Workflow

```mermaid
flowchart TD
    A([Participant Login]) --> B[Testing Session Setup]
    B --> C[Select Interface Order]
    C --> D[First Interface]
    D --> E[Complete 4 Assigned Tasks]
    E --> F[Record Interactions]
    F --> G[SUS + NASA-TLX]
    G --> H[Switch Interface]
    H --> I[Complete Same 4 Tasks]
    I --> J[Record Interactions]
    J --> K[SUS + NASA-TLX]
    K --> L([Session Completed])
    L --> M[Researcher Dashboard]
```

### Testing Methodology

- Each participant evaluates both interface variants.
- Four tasks are selected from a pool of eight.
- The same tasks are performed on both interfaces.
- Interface order is counterbalanced using participant IDs.
- Each interface receives an independent usability and workload evaluation.
- Interaction data is collected throughout the testing session.

## Technology Stack

<p align="center">
  <img src="https://skillicons.dev/icons?i=html,css,js,nodejs,python,docker" />
</p>

| Component | Technology |
|---|---|
| Frontend | HTML5, CSS3, Vanilla JavaScript |
| Backend | Node.js |
| Data Storage | CSV, JSON |
| Containerization | Docker, Docker Compose |
| Data Processing | Python, Pandas, NumPy |
| Visualization | Microsoft Power BI |

## Project Structure

```text
PrefUX/
│
├── backend/
│   ├── lib/
│   ├── logs/
│   ├── sample_data/
│   └── server.js
│
├── frontend/
│   ├── css/
│   ├── js/
│   ├── index.html
│   ├── admin.html
│   └── interaction-logger.js
│
├── inner-app/
│   ├── assets/
│   ├── samples/
│   ├── app.js
│   ├── data.js
│   ├── styles.css
│   └── index.html
│
├── docs/
│   ├── TEAM__PROJECT__.pbix
│   └── data_dictionary.md
│
├── colab_cleaning.ipynb
├── config.json
├── Dockerfile
├── docker-compose.yml
└── README.md
```

## Getting Started

### Prerequisites

- Git
- Docker Desktop

### Installation

**1. Clone the repository**

```bash
git clone https://github.com/GVikaS2005/PrefUX-an-Interface-Tester.git
```

**2. Navigate to the project directory**

```bash
cd PrefUX-an-Interface-Tester
```

**3. Build and launch the application**

```bash
docker compose up --build -d
```

**4. Access the application**

| Application | URL |
|---|---|
| Testing Platform | http://localhost:3000 |
| Researcher Dashboard | http://localhost:3000/admin.html |

**5. Stop the application**

```bash
docker compose down
```

## Data Collection & Analytics

PrefUX collects multiple categories of research data to support quantitative and qualitative analysis.

| Dataset | Description |
|---|---|
| `interaction_log.csv` | User interactions, navigation, and task performance |
| `sus.csv` | System Usability Scale responses |
| `nasa_tlx.csv` | Cognitive workload measurements |
| `feedback.csv` | Participant comments and suggestions |
| `task_counts.json` | Task selection balancing |

### Analytical Metrics

- Task completion rate
- Average task completion time
- Number of interactions per task
- Navigation efficiency
- SUS usability scores
- NASA-TLX workload scores
- Participant feedback

**Data Analysis Pipeline**

`Data Collection → Python Preprocessing → Power BI → UX Insights`

## Research Objectives

PrefUX aims to investigate the relationship between interface design and user experience by answering the following questions:

1. Does navigation structure influence task completion time?
2. Which interface requires fewer interactions?
3. Does interface complexity affect task success?
4. Which navigation approach provides better perceived usability?
5. How do different interface designs influence cognitive workload?

The collected results provide a foundation for evidence-based interface design and usability engineering.

---

## Academic Project

<p align="center">
  <strong>Technical University of Košice</strong>
  <br/>
  Faculty of Electrical Engineering and Informatics
  <br/>
  Master's Programme – Informatics
</p>

<p align="center">
  <a href="https://github.com/GVikaS2005/PrefUX-an-Interface-Tester">
    GitHub Repository
  </a>
  <br/><br/>
  <sub>PrefUX — Turning user interactions into measurable UX insights.</sub>
</p>
