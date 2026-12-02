from fastapi import FastAPI
from routes.github import router as github_router

app = FastAPI(
    title="CodeMentor LLM",
    description="AI-powered coding tutor with repository understanding",
    version="1.0.0",
    docs_url="/api-docs"
)

app.include_router(github_router, prefix="/github", tags=["GitHub Repository"])

@app.get("/")
def home():
    return {
        "message": "Welcome to CodeMentor LLM!",
        "status": "Backend is running"
    }

@app.get("/health")
def health_check():
    return {
        "status": "healthy"
    }