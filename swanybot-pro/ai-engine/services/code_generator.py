import time
from typing import Optional, Dict, Any
from .claude_service import ClaudeService
from models.schemas import BuildResponse
from utils.prompts import get_mode_prompt, get_mode_system_prompt


class CodeGenerator:
    """Service for generating code based on feature descriptions"""

    def __init__(self, claude_service: ClaudeService):
        self.claude_service = claude_service
        self._build_cache: Dict[str, Dict[str, Any]] = {}

    async def generate(
        self,
        build_id: str,
        description: str,
        mode: str
    ) -> BuildResponse:
        """Generate code for a feature"""
        start_time = time.time()

        # Store initial status
        self._build_cache[build_id] = {
            "status": "building",
            "started_at": start_time,
        }

        try:
            # Get mode-specific prompts
            system_prompt = get_mode_system_prompt(mode)
            user_prompt = get_mode_prompt(mode, description)

            # Generate code with Claude
            result = await self.claude_service.generate_code(
                prompt=user_prompt,
                system_prompt=system_prompt,
                max_tokens=8192
            )

            duration = int((time.time() - start_time) * 1000)

            if result["success"]:
                # Extract code from response
                code = self._extract_code(result["content"])

                self._build_cache[build_id] = {
                    "status": "completed",
                    "code": code,
                    "tokens_used": result["tokens_used"],
                    "duration": duration,
                }

                return BuildResponse(
                    success=True,
                    build_id=build_id,
                    code=code,
                    tokens_used=result["tokens_used"],
                    duration=duration,
                )
            else:
                self._build_cache[build_id] = {
                    "status": "failed",
                    "error": result.get("error", "Unknown error"),
                    "duration": duration,
                }

                return BuildResponse(
                    success=False,
                    build_id=build_id,
                    error=result.get("error", "Unknown error"),
                    duration=duration,
                )

        except Exception as e:
            duration = int((time.time() - start_time) * 1000)
            error_msg = str(e)

            self._build_cache[build_id] = {
                "status": "failed",
                "error": error_msg,
                "duration": duration,
            }

            return BuildResponse(
                success=False,
                build_id=build_id,
                error=error_msg,
                duration=duration,
            )

    def get_status(self, build_id: str) -> Optional[Dict[str, Any]]:
        """Get the status of a build"""
        return self._build_cache.get(build_id)

    def _extract_code(self, content: str) -> str:
        """Extract code from Claude's response, handling markdown code blocks"""
        # Check for code blocks
        if "```" in content:
            # Find all code blocks
            blocks = []
            lines = content.split('\n')
            in_block = False
            current_block = []

            for line in lines:
                if line.startswith('```'):
                    if in_block:
                        blocks.append('\n'.join(current_block))
                        current_block = []
                        in_block = False
                    else:
                        in_block = True
                elif in_block:
                    current_block.append(line)

            # Return the largest code block if multiple exist
            if blocks:
                return max(blocks, key=len)

        # Return content as-is if no code blocks found
        return content.strip()
