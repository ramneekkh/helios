# HELIOS Customer Surveillance Platform

> [!WARNING]
> **PROOF OF CONCEPT / DEMO ONLY**
>
> Please note that this repository is currently a **Proof of Concept (PoC)** and an interactive **Demo** environment. 
> The **AI Agents** showcased within the user interface (such as the Agentic Review, Automated Evaluators, and Web Scrapers) **do not actually work yet** and are executing mocked intelligence or utilizing simulated fallbacks. The true autonomous AI agent layers and backend orchestrators will be plugged into the architecture at a later stage of development. 

---

## Architecture Overview

HELIOS is built on a lightweight, unified stack designed for immediate deployment and rapid prototyping via Google Cloud Platform:

- **Frontend:** Vanilla HTML/CSS/JS (`helios-ui/`), heavily utilizing interactive data visualization libraries (ECharts) and custom Lucide iconography.
- **Backend:** Python FastAPI (`backend/`), which currently interfaces with the frontend to serve static files natively while handling basic endpoint routing for the mocked agent APIs.
- **Database:** In-memory local dict arrays and local JSON payload files (`Sample data/` & `helios-ui/data/`) dynamically simulating intelligence report extraction and workflow pipelines.

---

## Local Development Setup

To run the application locally on your machine, you need Python 3 installed.

1. **Install specific backend dependencies:**
   ```bash
   pip install -r requirements.txt
   ```

2. **Supply Environmental Keys (Only needed once agents are plugged in):**
   Create a `.env` file in the root directory and ensure `GEMINI_API_KEY=your_key_here` is configured.

3. **Start the FastAPI and serve the Frontend:**
   ```bash
   uvicorn backend.main:app --host 127.0.0.0 --port 8080 --reload
   ```
4. Access the HELIOS dashboard dynamically locally at: `http://localhost:8080`

---

## Google Cloud / Production Deployment

HELIOS is fully configured for automated native CI/CD deployments directly onto **Google Cloud Run** using Terraform and Cloud Build.

### Automated Infrastructure Provisioning via Terraform

Instead of manually deploying via CLI, the repository contains robust Infrastructure-as-Code (IaC).
1. Navigate to the Terraform module:
   ```bash
   cd terraform
   terraform init
   ```
2. Automatically deploy the necessary Artifact Registries, Cloud Build Triggers, and GCP IAM Policies via:
   ```bash
   terraform apply \
       -var="project_id=YOUR_PROJECT_ID" \
       -var="github_owner=YOUR_GITHUB_USER" \
       -var="github_repo=HELIOS_REPO_NAME" \
       -var="gemini_api_key=YOUR_GEMINI_KEY"
   ```

Upon a successful Terraform commit, any future pushes to the connected GitHub repository's `main` branch will seamlessly trigger `cloudbuild.yaml`. This pipeline automatically executes a container build via the provided `Dockerfile` and instantaneously promotes the snapshot to the active **Cloud Run** instance.
