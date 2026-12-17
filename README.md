# PrefUX

### A/B User Interface Testing & UX Analytics Platform

\<p align="center">
&#x20; \<strong>Measure. Compare. Understand. Improve.\</strong>
\</p>

\<p align="center">
&#x20; An integrated platform for evaluating user interface usability through controlled A/B testing, interaction tracking, and data-driven UX analytics.
\</p>

\<p align="center">
&#x20; \<img src="[https://img.shields.io/badge/Project-Academic%20Research-blueviolet?style=for-the-badge](https://img.shields.io/badge/Project-Academic%20Research-blueviolet?style=for-the-badge)" />
&#x20; \<img src="[https://img.shields.io/badge/Frontend-Vanilla%20JavaScript-yellow?style=for-the-badge](https://img.shields.io/badge/Frontend-Vanilla%20JavaScript-yellow?style=for-the-badge)" />
&#x20; \<img src="[https://img.shields.io/badge/Backend-Node.js-green?style=for-the-badge](https://img.shields.io/badge/Backend-Node.js-green?style=for-the-badge)" />
&#x20; \<img src="[https://img.shields.io/badge/Deployment-Docker-2496ED?style=for-the-badge](https://img.shields.io/badge/Deployment-Docker-2496ED?style=for-the-badge)" />
\</p>

---

## Overview

**PrefUX** is an A/B user interface testing and analytics platform developed to investigate how different interface designs influence user behaviour, usability, and task performance.

The platform enables researchers to compare two interface variants under controlled testing conditions. Participants complete identical tasks using both designs while the system captures interaction events, task completion times, usability scores, and perceived cognitive workload.

Unlike conventional A/B testing tools focused primarily on conversion rates, PrefUX emphasizes **human–computer interaction (HCI), navigation efficiency, task performance, and user experience evaluation.**

## The Concept

\<details>
\<summary>\<strong>Explore the platform architecture\</strong>\</summary>

```text
                  PREFUX PLATFORM
                         |
             +-----------+-----------+
             |                       |
        OUTER APPLICATION       RESEARCHER
             |                  DASHBOARD
      Testing Environment           |
             |                Data Analytics
       +-----+-----+                 |
       |           |                 |
   Interface A  Interface B          |
       |           |                 |
       +-----+-----+                 |
             |                       |
       Interaction Tracking          |
             |                       |
       +-----+-----------------------+
             |
        DATA COLLECTION
             |
       +-----+------+
       |            |
   CSV DATA     QUESTIONNAIRES
       |            |
   Python       SUS / NASA-TLX
       |            |
       +-----+------+
             |
       POWER BI
             |
      UX COMPARISON
```

\</details>

## Features

\<table>
\<tr>
\<td width="50%">

### 01 / A/B Interface Testing

- Two alternative UI designs.
- Sidebar vs. top navigation.
- Counterbalanced testing order.
- Identical task conditions.

\</td>
\<td width="50%">

### 02 / Task Evaluation

- Eight predefined tasks.
- Simple, medium and complex tasks.
- Automated completion detection.
- Success and abandonment tracking.

\</td>
\</tr>
\<tr>
\<td width="50%">

### 03 / Interaction Analytics

- Click and navigation tracking.
- Timestamp recording.
- Task duration measurement.
- Interaction sequence analysis.

\</td>
\<td width="50%">

### 04 / UX Questionnaires

- System Usability Scale (SUS).
- NASA Task Load Index (NASA-TLX).
- Participant feedback.
- Interface-specific evaluations.

\</td>
\</tr>
\<tr>
\<td width="50%">

### 05 / Researcher Dashboard

- Session overview.
- Participant monitoring.
- Interface comparisons.
- Testing data visualization.

\</td>
\<td width="50%">

### 06 / Data Analysis

- CSV data collection.
- Python preprocessing.
- Power BI reporting.
- Exportable research datasets.

\</td>
\</tr>
\</table>

## Interface Comparison

The platform evaluates two different navigation approaches using the same underlying university LMS application.

|            Interface A            |            Interface B            |
| :-------------------------------: | :-------------------------------: |
|         Sidebar navigation        |           Top navigation          |
|     Persistent side navigation    |  Horizontal navigation structure  |
| Alternative information hierarchy | Alternative information hierarchy |

The objective is to determine how these design differences influence user interaction, navigation complexity, task efficiency, and perceived usability.

