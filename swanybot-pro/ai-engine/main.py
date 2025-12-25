from fastapi import FastAPI, HTTPException, BackgroundTasks
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional
import os
from dotenv import load_dotenv

from services.claude_service import ClaudeService
from services.code_generator import CodeGenerator
from models.schemas import BuildRequest, BuildResponse, HealthResponse

load_dotenv()

app = FastAPI(
    title="SwanyBot Pro AI Engine",
    description="AI-powered code generation engine using Claude",
    version="1.0.0",
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize services
claude_service = ClaudeService()
code_generator = CodeGenerator(claude_service)


@app.get("/health", response_model=HealthResponse)
async def health_check():
    """Health check endpoint"""
    return HealthResponse(
        status="healthy",
        version="1.0.0",
        services={
            "claude": claude_service.is_configured(),
        }
    )


@app.post("/api/build", response_model=BuildResponse)
async def trigger_build(request: BuildRequest, background_tasks: BackgroundTasks):
    """Trigger a code generation build"""
    try:
        result = await code_generator.generate(
            build_id=request.build_id,
            description=request.description,
            mode=request.mode
        )
        return result
    except Exception as e:
        return BuildResponse(
            success=False,
            build_id=request.build_id,
            error=str(e)
        )


@app.get("/api/build/{build_id}/status")
async def get_build_status(build_id: str):
    """Get the status of a build"""
    status = code_generator.get_status(build_id)
    if not status:
        raise HTTPException(status_code=404, detail="Build not found")
    return status


@app.post("/api/analyze")
async def analyze_code(code: str, language: str = "typescript"):
    """Analyze code and provide suggestions"""
    try:
        analysis = await claude_service.analyze_code(code, language)
        return {"success": True, "analysis": analysis}
    except Exception as e:
        return {"success": False, "error": str(e)}


@app.post("/api/improve")
async def improve_code(code: str, instructions: str):
    """Improve code based on instructions"""
    try:
        improved = await claude_service.improve_code(code, instructions)
        return {"success": True, "improved_code": improved}
    except Exception as e:
        return {"success": False, "error": str(e)}


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
