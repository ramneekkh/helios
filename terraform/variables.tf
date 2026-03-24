variable "project_id" {
  description = "The Google Cloud Project ID"
  type        = string
}

variable "region" {
  description = "The GCP region to deploy the Cloud Run instance and Artifact Registry to."
  type        = string
  default     = "us-central1"
}

variable "repo_name" {
  description = "The Artifact Registry repository name to hold the Docker images."
  type        = string
  default     = "helios-registry"
}

variable "github_owner" {
  description = "The GitHub username or organization name."
  type        = string
}

variable "github_repo" {
  description = "The exact name of the GitHub repository containing HELIOS."
  type        = string
}

variable "gemini_api_key" {
  description = "The Gemini API Key to map into the Cloud Run service at deployment. Supply via secure TF_VARS or CLI flag securely."
  type        = string
  sensitive   = true
}
