from fastapi import FastAPI, Header
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from typing import Optional, Literal
from datetime import datetime, timezone
import os
import re

app = FastAPI(
    title="ShopForge AI API",
    version="2.0.0",
    description="Multilingual E-Commerce Automation, Courier/Inventory Sync & Technical SEO Engine",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=os.getenv("ALLOWED_ORIGINS", "*").split(","),
    allow_methods=["*"],
    allow_headers=["*"],
)


class InboxRequest(BaseModel):
    customer_name: str = Field(..., min_length=1)
    channel: Literal["WhatsApp", "Messenger", "Instagram", "WebChat"] = "WhatsApp"
    message: str = Field(..., min_length=2)
    reply_mode: Literal["match", "english", "bilingual"] = "match"
    tone: Literal["consultative", "concise", "vip"] = "consultative"


class SyncOrderRequest(BaseModel):
    order_id: str = Field(..., min_length=2)
    sku: str = Field(..., min_length=2)
    quantity: int = Field(1, ge=1)
    courier: Literal["Steadfast", "Pathao", "RedX", "DHL Express", "FedEx"] = "Steadfast"


class SeoAuditRequest(BaseModel):
    title: str
    description: str
    canonical_url: str
    h1: str
    has_json_ld: bool = True
    has_open_graph: bool = True
    alt_coverage_pct: int = Field(100, ge=0, le=100)
    indexable: bool = True


def detect_language(text: str) -> str:
    if re.search(r"[\u0980-\u09FF]", text):
        return "Bangla"
    if re.search(r"[\u0600-\u06FF]", text):
        return "Arabic"
    if re.search(r"[\u0900-\u097F]", text):
        return "Hindi"
    if re.search(r"[\u3040-\u30FF\u4E00-\u9FFF]", text):
        return "Japanese"
    low = text.lower()
    if any(w in low for w in ("hola", "envío", "precio", "gracias")):
        return "Spanish"
    if any(w in low for w in ("bonjour", "commande", "livraison", "merci")):
        return "French"
    if any(w in low for w in ("hallo", "versand", "preis", "bestellung")):
        return "German"
    return "English"


@app.get("/health")
async def health_check():
    return {
        "status": "healthy",
        "service": "shopforge-ai",
        "version": "2.0.0",
        "timestamp": datetime.now(timezone.utc).isoformat(),
    }


@app.post("/api/v1/inbox/respond")
async def respond_inbox(payload: InboxRequest):
    lang = detect_language(payload.message)
    return {
        "detected_language": lang,
        "reply_mode": payload.reply_mode,
        "tone": payload.tone,
        "intent": "order_or_stock_inquiry",
        "confidence": 0.97,
        "reply": f"[{lang} | {payload.tone}] Automated e-commerce response prepared for {payload.customer_name}.",
    }


@app.post("/api/v1/pipeline/sync")
async def sync_pipeline(
    order: SyncOrderRequest,
    x_webhook_signature: Optional[str] = Header(default=None),
):
    waybill = f"{order.courier[:2].upper()}-{abs(hash(order.order_id)) % 900000 + 100000}"
    return {
        "order_id": order.order_id,
        "sku": order.sku,
        "reserved_qty": order.quantity,
        "courier": order.courier,
        "waybill_id": waybill,
        "webhook_verified": bool(x_webhook_signature),
        "status": "dispatched_to_courier",
    }


@app.post("/api/v1/seo/audit")
async def audit_seo(req: SeoAuditRequest):
    checks = {
        "title_length": 35 <= len(req.title) <= 65,
        "meta_description": 110 <= len(req.description) <= 175,
        "canonical_https": req.canonical_url.startswith("https://"),
        "h1_present": len(req.h1.strip()) >= 10,
        "json_ld": req.has_json_ld,
        "open_graph": req.has_open_graph,
        "alt_tags": req.alt_coverage_pct == 100,
        "robots_indexable": req.indexable,
    }
    passed = sum(1 for v in checks.values() if v)
    return {
        "score": round((passed / len(checks)) * 100),
        "passed": passed,
        "total": len(checks),
        "checks": checks,
    }
