# ACCESS AI — Assistive Technology Prototype

ACCESS AI is a working, accessibility-focused hackathon prototype. It brings browser voice tools, communication phrases, local image-file inspection, an SOS demonstration, and an ESP32-style device simulator into one dashboard.

> **Prototype honesty:** This repository runs without API keys. Speech recognition depends on browser support and may require microphone permission/internet. The image module checks file validity and image dimensions only; it does not identify objects. SOS and IoT functions are simulations and do not contact emergency services or physical hardware.

## Features

- Responsive dashboard with keyboard skip link, high contrast, and larger text.
- Browser speech-to-text where supported and browser text-to-speech.
- Communication phrase board with speak-aloud behavior.
- Local image metadata inspection (JPG, PNG, WEBP and other Pillow-supported formats).
- SOS demo event with a clear simulation notice.
- ESP32-style device simulator for vibration and SOS state.
- SQLite activity history.
- Docker support and no mandatory secret keys.

## Run on Windows (PowerShell)

1. Install Python 3.10+ from https://www.python.org/downloads/ and enable **Add Python to PATH**.
2. Extract or clone this repository.
3. Open the project folder in VS Code.
4. In the VS Code terminal (PowerShell), run:

```powershell
py -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install --upgrade pip
pip install -r requirements.txt
Copy-Item .env.example .env
python app.py
```

5. Open http://127.0.0.1:5000 in your browser.

If PowerShell blocks activation, run this once in the current terminal, then activate again:

```powershell
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
.\.venv\Scripts\Activate.ps1
```

You can also skip activation and use `.venv\Scripts\python.exe -m pip install -r requirements.txt` followed by `.venv\Scripts\python.exe app.py`.

## Run with Docker

Install and start Docker Desktop, then from the repository folder:

```powershell
docker build -t access-ai .
docker run --rm -p 5000:5000 access-ai
```

Open http://127.0.0.1:5000.

## GitHub upload

Create a **public** repository named `ACCESS-AI` on GitHub. Do not initialize it with a README if you already have this one locally. Then run:

```powershell
git init
git add .
git commit -m "Build ACCESS AI hackathon prototype"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/ACCESS-AI.git
git push -u origin main
```

Replace `YOUR-USERNAME` with your GitHub username. Never commit `.env`, passwords, API keys, or personal user data. The `.gitignore` excludes `.env` and the local database.

## API routes

| Method | Route | Purpose |
|---|---|---|
| GET | `/api/health` | Health check |
| POST | `/api/vision` | Inspect uploaded image properties |
| GET | `/api/phrases` | Return communication phrases |
| POST | `/api/sos` | Create a local SOS demo event |
| GET/POST | `/api/device` | Read/update simulated device |
| GET | `/api/events` | Read recent local activity |

