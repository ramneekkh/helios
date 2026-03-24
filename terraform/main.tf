terraform {
  required_providers {
    google = {
      source  = "hashicorp/google"
      version = "~> 5.0"
    }
  }
}

provider "google" {
  project = var.project_id
  region  = var.region
}

# 1. Enable Required GCP APIs
resource "google_project_service" "apis" {
  for_each = toset([
    "run.googleapis.com", 
    "cloudbuild.googleapis.com", 
    "artifactregistry.googleapis.com", 
    "iam.googleapis.com",
    "secretmanager.googleapis.com"
  ])
  service = each.value
  disable_on_destroy = false
}

# 2. Setup Artifact Registry for Docker Images
resource "google_artifact_registry_repository" "helios_repo" {
  provider      = google
  location      = var.region
  repository_id = var.repo_name
  description   = "Docker repository for HELIOS application"
  format        = "DOCKER"
  depends_on    = [google_project_service.apis]
}

# 3. Dedicated Service Account for Cloud Build
resource "google_service_account" "cloudbuild_sa" {
  account_id   = "helios-build-sa"
  display_name = "HELIOS Cloud Build Service Account"
  depends_on   = [google_project_service.apis]
}

# Grant Cloud Build SA Roles
resource "google_project_iam_member" "cb_sa_roles" {
  for_each = toset([
    "roles/run.admin",               # To deploy to Cloud Run
    "roles/iam.serviceAccountUser",  # To act as runtime SA
    "roles/artifactregistry.writer", # To push Docker containers
    "roles/logging.logWriter"        # To write logs
  ])
  project = var.project_id
  role    = each.value
  member  = "serviceAccount:${google_service_account.cloudbuild_sa.email}"
}

# 4. Cloud Build Trigger
# Triggers on commits to the linked GitHub repository automatically building and deploying
resource "google_cloudbuild_trigger" "helios_pipeline" {
  name        = "deploy-helios-app"
  description = "Build and Deploy HELIOS to Cloud Run"

  # Requires connected GitHub repository in GCP console natively
  github {
    owner = var.github_owner
    name  = var.github_repo
    push {
      branch = "^main$"
    }
  }

  filename = "cloudbuild.yaml"

  substitutions = {
    _REGION               = var.region
    _REPO_NAME            = google_artifact_registry_repository.helios_repo.name
    _SERVICE_NAME         = "helios-app"
    _GEMINI_API_KEY_SECRET = var.gemini_api_key
  }

  service_account = google_service_account.cloudbuild_sa.id
  depends_on      = [google_project_iam_member.cb_sa_roles]
}
