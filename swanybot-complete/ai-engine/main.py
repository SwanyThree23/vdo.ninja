"""
SwanyBot Complete - AI Engine
FastAPI application for AI orchestration and code generation
"""

import os
from typing import Optional, List, Dict, Any
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from dotenv import load_dotenv

from orchestrator import UnifiedOrchestrator
from agents.multi_agent_system import MultiAgentSystem
from design_system.theme_generator import ThemeGenerator
from design_system.component_generator import ComponentGenerator
from services.wisprflow_client import WisprflowClient

load_dotenv()

app = FastAPI(
    title="SwanyBot AI Engine",
    description="AI orchestration engine for code generation and multi-agent workflows",
    version="1.0.0"
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Global instances
orchestrator: Optional[UnifiedOrchestrator] = None
multi_agent_system: Optional[MultiAgentSystem] = None
theme_generator: Optional[ThemeGenerator] = None
component_generator: Optional[ComponentGenerator] = None
wisprflow_client: Optional[WisprflowClient] = None


# Request/Response Models
class BuildRequest(BaseModel):
    spec: str
    mode: str = "yolo"  # yolo, extended, multi-agent


class GenerateRequest(BaseModel):
    spec: str
    type: str  # component, page, api, workflow
    mode: str = "yolo"


class MultiAgentRequest(BaseModel):
    task: str
    context: Optional[str] = None


class CompressRequest(BaseModel):
    prompt: str
    ratio: float = 0.6


class NotebookQueryRequest(BaseModel):
    query: str


class NotebookCreateRequest(BaseModel):
    sources: List[str]


class ThemeRequest(BaseModel):
    brand: str


class ComponentRequest(BaseModel):
    spec: str
    type: str


class WisprflowWorkflowRequest(BaseModel):
    name: str
    steps: List[Dict[str, Any]]


class WisprflowExecuteRequest(BaseModel):
    workflow_id: str
    inputs: Dict[str, Any] = {}


class BuildResponse(BaseModel):
    success: bool
    code: Optional[Dict[str, Any]] = None
    error: Optional[str] = None


class GenerateResponse(BaseModel):
    success: bool
    result: Optional[Dict[str, Any]] = None
    error: Optional[str] = None


@app.on_event("startup")
async def startup_event():
    """Initialize all services on startup"""
    global orchestrator, multi_agent_system, theme_generator, component_generator, wisprflow_client

    print("Initializing SwanyBot AI Engine...")

    try:
        orchestrator = UnifiedOrchestrator()
        await orchestrator.initialize()
        print("Orchestrator initialized")

        multi_agent_system = MultiAgentSystem()
        print("Multi-agent system initialized")

        theme_generator = ThemeGenerator()
        print("Theme generator initialized")

        component_generator = ComponentGenerator()
        print("Component generator initialized")

        wisprflow_client = WisprflowClient()
        print("Wisprflow client initialized")

        print("SwanyBot AI Engine ready!")
    except Exception as e:
        print(f"Warning: Some services failed to initialize: {e}")


@app.get("/health")
async def health_check():
    """Health check endpoint"""
    return {
        "status": "healthy",
        "service": "swanybot-ai-engine",
        "version": "1.0.0"
    }


@app.post("/build", response_model=BuildResponse)
async def build_feature(request: BuildRequest):
    """Main build endpoint - orchestrates the build process"""
    try:
        if not orchestrator:
            raise HTTPException(status_code=503, detail="Orchestrator not initialized")

        result = await orchestrator.execute(request.spec, request.mode)

        return BuildResponse(
            success=True,
            code=result
        )
    except Exception as e:
        print(f"Build error: {e}")
        return BuildResponse(
            success=False,
            error=str(e)
        )


@app.post("/generate", response_model=GenerateResponse)
async def generate_component(request: GenerateRequest):
    """Generate a component, page, API, or workflow"""
    try:
        if not orchestrator:
            raise HTTPException(status_code=503, detail="Orchestrator not initialized")

        # Format task based on type
        task = f"Generate a {request.type}: {request.spec}"
        result = await orchestrator.execute(task, request.mode)

        return GenerateResponse(
            success=True,
            result=result
        )
    except Exception as e:
        print(f"Generate error: {e}")
        return GenerateResponse(
            success=False,
            error=str(e)
        )


@app.post("/multi-agent", response_model=GenerateResponse)
async def multi_agent_build(request: MultiAgentRequest):
    """Execute multi-agent build workflow"""
    try:
        if not multi_agent_system:
            raise HTTPException(status_code=503, detail="Multi-agent system not initialized")

        result = await multi_agent_system.execute(request.task, request.context or "")

        return GenerateResponse(
            success=True,
            result=result
        )
    except Exception as e:
        print(f"Multi-agent error: {e}")
        return GenerateResponse(
            success=False,
            error=str(e)
        )


@app.post("/compress")
async def compress_prompt(request: CompressRequest):
    """Compress a prompt using LLMLingua"""
    try:
        if not orchestrator:
            raise HTTPException(status_code=503, detail="Orchestrator not initialized")

        compressed = orchestrator.compressor.compress(request.prompt, request.ratio)

        return {
            "success": True,
            "original_length": len(request.prompt),
            "compressed_length": len(compressed),
            "compressed": compressed,
            "ratio": len(compressed) / len(request.prompt)
        }
    except Exception as e:
        print(f"Compress error: {e}")
        return {
            "success": False,
            "error": str(e)
        }


@app.post("/notebook-query")
async def query_notebook(request: NotebookQueryRequest):
    """Query NotebookLM for context"""
    try:
        if not orchestrator or not orchestrator.notebook_client:
            raise HTTPException(status_code=503, detail="NotebookLM client not initialized")

        result = await orchestrator.notebook_client.query_notebooks(request.query)

        return {
            "success": True,
            "result": result
        }
    except Exception as e:
        print(f"Notebook query error: {e}")
        return {
            "success": False,
            "error": str(e)
        }


@app.post("/notebook-create")
async def create_notebook(request: NotebookCreateRequest):
    """Create a new notebook with sources"""
    try:
        if not orchestrator or not orchestrator.notebook_client:
            raise HTTPException(status_code=503, detail="NotebookLM client not initialized")

        result = await orchestrator.notebook_client.create_notebook(request.sources)

        return {
            "success": True,
            "notebook": result
        }
    except Exception as e:
        print(f"Notebook create error: {e}")
        return {
            "success": False,
            "error": str(e)
        }


@app.post("/generate-theme")
async def generate_theme(request: ThemeRequest):
    """Generate a complete design theme"""
    try:
        if not theme_generator:
            raise HTTPException(status_code=503, detail="Theme generator not initialized")

        theme = await theme_generator.generate_theme(request.brand)

        return {
            "success": True,
            "theme": theme
        }
    except Exception as e:
        print(f"Theme generate error: {e}")
        return {
            "success": False,
            "error": str(e)
        }


@app.post("/generate-component")
async def generate_component_endpoint(request: ComponentRequest):
    """Generate a component with design system"""
    try:
        if not component_generator:
            raise HTTPException(status_code=503, detail="Component generator not initialized")

        result = await component_generator.generate_component(request.spec, request.type)

        return {
            "success": True,
            "component": result
        }
    except Exception as e:
        print(f"Component generate error: {e}")
        return {
            "success": False,
            "error": str(e)
        }


@app.post("/wisprflow/workflows")
async def create_wisprflow_workflow(request: WisprflowWorkflowRequest):
    """Create a Wisprflow workflow"""
    try:
        if not wisprflow_client:
            raise HTTPException(status_code=503, detail="Wisprflow client not initialized")

        result = await wisprflow_client.create_workflow(request.name, request.steps)

        return {
            "success": True,
            "workflow": result
        }
    except Exception as e:
        print(f"Wisprflow create error: {e}")
        return {
            "success": False,
            "error": str(e)
        }


@app.post("/wisprflow/execute")
async def execute_wisprflow(request: WisprflowExecuteRequest):
    """Execute a Wisprflow workflow"""
    try:
        if not wisprflow_client:
            raise HTTPException(status_code=503, detail="Wisprflow client not initialized")

        result = await wisprflow_client.execute_workflow(request.workflow_id, request.inputs)

        return {
            "success": True,
            "execution": result
        }
    except Exception as e:
        print(f"Wisprflow execute error: {e}")
        return {
            "success": False,
            "error": str(e)
        }


@app.get("/wisprflow/executions")
async def list_wisprflow_executions():
    """List Wisprflow executions"""
    try:
        if not wisprflow_client:
            raise HTTPException(status_code=503, detail="Wisprflow client not initialized")

        # Return empty list if no executions tracked
        return {
            "success": True,
            "executions": []
        }
    except Exception as e:
        print(f"Wisprflow list error: {e}")
        return {
            "success": False,
            "error": str(e)
        }


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
