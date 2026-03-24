from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional

from .data_service import load_initial_data, reset_data, get_prospects, get_leads, add_prospect, update_prospect
from .ai_agent import search_prospect, evaluate_onboarding, extract_rfi_answers

# Initialize Data
load_initial_data()

app = FastAPI(title="HELIOS API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class SearchQuery(BaseModel):
    query: str

class ExtractRFIQuery(BaseModel):
    notes: str
    questions: list[str]

class EvalQuery(BaseModel):
    prospect_id: str

class MoveQuery(BaseModel):
    status: Optional[str] = None
    onboardingState: Optional[str] = None
    rfiUploaded: Optional[bool] = None
    sowaUploaded: Optional[bool] = None
    monitoringFlag: Optional[str] = None

@app.get("/api/prospects")
def list_prospects():
    return get_prospects()

@app.get("/api/leads")
def list_leads():
    return get_leads()

@app.post("/api/agents/search")
def agent_search(body: SearchQuery):
    summary = search_prospect(body.query)
    return {"summary": summary}

@app.post("/api/agents/evaluate")
def agent_evaluate(body: EvalQuery):
    # Find prospect
    prospects = get_prospects()
    target = next((p for p in prospects if p["id"] == body.prospect_id), None)
    if not target:
        raise HTTPException(status_code=404, detail="Prospect not found")
        
    eval_result = evaluate_onboarding(target["name"], target.get("sowaUploaded", False))
    return {
        "status": eval_result["status"],
        "html": eval_result["html"]
    }

@app.post("/api/prospects/{prospect_id}/move")
def move_prospect(prospect_id: str, updates: MoveQuery):
    # Filter out None
    valid_updates = {k: v for k, v in updates.model_dump().items() if v is not None}
    res = update_prospect(prospect_id, valid_updates)
    if not res:
        raise HTTPException(status_code=404, detail="Not found")
    return res

@app.post("/api/prospects")
def create_prospect(prospect: dict):
    return add_prospect(prospect)

@app.post("/api/reset")
def api_reset_data():
    reset_data()
    return {"status": "success"}

@app.post("/api/prospects/extract-rfi")
def extract_rfi(body: ExtractRFIQuery):
    answers = extract_rfi_answers(body.notes, body.questions)
    return {"answers": answers}

from fastapi.staticfiles import StaticFiles
import os

# Mount the static UI natively on the root level
ui_path = os.path.join(os.path.dirname(__file__), "..", "helios-ui")
if os.path.exists(ui_path):
    app.mount("/", StaticFiles(directory=ui_path, html=True), name="static")
