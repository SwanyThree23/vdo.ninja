"""
SwanyBot Complete - Theme Generator
AI-powered design system theme generation
"""

import os
import json
from typing import Dict, Any, Optional
import anthropic
from dotenv import load_dotenv

load_dotenv()


class ThemeGenerator:
    """
    Generates complete design system themes based on brand descriptions
    Creates tokens, variants, and UI rules
    """

    def __init__(self):
        self.anthropic_client = anthropic.Anthropic(
            api_key=os.getenv("ANTHROPIC_API_KEY")
        )
        self.model = "claude-sonnet-4-20250514"

        # Load base tokens as reference
        self.base_tokens = self._load_base_tokens()

    def _load_base_tokens(self) -> Dict[str, Any]:
        """Load base design tokens"""
        try:
            tokens_path = os.path.join(
                os.path.dirname(__file__),
                "..", "..", "design-system", "core", "tokens.json"
            )
            with open(tokens_path, "r") as f:
                return json.load(f)
        except Exception as e:
            print(f"Could not load base tokens: {e}")
            return {}

    async def generate_theme(self, brand_description: str) -> Dict[str, Any]:
        """
        Generate a complete design system theme

        Args:
            brand_description: Description of the brand identity

        Returns:
            Complete theme configuration
        """
        prompt = f"""You are a design system expert. Generate a complete design system theme based on this brand description:

BRAND DESCRIPTION:
{brand_description}

Generate a JSON design system with this exact structure:
{{
  "name": "Theme Name",
  "colors": {{
    "brand": {{
      "primary": {{ "50": "#...", "100": "#...", ..., "900": "#..." }},
      "secondary": {{ "50": "#...", "100": "#...", ..., "900": "#..." }},
      "accent": {{ "50": "#...", "100": "#...", ..., "900": "#..." }}
    }},
    "neutral": {{
      "0": "#ffffff",
      "50": "#...",
      ...
      "950": "#..."
    }},
    "semantic": {{
      "success": "#...",
      "warning": "#...",
      "error": "#...",
      "info": "#..."
    }}
  }},
  "typography": {{
    "fontFamily": {{
      "sans": "font-stack",
      "mono": "font-stack"
    }},
    "fontSize": {{
      "xs": "0.75rem",
      "sm": "0.875rem",
      "base": "1rem",
      "lg": "1.125rem",
      "xl": "1.25rem",
      "2xl": "1.5rem",
      "3xl": "1.875rem",
      "4xl": "2.25rem"
    }},
    "fontWeight": {{
      "normal": "400",
      "medium": "500",
      "semibold": "600",
      "bold": "700"
    }},
    "lineHeight": {{
      "tight": "1.25",
      "normal": "1.5",
      "relaxed": "1.75"
    }}
  }},
  "spacing": {{
    "1": "0.25rem",
    "2": "0.5rem",
    "3": "0.75rem",
    "4": "1rem",
    "5": "1.25rem",
    "6": "1.5rem",
    "8": "2rem",
    "10": "2.5rem",
    "12": "3rem",
    "16": "4rem"
  }},
  "borderRadius": {{
    "sm": "0.125rem",
    "md": "0.375rem",
    "lg": "0.5rem",
    "xl": "0.75rem",
    "2xl": "1rem",
    "full": "9999px"
  }},
  "shadows": {{
    "sm": "0 1px 2px 0 rgb(0 0 0 / 0.05)",
    "md": "0 4px 6px -1px rgb(0 0 0 / 0.1)",
    "lg": "0 10px 15px -3px rgb(0 0 0 / 0.1)",
    "xl": "0 20px 25px -5px rgb(0 0 0 / 0.1)"
  }}
}}

Ensure colors are harmonious and accessible (WCAG AA compliant).
Return ONLY valid JSON, no explanation."""

        try:
            response = self.anthropic_client.messages.create(
                model=self.model,
                max_tokens=4096,
                messages=[{"role": "user", "content": prompt}]
            )

            content = response.content[0].text

            # Extract JSON from response
            theme = self._extract_json(content)

            if theme:
                # Save to file
                await self._save_theme(theme)
                return theme
            else:
                raise Exception("Failed to parse theme JSON")

        except Exception as e:
            print(f"Theme generation error: {e}")
            raise

    def _extract_json(self, text: str) -> Optional[Dict[str, Any]]:
        """Extract JSON from text response"""
        # Try direct parse
        try:
            return json.loads(text)
        except json.JSONDecodeError:
            pass

        # Try to find JSON block
        start = text.find('{')
        end = text.rfind('}') + 1

        if start >= 0 and end > start:
            try:
                return json.loads(text[start:end])
            except json.JSONDecodeError:
                pass

        return None

    async def _save_theme(self, theme: Dict[str, Any]):
        """Save generated theme to file"""
        try:
            output_path = os.path.join(
                os.path.dirname(__file__),
                "..", "..", "design-system", "generated-theme.json"
            )

            with open(output_path, "w") as f:
                json.dump(theme, f, indent=2)

            print(f"Theme saved to: {output_path}")

        except Exception as e:
            print(f"Failed to save theme: {e}")

    async def generate_component_variants(
        self,
        theme: Dict[str, Any],
        component_type: str
    ) -> Dict[str, Any]:
        """
        Generate component variants based on theme

        Args:
            theme: The design theme
            component_type: Type of component (button, input, card, etc.)

        Returns:
            Component variant definitions
        """
        prompt = f"""Based on this design theme, generate component variants for a {component_type}:

THEME:
{json.dumps(theme, indent=2)}

Generate a JSON structure for {component_type} variants:
{{
  "base": "base tailwind classes",
  "variants": {{
    "primary": "classes",
    "secondary": "classes",
    "outline": "classes",
    "ghost": "classes"
  }},
  "sizes": {{
    "sm": "classes",
    "md": "classes",
    "lg": "classes"
  }}
}}

Use Tailwind CSS classes that match the theme colors.
Return ONLY valid JSON."""

        try:
            response = self.anthropic_client.messages.create(
                model=self.model,
                max_tokens=1500,
                messages=[{"role": "user", "content": prompt}]
            )

            content = response.content[0].text
            variants = self._extract_json(content)

            return variants or {}

        except Exception as e:
            print(f"Variant generation error: {e}")
            return {}

    async def generate_tailwind_config(self, theme: Dict[str, Any]) -> str:
        """
        Generate Tailwind config extension from theme

        Args:
            theme: The design theme

        Returns:
            Tailwind config snippet
        """
        config = {
            "colors": theme.get("colors", {}).get("brand", {}),
            "fontFamily": theme.get("typography", {}).get("fontFamily", {}),
            "fontSize": theme.get("typography", {}).get("fontSize", {}),
            "spacing": theme.get("spacing", {}),
            "borderRadius": theme.get("borderRadius", {}),
            "boxShadow": theme.get("shadows", {})
        }

        return f"""// Generated Tailwind theme extension
module.exports = {{
  theme: {{
    extend: {json.dumps(config, indent=6)}
  }}
}}"""
