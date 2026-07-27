from fastapi import FastAPI

app = FastAPI(
    title="AI Receptionist Service",
    version="1.0.0"
)

@app.get("/")
def root():
    return {
        "message": "AI Receptionist Service is running"
    }

@app.get("/health")
def health():
    return {
        "status": "ok",
        "service": "ai-service",
        "version": "1.0.0"
    }