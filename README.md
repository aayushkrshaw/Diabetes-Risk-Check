# Diabetes Risk Check

A full-stack web app that estimates diabetes risk from 21 health and lifestyle answers.
A React frontend collects the answers, a Flask API scores them with a random forest trained on
253,680 survey responses, and the result page explains the score in plain language.

> **Educational tool only.** It does not diagnose, treat or replace advice from a health professional.

## Features

- Four-section questionnaire covering all 21 model inputs, with validation and plain-language hints
- BMI helper that calculates BMI from height and weight
- Result page with an animated risk dial, comparison with the dataset average, the answers that stood out, and practical next steps
- Graded risk bands (lower, moderate, higher) instead of a yes/no label, because the model's accuracy at a 50% cutoff is low for positive cases
- "Try a sample profile" for one-click demos
- Print or save the result as a PDF
- Light and dark mode, keyboard-friendly, responsive down to phones, respects reduced motion
- Live model-server status in the header, plus a friendly message while a free host wakes up
- API input validation, CORS control, and a `/api/health` endpoint

## Project structure

```
Diabetes-Prediction-System/
├── backend/
│   ├── app.py                    Flask API (predict, health, model info)
│   ├── train_and_save_model.py   Retrains the model from diabetes.csv
│   ├── diabetes_model.pkl        Trained random forest
│   ├── scaler.pkl                Fitted StandardScaler
│   ├── diabetes.csv              Training data (Diabetes Health Indicators)
│   ├── code.ipynb                Exploration notebook
│   ├── requirements.txt
│   └── Procfile                  gunicorn start command for hosts that use it
├── public/                       index.html, icons, manifest
├── src/
│   ├── components/               Header, Hero, Assessment, Result, Gauge, About, Faq, Footer
│   ├── data/questions.js         Every question, option and sample profile
│   ├── utils/risk.js             Risk bands, BMI helpers, answer read-out, tips
│   ├── api.js                    Calls to the Flask API
│   ├── App.js, App.css, index.css
├── render.yaml                   One-click backend deploy on Render
├── .env.example
└── package.json
```

## Run it locally in VS Code

You need **Node.js 18+** and **Python 3.10 to 3.13**.

### 1. Start the API

```bash
cd backend
python -m venv .venv

# Windows
.venv\Scripts\activate
# macOS / Linux
source .venv/bin/activate

pip install -r requirements.txt
python app.py
```

The API runs at http://localhost:5001. Check http://localhost:5001/api/health.

### 2. Start the website (in a second terminal)

```bash
npm install
npm start
```

Open http://localhost:3000.

## Configuration

| Variable | Where | Purpose |
| --- | --- | --- |
| `REACT_APP_API_URL` | frontend | URL of the Flask API. Defaults to `http://localhost:5001` |
| `REACT_APP_REPO_URL` | frontend (optional) | Adds a "View the source" link in the footer |
| `CORS_ORIGINS` | backend | Comma-separated allowed origins. Defaults to `*` |
| `PORT` | backend | Port for `python app.py`. Defaults to `5001` |

Copy `.env.example` to `.env` to set frontend variables locally. React reads them at build time.

## Push to GitHub

```bash
git init
git add .
git commit -m "Diabetes Risk Check: React frontend and Flask API"
git branch -M main
git remote add origin https://github.com/<your-username>/Diabetes-Prediction-System.git
git push -u origin main
```

`diabetes.csv` is about 22 MB and `diabetes_model.pkl` about 6 MB. Both are under GitHub's 100 MB file limit, so a normal push works.

## Deploy

The frontend is static and the backend is a Python web service, so deploy them separately.
Deploy the backend first so you have its URL.

### Backend on Render (free tier works)

1. Push the repo to GitHub.
2. In Render, choose **New, then Blueprint**, and select the repo. It reads `render.yaml`.
   (Or create a **Web Service** manually: root directory `backend`, build command
   `pip install -r requirements.txt`, start command `gunicorn app:app`.)
3. After the first deploy, copy the service URL, for example `https://diabetes-api.onrender.com`.
4. Later, set `CORS_ORIGINS` to your frontend URL to lock the API down.

Free Render services sleep when idle, so the first request after a pause can take up to a minute.
The site shows a message while it waits.

### Frontend on Vercel (or Netlify)

1. Import the repo. The framework is detected as Create React App.
2. Add the environment variable `REACT_APP_API_URL` set to your Render URL (no trailing slash).
3. Deploy. Vercel runs `npm run build` and serves the `build` folder.

On Netlify, use build command `npm run build` and publish directory `build`.

**Why the scikit-learn version is pinned:** the bundled `.pkl` files were saved with scikit-learn 1.6.1.
Loading them under a different version can break or give wrong results. If you retrain, you can relax the pin.

## Retrain the model

```bash
cd backend
python train_and_save_model.py
```

This regenerates `diabetes_model.pkl` and `scaler.pkl` from `diabetes.csv`.

## Tests

```bash
npm test
```

## About the model

- Data: Diabetes Health Indicators dataset (CDC BRFSS survey), 253,680 rows, 21 features
- Algorithm: Random forest, 50 trees, max depth 10
- Held-out test set (20%): accuracy 86.4%, ROC AUC 0.82, recall 9% at a 50% cutoff
- Risk bands: below 10% lower, 10% to 30% moderate, 30% and above higher. Across the dataset, people in these bands reported diabetes about 3%, 18% and 47% of the time

Limits: US survey data, self-reported diabetes, prediabetes counted as "no diabetes", and the model
finds patterns rather than causes. Read the "About the model" section on the site for more.
