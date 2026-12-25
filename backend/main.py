
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from routes.github import router as github_router

app = FastAPI(
    title="CodeMentor LLM",
    description="AI-powered coding tutor with repository understanding",
    version="1.0.0",
    docs_url="/api-docs"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(
    github_router,
    prefix="/github",
    tags=["GitHub Repository"]
)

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
