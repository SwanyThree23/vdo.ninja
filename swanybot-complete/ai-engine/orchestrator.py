"""
SwanyBot Complete - Unified Orchestrator
Coordinates AI services for code generation
"""

import os
from typing import Optional, Dict, Any
import anthropic
from dotenv import load_dotenv

from services.notebooklm_client import NotebookLMClient
from services.llmlingua_compressor import PromptOptimizer
from services.openrouter_client import MultiLLMRouter
from services.wisprflow_client import WisprflowClient
from agents.multi_agent_system import MultiAgentSystem

load_dotenv()


class UnifiedOrchestrator:
    """
    Unified orchestrator that coordinates:
    - Anthropic Claude for code generation
    - NotebookLM for knowledge context
    - LLMLingua for prompt compression
    - OpenRouter for model routing
    - Wisprflow for workflow automation
    - Multi-agent system for complex tasks
    """

    def __init__(self):
        self.anthropic_client = anthropic.Anthropic(
            api_key=os.getenv("ANTHROPIC_API_KEY")
        )
        self.notebook_client: Optional[NotebookLMClient] = None
        self.compressor = PromptOptimizer()
        self.router = MultiLLMRouter()
        self.wisprflow_client = WisprflowClient()
        self.multi_agent_system = MultiAgentSystem()

        self.model = "claude-sonnet-4-20250514"
        self.thinking_budget = 10000

    async def initialize(self):
        """Initialize all connected services"""
        try:
            self.notebook_client = NotebookLMClient()
            await self.notebook_client.connect()
            print("NotebookLM client connected")
        except Exception as e:
            print(f"Warning: NotebookLM connection failed: {e}")
            self.notebook_client = None

    async def execute(self, task: str, mode: str = "yolo") -> Dict[str, Any]:
        """
        Execute a task using the specified mode

        Args:
            task: The task description
            mode: Execution mode - yolo, extended, or multi-agent

        Returns:
            Generated code and metadata
        """
        print(f"Executing task in {mode} mode: {task[:100]}...")

        # Get context from NotebookLM if available
        context = ""
        if self.notebook_client:
            try:
                context = await self.notebook_client.get_context(task)
                print(f"Retrieved context: {len(context)} chars")
            except Exception as e:
                print(f"Context retrieval failed: {e}")

        # Compress if context is too large
        if len(context) > 10000:
            print("Compressing context...")
            context = self.compressor.compress(context, 0.6)
            print(f"Compressed to: {len(context)} chars")

        # Route based on mode
        if mode == "multi-agent":
            return await self._multi_agent(task, context)
        elif mode == "extended":
            return await self._extended_thinking(task, context)
        else:
            return await self._yolo_execute(task, context)

    async def _yolo_execute(self, task: str, context: str) -> Dict[str, Any]:
        """Direct Claude call for fast execution"""
        prompt = self._build_prompt(task, context)

        try:
            response = self.anthropic_client.messages.create(
                model=self.model,
                max_tokens=4096,
                messages=[
                    {
                        "role": "user",
                        "content": prompt
                    }
                ]
            )

            code = response.content[0].text

            return {
                "mode": "yolo",
                "code": code,
                "files": self._extract_files(code),
                "usage": {
                    "input_tokens": response.usage.input_tokens,
                    "output_tokens": response.usage.output_tokens
                }
            }
        except Exception as e:
            print(f"Yolo execution error: {e}")
            raise

    async def _extended_thinking(self, task: str, context: str) -> Dict[str, Any]:
        """Use Claude with extended thinking for complex tasks"""
        prompt = self._build_prompt(task, context)

        try:
            response = self.anthropic_client.messages.create(
                model=self.model,
                max_tokens=16000,
                thinking={
                    "type": "enabled",
                    "budget_tokens": self.thinking_budget
                },
                messages=[
                    {
                        "role": "user",
                        "content": prompt
                    }
                ]
            )

            # Extract thinking and code from response
            thinking = ""
            code = ""

            for block in response.content:
                if block.type == "thinking":
                    thinking = block.thinking
                elif block.type == "text":
                    code = block.text

            return {
                "mode": "extended",
                "thinking": thinking,
                "code": code,
                "files": self._extract_files(code),
                "usage": {
                    "input_tokens": response.usage.input_tokens,
                    "output_tokens": response.usage.output_tokens
                }
            }
        except Exception as e:
            print(f"Extended thinking error: {e}")
            raise

    async def _multi_agent(self, task: str, context: str) -> Dict[str, Any]:
        """Execute using multi-agent system"""
        try:
            result = await self.multi_agent_system.execute(task, context)
            return {
                "mode": "multi-agent",
                **result
            }
        except Exception as e:
            print(f"Multi-agent execution error: {e}")
            raise

    def _build_prompt(self, task: str, context: str) -> str:
        """Build the prompt with context and instructions"""
        return f"""You are SwanyBot, an expert full-stack developer. Generate production-ready code for the following task.

CONTEXT FROM KNOWLEDGE BASE:
{context if context else "No additional context available."}

TASK:
{task}

REQUIREMENTS:
1. Generate complete, working code
2. Include all necessary imports
3. Add proper error handling
4. Use TypeScript for frontend/backend, Python for AI services
5. Follow best practices and design patterns
6. Include type definitions

OUTPUT FORMAT:
Provide the code organized by file. Use markdown code blocks with file paths:

```filepath:path/to/file.ts
// code here
```

Generate all required files to complete the task."""

    def _extract_files(self, code: str) -> Dict[str, str]:
        """Extract individual files from the generated code"""
        files = {}
        current_file = None
        current_content = []

        lines = code.split('\n')

        for line in lines:
            # Check for file path markers
            if line.startswith('```') and ':' in line:
                # Save previous file
                if current_file:
                    files[current_file] = '\n'.join(current_content)

                # Extract new file path
                parts = line.split(':')
                if len(parts) >= 2:
                    current_file = ':'.join(parts[1:]).strip()
                    current_content = []
            elif line.startswith('```') and current_file:
                # End of current file
                files[current_file] = '\n'.join(current_content)
                current_file = None
                current_content = []
            elif current_file:
                current_content.append(line)

        return files
