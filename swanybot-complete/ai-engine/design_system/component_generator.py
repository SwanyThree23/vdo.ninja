"""
SwanyBot Complete - Component Generator
AI-powered component generation with design system integration
"""

import os
import json
from typing import Dict, Any, Optional
import anthropic
from dotenv import load_dotenv

load_dotenv()


class ComponentGenerator:
    """
    Generates React components with design system integration
    Uses tokens and variants for consistent styling
    """

    def __init__(self):
        self.anthropic_client = anthropic.Anthropic(
            api_key=os.getenv("ANTHROPIC_API_KEY")
        )
        self.model = "claude-sonnet-4-20250514"

        # Load design system files
        self.tokens = self._load_json("design-system/core/tokens.json")
        self.variants = self._load_json("design-system/components/variants.json")

    def _load_json(self, relative_path: str) -> Dict[str, Any]:
        """Load JSON file from relative path"""
        try:
            base_path = os.path.dirname(os.path.dirname(os.path.dirname(__file__)))
            full_path = os.path.join(base_path, relative_path)

            with open(full_path, "r") as f:
                return json.load(f)
        except Exception as e:
            print(f"Could not load {relative_path}: {e}")
            return {}

    async def generate_component(
        self,
        spec: str,
        component_type: str
    ) -> Dict[str, Any]:
        """
        Generate a component with design system integration

        Args:
            spec: Component specification
            component_type: Type (button, input, card, modal, etc.)

        Returns:
            Component code, types, and usage example
        """
        prompt = self._build_prompt(spec, component_type)

        try:
            response = self.anthropic_client.messages.create(
                model=self.model,
                max_tokens=4096,
                messages=[{"role": "user", "content": prompt}]
            )

            code = response.content[0].text

            return {
                "type": component_type,
                "code": self._extract_component_code(code),
                "types": self._extract_types(code),
                "usage": self._extract_usage(code),
                "raw": code
            }

        except Exception as e:
            print(f"Component generation error: {e}")
            raise

    def _build_prompt(self, spec: str, component_type: str) -> str:
        """Build the component generation prompt"""

        # Get variant info for the component type if available
        variant_info = self.variants.get(component_type, {})

        return f"""You are a React component expert. Generate a production-ready TypeScript component.

COMPONENT SPECIFICATION:
{spec}

COMPONENT TYPE: {component_type}

DESIGN SYSTEM TOKENS:
{json.dumps(self.tokens, indent=2)}

EXISTING VARIANTS FOR {component_type.upper()}:
{json.dumps(variant_info, indent=2) if variant_info else "No existing variants - create new ones."}

REQUIREMENTS:
1. Use TypeScript with proper types
2. Use Tailwind CSS for styling
3. Apply design tokens from the design system
4. Include variant and size props
5. Use forwardRef for DOM element access
6. Add proper JSDoc comments
7. Export component and types separately

OUTPUT FORMAT:
Provide three sections:

## Component Code
```typescript
// The main component file
```

## Types
```typescript
// Type definitions
```

## Usage Example
```tsx
// Example usage
```

Generate a complete, production-ready component."""

    def _extract_component_code(self, response: str) -> str:
        """Extract component code from response"""
        return self._extract_section(response, "Component Code")

    def _extract_types(self, response: str) -> str:
        """Extract type definitions from response"""
        return self._extract_section(response, "Types")

    def _extract_usage(self, response: str) -> str:
        """Extract usage example from response"""
        return self._extract_section(response, "Usage Example")

    def _extract_section(self, response: str, section_name: str) -> str:
        """Extract a specific section from the response"""
        lines = response.split('\n')
        in_section = False
        in_code_block = False
        code_lines = []

        for line in lines:
            if f"## {section_name}" in line:
                in_section = True
                continue

            if in_section:
                if line.startswith("## ") and section_name not in line:
                    break

                if line.startswith("```"):
                    if in_code_block:
                        break
                    in_code_block = True
                    continue

                if in_code_block:
                    code_lines.append(line)

        return '\n'.join(code_lines)

    async def generate_with_variants(
        self,
        spec: str,
        component_type: str,
        variants: list
    ) -> Dict[str, Any]:
        """
        Generate component with specific variants

        Args:
            spec: Component specification
            component_type: Type of component
            variants: List of variant names to include

        Returns:
            Component with specified variants
        """
        variant_spec = f"{spec}\n\nInclude these variants: {', '.join(variants)}"
        return await self.generate_component(variant_spec, component_type)

    async def generate_component_suite(
        self,
        spec: str
    ) -> Dict[str, Dict[str, Any]]:
        """
        Generate a suite of related components

        Args:
            spec: Suite specification

        Returns:
            Dictionary of generated components
        """
        prompt = f"""Based on this specification, identify the components needed:

{spec}

List the component types needed (e.g., button, input, card).
Return as JSON: {{"components": ["type1", "type2"]}}"""

        try:
            response = self.anthropic_client.messages.create(
                model=self.model,
                max_tokens=500,
                messages=[{"role": "user", "content": prompt}]
            )

            content = response.content[0].text

            # Extract component list
            import re
            match = re.search(r'\{[^}]+\}', content)
            if match:
                data = json.loads(match.group())
                component_types = data.get("components", [])
            else:
                component_types = ["button", "input", "card"]

            # Generate each component
            suite = {}
            for comp_type in component_types:
                suite[comp_type] = await self.generate_component(spec, comp_type)

            return suite

        except Exception as e:
            print(f"Suite generation error: {e}")
            return {}

    def get_available_tokens(self) -> Dict[str, Any]:
        """Return available design tokens"""
        return self.tokens

    def get_available_variants(self) -> Dict[str, Any]:
        """Return available component variants"""
        return self.variants
