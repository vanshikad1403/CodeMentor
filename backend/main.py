from fastapi import FastAPI

app = FastAPI(
    title="CodeMentor LLM",
    description="AI-powered coding tutor with repository understanding",
    version="1.0.0"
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