import os
from typing import Optional, Dict, Any
import anthropic
from anthropic import Anthropic


class ClaudeService:
    """Service for interacting with Claude API"""

    def __init__(self):
        self.api_key = os.getenv("ANTHROPIC_API_KEY")
        self.client: Optional[Anthropic] = None
        self.model = os.getenv("CLAUDE_MODEL", "claude-sonnet-4-20250514")

        if self.api_key:
            self.client = Anthropic(api_key=self.api_key)

    def is_configured(self) -> bool:
        """Check if the service is properly configured"""
        return self.client is not None

    async def generate_code(
        self,
        prompt: str,
        system_prompt: Optional[str] = None,
        max_tokens: int = 4096
    ) -> Dict[str, Any]:
        """Generate code using Claude"""
        if not self.client:
            raise ValueError("Claude API key not configured")

        try:
            message = self.client.messages.create(
                model=self.model,
                max_tokens=max_tokens,
                system=system_prompt or self._get_default_system_prompt(),
                messages=[
                    {"role": "user", "content": prompt}
                ]
            )

            # Extract text content from response
            content = ""
            for block in message.content:
                if hasattr(block, 'text'):
                    content += block.text

            return {
                "success": True,
                "content": content,
                "tokens_used": message.usage.input_tokens + message.usage.output_tokens,
                "model": self.model,
            }
        except Exception as e:
            return {
                "success": False,
                "error": str(e),
                "tokens_used": 0,
            }

    async def analyze_code(self, code: str, language: str = "typescript") -> Dict[str, Any]:
        """Analyze code and provide suggestions"""
        prompt = f"""Analyze the following {language} code and provide:
1. Quality score (0-100)
2. List of issues found
3. Suggestions for improvement
4. Security concerns if any

Code:
```{language}
{code}
```

Respond in JSON format with keys: quality_score, issues, suggestions, security_concerns"""

        result = await self.generate_code(prompt, max_tokens=2048)
        return result

    async def improve_code(self, code: str, instructions: str) -> str:
        """Improve code based on instructions"""
        prompt = f"""Improve the following code based on these instructions: {instructions}

Original code:
```
{code}
```

Provide only the improved code without explanations."""

        result = await self.generate_code(prompt, max_tokens=4096)
        if result["success"]:
            return result["content"]
        raise Exception(result.get("error", "Failed to improve code"))

    def _get_default_system_prompt(self) -> str:
        """Get the default system prompt for code generation"""
        return """You are SwanyBot Pro, an expert software engineer and code generator.
Your task is to generate high-quality, production-ready code based on user requirements.

Guidelines:
1. Write clean, well-documented code following best practices
2. Include proper error handling and validation
3. Use TypeScript for frontend/backend code unless otherwise specified
4. Follow modern patterns and conventions
5. Include necessary imports and dependencies
6. Add helpful comments for complex logic
7. Consider security implications
8. Optimize for performance where relevant

Always provide complete, working code that can be used immediately.
Format code properly with correct indentation and syntax.
"""
