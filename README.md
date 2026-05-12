# 🏨 TerraSuite HMS

A premium Hotel Management System featuring a React frontend, FastAPI backend, and a Java-based Scheduling Engine.

## 🚀 Quick Start

### 1. Prerequisites
Ensure you have the following installed:
* **Node.js** (v18+)
* **Python** (v3.10+)
* **Java** (v21)

### 2. Installation & Setup

#### Backend Setup
```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
python seed.py
cd ..
```

#### Frontend Setup
```bash
cd frontend
npm install
cd ..
```

### 3. Running the Application
The easiest way to start all services is using the provided start script:
```bash
chmod +x start.sh
./start.sh
```

## 🔗 Local Access Links
* **Frontend UI:** http://localhost:5173
* **Backend API:** http://localhost:8000
* **Java Scheduler:** http://localhost:8080
* **API Documentation:** http://localhost:8000/docs

## 🛠 Tech Stack
* **Frontend:** React, Tailwind CSS, Framer Motion, Lucide React
* **Backend:** FastAPI (Python), SQLite, Uvicorn
* **Scheduling Engine:** Java 21 (Greedy Interval Scheduling)
