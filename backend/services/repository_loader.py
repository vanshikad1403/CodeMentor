
import os
import requests
import zipfile
import io
from dotenv import load_dotenv

load_dotenv()

GITHUB_TOKEN = os.getenv("GITHUB_TOKEN")


def analyze_repository(owner, repo_name):

    if not GITHUB_TOKEN:
        raise ValueError("GitHub token not found. Check your backend/.env file.")

    api_url = f"https://api.github.com/repos/{owner}/{repo_name}"

    headers = {
        "Accept": "application/vnd.github+json",
        "Authorization": f"Bearer {GITHUB_TOKEN}",
        "User-Agent": "CodeMentor"
    }

    response = requests.get(api_url, headers=headers, timeout=20)

    if response.status_code != 200:
        raise ValueError(
            f"GitHub API Error: {response.status_code} - {response.text[:300]}"
        )

    repo = response.json()
    branch = repo["default_branch"]

    zip_url = f"https://github.com/{owner}/{repo_name}/archive/refs/heads/{branch}.zip"

    zip_response = requests.get(zip_url, timeout=60)

    if zip_response.status_code != 200:
        raise ValueError(
            f"Repository download failed: {zip_response.status_code}"
        )

    files = []

    with zipfile.ZipFile(io.BytesIO(zip_response.content)) as archive:

        for file in archive.namelist():

            if not file.endswith("/"):
                files.append({
                    "name": file.split("/")[-1],
                    "path": file,
                    "type": "file"
                })

    return {
        "repository": repo["full_name"],
        "description": repo["description"],
        "default_branch": branch,
        "total_files": len(files),
        "files": files
    }