## Testing Workflow

```mermaid
flowchart TD
    A([Participant Login]) --> B[Testing Session Setup]
    B --> C[Select Interface Order]
    C --> D[Interface A / B]
    D --> E[Complete 4 Assigned Tasks]
    E --> F[Interaction Data Recorded]
    F --> G[SUS + NASA-TLX]
    G --> H[Switch Interface]
    H --> I[Complete Same 4 Tasks]
    I --> J[Interaction Data Recorded]
    J --> K[SUS + NASA-TLX]
    K --> L([Session Completed])
    L --> M[Researcher Analytics]
```

**Testing protocol:**

- Each participant evaluates both interface variants.
- Four tasks are selected from a pool of eight.
- The same tasks are performed on both interfaces.
- Interface order is counterbalanced using participant IDs.
- Each interface is evaluated independently through usability and workload questionnaires.

## Technology Stack

\<p align="center">
&#x20; \<img src="[https://skillicons.dev/icons?i=html,css,js,nodejs,python,docker,powershell](https://skillicons.dev/icons?i=html,css,js,nodejs,python,docker,powershell)" />
\</p>

| Layer            | Technologies                  |
| ---------------- | ----------------------------- |
| Frontend         | HTML, CSS, Vanilla JavaScript |
| Backend          | Node.js                       |
| Data Storage     | CSV, JSON                     |
| Containerization | Docker, Docker Compose        |
| Data Processing  | Python, Pandas, NumPy         |
| Visualization    | Microsoft Power BI            |

## Project Structure

```text
PrefUX/
│
├── backend/
│   ├── lib/
│   │   ├── admin.js
│   │   ├── analytics.js
│   │   ├── config.js
│   │   ├── csv.js
│   │   ├── nasa-tlx.js
│   │   ├── sessions.js
│   │   ├── sus.js
│   │   ├── tasks.js
│   │   └── users.js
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

- Docker Desktop
- Git

### Installation

**1. Clone the repository**

```bash
git clone https://github.com/GVikaS2005/PrefUX-an-Interface-Tester.git
```

**2. Navigate to the project**

```bash
cd PrefUX-an-Interface-Tester
```

**3. Build and launch**

```bash
docker compose up --build -d
```

**4. Access the application**

| Application          | URL                                                                  |
| -------------------- | -------------------------------------------------------------------- |
| Testing Platform     | [http://localhost:3000](http://localhost:3000)                       |
| Researcher Dashboard | [http://localhost:3000/admin.html](http://localhost:3000/admin.html) |

**5. Stop the application**

```bash
docker compose down
```

## Data & Analytics

PrefUX collects multiple categories of research data to support quantitative and qualitative analysis.

| Dataset               | Purpose                               |
| --------------------- | ------------------------------------- |
| `interaction_log.csv` | User interaction and task performance |
| `sus.csv`             | System Usability Scale responses      |
| `nasa_tlx.csv`        | Cognitive workload measurements       |
| `feedback.csv`        | Participant comments and suggestions  |
| `task_counts.json`    | Task selection balancing              |

### Analytical Measures

- Task completion rate
- Average task completion time
- Number of interactions per task
- Navigation efficiency
- SUS usability scores
- NASA-TLX workload scores
- Participant feedback

**Analysis pipeline:**

`Raw Data → Python Preprocessing → Power BI → UX Insights`

## Research Objectives

PrefUX aims to answer several important HCI research questions:

1. Does navigation structure influence task completion time?
2. Which interface requires fewer interactions to complete a task?
3. Does interface complexity affect task success?
4. Which navigation approach provides better perceived usability?
5. How do different interface designs influence cognitive workload?

The collected results support evidence-based decisions in user interface design and usability engineering.

---

## Academic Project

\<p align="center">   \<strong>Technical University of Košice\</strong>\<br/>   Faculty of Electrical Engineering and Informatics\<br/>   Informatics – Master's Programme \</p>

\<p align="center">   \<a href="[https://github.com/GVikaS2005/PrefUX-an-Interface-Tester](https://github.com/GVikaS2005/PrefUX-an-Interface-Tester)">     \<strong>GitHub Repository\</strong>   \</a> \</p>

\<p align="center">   \<sub>PrefUX — Turning user interactions into measurable UX insights.\</sub> \</p>
