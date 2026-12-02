import requests
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel

router = APIRouter()

class RepositoryRequest(BaseModel):
    url: str

@router.post("/load")
def load_repository(data: RepositoryRequest):

    url = data.url.strip().rstrip("/")

    if "github.com/" not in url:
        raise HTTPException(status_code=400, detail="Invalid GitHub URL")

    parts = url.split("github.com/")[-1].split("/")

    if len(parts) < 2 or not parts[0] or not parts[1]:
        raise HTTPException(status_code=400, detail="Invalid repository URL")

    owner = parts[0]
    repo = parts[1].removesuffix(".git")

    api_url = f"https://api.github.com/repos/{owner}/{repo}"

    response = requests.get(api_url, timeout=15)

    if response.status_code == 404:
        raise HTTPException(status_code=404, detail="Repository not found")

    if response.status_code != 200:
        raise HTTPException(status_code=502, detail="GitHub API request failed")

    repository = response.json()

    return {
        "name": repository["name"],
        "full_name": repository["full_name"],
        "description": repository["description"],
        "default_branch": repository["default_branch"],
        "language": repository["language"],
        "stars": repository["stargazers_count"],
        "url": repository["html_url"]
    }