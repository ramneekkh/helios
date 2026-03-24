import os

# Simulated in-memory database
db = {
    "prospects": [],
    "leads": [
        { "id": "lead-1", "rank": 98, "name": "Oral Dawe", "nationality": "Canadian", "netWorth": "$50 - 100 Million", "risk": "Moderate" },
        { "id": "lead-2", "rank": 85, "name": "Yang Huijie (\u6768\u6167\u6770)", "nationality": "Chinese", "netWorth": "$268.8+ Million", "risk": "Conservative" }
    ]
}

def reset_data():
    db["prospects"] = []
    load_initial_data()

def load_initial_data():
    db["prospects"] = []
    # Prospect array initialized empty. Wait for user flow to populate data.

def get_prospects():
    return db["prospects"]

def add_prospect(prospect: dict):
    prospect["id"] = str(len(db["prospects"]) + 1)
    # Ensure all required keys exist
    defaults = {"status": "Prospect", "sowaUploaded": False, "rfiUploaded": False, "onboardingState": "", "monitoringFlag": "Pending Approval"}
    for k, v in defaults.items():
        if k not in prospect:
            prospect[k] = v
    db["prospects"].insert(0, prospect)
    return prospect

def update_prospect(prospect_id: str, updates: dict):
    for p in db["prospects"]:
        if str(p["id"]) == prospect_id:
            p.update(updates)
            return p
    return None

def get_leads():
    return db["leads"]
