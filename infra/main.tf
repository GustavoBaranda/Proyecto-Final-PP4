terraform {
  required_providers {
    vercel = {
      source  = "vercel/vercel"
      version = "~> 4.0"
    }
  }
}

provider "vercel" {
  api_token = var.vercel_api_token
}


resource "vercel_project" "frontend" {
  name           = "proyecto-final-pp4-frontend"
  framework      = "vite"
  root_directory = "client"

  git_repository = {
    type = "github"
    repo = "GustavoBaranda/Proyecto-Final-PP4"
  }
}



resource "vercel_project_environment_variable" "node_env" {
  project_id = vercel_project.frontend.id
  key        = "NODE_ENV"
  value      = "production"
  target     = ["production"]
}


data "vercel_project_directory" "frontend_dir" {
  path = "../client"
}

resource "vercel_deployment" "frontend_deploy" {
  project_id = vercel_project.frontend.id
  files      = data.vercel_project_directory.frontend_dir.files
  path_prefix = data.vercel_project_directory.frontend_dir.path
  production = true
}

output "vercel_project_url" {
  value = vercel_deployment.frontend_deploy.url
}
