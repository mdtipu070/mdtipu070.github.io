# ShopForge AI — Multilingual E-Commerce Automation & SEO Hub

**Author:** MD. ASHRAFUZZAMAN ([Portfolio](https://mdtipu070.github.io/))  
**Live Demo URL (GitHub Pages):** `https://mdtipu070.github.io/shopforge-ai/`

## Overview
ShopForge AI is a unified multilingual e-commerce automation platform built for global and emerging-market SMEs (live pilot with **SMMATICs**). It combines:
1. **Any-Language ↔ English AI Inbox Responder** (WhatsApp, Messenger, Instagram DM, Web Chat)
2. **Real-Time Courier & Inventory Sync Pipeline** (Steadfast, Pathao, RedX, DHL Express, FedEx)
3. **100/100 Technical SEO Audit Engine** (Live DOM inspection, JSON-LD SoftwareApplication + FAQPage schema, `robots.txt`, `sitemap.xml`)
4. **Production FastAPI Microservice Backend** (`backend/main.py`)

## Deploy Frontend to GitHub Pages
1. Create a public repo named **`shopforge-ai`** under `https://github.com/mdtipu070`.
2. Upload all files from this bundle (`index.html`, `robots.txt`, `sitemap.xml`, `README.md`, and `backend/`).
3. Go to **Settings → Pages → Deploy from a branch (`main` / `/root`)**.
4. Your live demo will be available at `https://mdtipu070.github.io/shopforge-ai/`.

## Run the FastAPI Backend Locally
```bash
cd backend
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
uvicorn main:app --reload --port 8000
```
Interactive Swagger docs will open at `http://localhost:8000/docs`.
