"""
SwanyBot Complete - Code Generator
Direct code generation agent for simpler tasks
"""

import os
from typing import Dict, Any, Optional
import anthropic
from dotenv import load_dotenv

load_dotenv()


class CodeGenerator:
    """
    Code generator for direct code generation without multi-agent overhead
    """

    def __init__(self):
        self.anthropic_client = anthropic.Anthropic(
            api_key=os.getenv("ANTHROPIC_API_KEY")
        )
        self.model = "claude-sonnet-4-20250514"

    async def generate(
        self,
        spec: str,
        component_type: str,
        context: Optional[str] = None,
        design_tokens: Optional[Dict[str, Any]] = None
    ) -> Dict[str, Any]:
        """
        Generate code for a specific component type

        Args:
            spec: Component specification
            component_type: Type of component (component, page, api, workflow)
            context: Additional context from NotebookLM
            design_tokens: Design system tokens to apply

        Returns:
            Generated code and metadata
        """
        prompt = self._build_prompt(spec, component_type, context, design_tokens)

        try:
            response = self.anthropic_client.messages.create(
                model=self.model,
                max_tokens=4096,
                messages=[{"role": "user", "content": prompt}]
            )

            code = response.content[0].text

            return {
                "type": component_type,
                "code": code,
                "files": self._extract_files(code),
                "usage": {
                    "input_tokens": response.usage.input_tokens,
                    "output_tokens": response.usage.output_tokens
                }
            }

        except Exception as e:
            print(f"Code generation error: {e}")
            raise

    def _build_prompt(
        self,
        spec: str,
        component_type: str,
        context: Optional[str],
        design_tokens: Optional[Dict[str, Any]]
    ) -> str:
        """Build the generation prompt"""

        type_instructions = {
            "component": """Generate a React TypeScript component:
- Use functional component with hooks
- Include proper TypeScript types
- Add JSDoc comments
- Export types separately
- Use Tailwind CSS for styling""",

            "page": """Generate a Next.js page:
- Use App Router conventions
- Include metadata export
- Handle loading and error states
- Implement proper data fetching
- Use TypeScript""",

            "api": """Generate an API endpoint:
- Use Next.js API routes or Express
- Include request validation
- Add proper error handling
- Return typed responses
- Include OpenAPI comments""",

            "workflow": """Generate an n8n or workflow definition:
- Define nodes and connections
- Include error handling nodes
- Add proper triggers
- Configure credentials placeholders
- Export as JSON"""
        }

        instruction = type_instructions.get(component_type, type_instructions["component"])

        design_context = ""
        if design_tokens:
            design_context = f"""
DESIGN SYSTEM TOKENS:
{design_tokens}

Apply these tokens for consistent styling."""

        return f"""You are SwanyBot, an expert code generator. Generate production-ready {component_type}.

{instruction}

SPECIFICATION:
{spec}

{f"CONTEXT:{chr(10)}{context}" if context else ""}
{design_context}

OUTPUT FORMAT:
Use markdown code blocks with file paths:
```filepath:path/to/file.ts
// code
```

Generate complete, working code."""

    def _extract_files(self, code: str) -> Dict[str, str]:
        """Extract files from generated code"""
        files = {}
        current_file = None
        current_content = []

        for line in code.split('\n'):
            if line.startswith('```') and ':' in line:
                if current_file:
                    files[current_file] = '\n'.join(current_content)
                parts = line.split(':')
                if len(parts) >= 2:
                    current_file = ':'.join(parts[1:]).strip()
                    current_content = []
            elif line.startswith('```') and current_file:
                files[current_file] = '\n'.join(current_content)
                current_file = None
                current_content = []
            elif current_file:
                current_content.append(line)

        return files

    async def generate_with_tests(
        self,
        spec: str,
        component_type: str,
        context: Optional[str] = None
    ) -> Dict[str, Any]:
        """Generate code with accompanying tests"""

        # Generate main code
        result = await self.generate(spec, component_type, context)

        # Generate tests
        test_prompt = f"""Generate comprehensive tests for this code:

{result['code']}

Use Jest for TypeScript/JavaScript.
Include:
- Unit tests
- Edge cases
- Mock implementations

Format: ```filepath:tests/file.test.ts```"""

        try:
            test_response = self.anthropic_client.messages.create(
                model=self.model,
                max_tokens=2048,
                messages=[{"role": "user", "content": test_prompt}]
            )

            result['tests'] = test_response.content[0].text
            result['test_files'] = self._extract_files(result['tests'])

        except Exception as e:
            print(f"Test generation error: {e}")
            result['tests'] = ""
            result['test_files'] = {}

        return result
