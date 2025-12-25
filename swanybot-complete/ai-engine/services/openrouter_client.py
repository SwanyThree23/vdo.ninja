"""
SwanyBot Complete - OpenRouter Client
Multi-model routing for optimal LLM selection
"""

import os
from typing import Optional, Dict, Any, Literal
from openai import OpenAI
import anthropic
from dotenv import load_dotenv

load_dotenv()


ModelType = Literal["claude", "gemini", "auto"]


class MultiLLMRouter:
    """
    Multi-LLM router using OpenRouter for model selection
    Routes requests to optimal model based on task characteristics
    """

    def __init__(self):
        self.openrouter_client = OpenAI(
            base_url="https://openrouter.ai/api/v1",
            api_key=os.getenv("OPENROUTER_API_KEY", "")
        )

        self.anthropic_client = anthropic.Anthropic(
            api_key=os.getenv("ANTHROPIC_API_KEY")
        )

        # Model configurations
        self.models = {
            "claude": "anthropic/claude-sonnet-4-20250514",
            "claude-opus": "anthropic/claude-opus-4-20250514",
            "gemini-flash": "google/gemini-2.0-flash-001",
            "gemini-pro": "google/gemini-pro-1.5",
            "gpt4": "openai/gpt-4-turbo"
        }

        # Token thresholds for model selection
        self.large_context_threshold = 50000

    async def route(
        self,
        prompt: str,
        model: ModelType = "auto",
        max_tokens: int = 4096
    ) -> Dict[str, Any]:
        """
        Route a request to the optimal model

        Args:
            prompt: The prompt to process
            model: Model preference or "auto" for automatic selection
            max_tokens: Maximum tokens in response

        Returns:
            Response with model info and content
        """
        if model == "auto":
            selected_model = self._select_best_model(prompt)
        else:
            selected_model = model

        print(f"Routing to: {selected_model}")

        if selected_model == "claude":
            return await self._claude_call(prompt, max_tokens)
        else:
            return await self._openrouter_call(prompt, selected_model, max_tokens)

    def _select_best_model(self, prompt: str) -> str:
        """
        Select the best model based on prompt characteristics

        Logic:
        - Large context (>50k chars) → Claude (best context handling)
        - Code-heavy prompts → Claude (best code generation)
        - Simple/fast queries → Gemini Flash (cost-effective)
        """
        prompt_length = len(prompt)

        # Check for code indicators
        code_indicators = [
            'function', 'class', 'import', 'export', 'const', 'let', 'var',
            'def ', 'async ', 'await', '```', 'typescript', 'javascript',
            'python', 'react', 'component', 'interface', 'type '
        ]

        is_code_heavy = sum(1 for ind in code_indicators if ind.lower() in prompt.lower()) >= 3

        # Large context → Claude
        if prompt_length > self.large_context_threshold:
            print("Large context detected, using Claude")
            return "claude"

        # Code-heavy → Claude
        if is_code_heavy:
            print("Code-heavy prompt detected, using Claude")
            return "claude"

        # Default to Gemini Flash for speed/cost
        print("Using Gemini Flash for efficiency")
        return "gemini-flash"

    async def _claude_call(self, prompt: str, max_tokens: int) -> Dict[str, Any]:
        """Direct call to Anthropic Claude"""
        try:
            response = self.anthropic_client.messages.create(
                model="claude-sonnet-4-20250514",
                max_tokens=max_tokens,
                messages=[{"role": "user", "content": prompt}]
            )

            return {
                "model": "claude-sonnet-4-20250514",
                "provider": "anthropic",
                "content": response.content[0].text,
                "usage": {
                    "input_tokens": response.usage.input_tokens,
                    "output_tokens": response.usage.output_tokens
                }
            }

        except Exception as e:
            print(f"Claude call error: {e}")
            raise

    async def _openrouter_call(
        self,
        prompt: str,
        model: str,
        max_tokens: int
    ) -> Dict[str, Any]:
        """Call via OpenRouter"""
        try:
            model_id = self.models.get(model, self.models["gemini-flash"])

            response = self.openrouter_client.chat.completions.create(
                model=model_id,
                max_tokens=max_tokens,
                messages=[{"role": "user", "content": prompt}]
            )

            return {
                "model": model_id,
                "provider": "openrouter",
                "content": response.choices[0].message.content,
                "usage": {
                    "prompt_tokens": response.usage.prompt_tokens if response.usage else 0,
                    "completion_tokens": response.usage.completion_tokens if response.usage else 0
                }
            }

        except Exception as e:
            print(f"OpenRouter call error: {e}")
            raise

    async def compare_models(
        self,
        prompt: str,
        models: Optional[list] = None
    ) -> Dict[str, Any]:
        """
        Compare responses from multiple models
        Useful for testing and evaluation
        """
        if models is None:
            models = ["claude", "gemini-flash"]

        results = {}

        for model in models:
            try:
                if model == "claude":
                    result = await self._claude_call(prompt, 2048)
                else:
                    result = await self._openrouter_call(prompt, model, 2048)
                results[model] = result
            except Exception as e:
                results[model] = {"error": str(e)}

        return results

    def get_available_models(self) -> Dict[str, str]:
        """Return available models and their IDs"""
        return self.models.copy()
