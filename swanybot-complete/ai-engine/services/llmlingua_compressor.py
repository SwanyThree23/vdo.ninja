"""
SwanyBot Complete - LLMLingua Compressor
Prompt compression for efficient context handling
"""

import os
from typing import Optional
from dotenv import load_dotenv

load_dotenv()


class PromptOptimizer:
    """
    Prompt optimizer using LLMLingua for compression
    Reduces token usage while preserving meaning
    """

    def __init__(self):
        self.initialized = False
        self.lingua = None
        self._initialize()

    def _initialize(self):
        """Initialize LLMLingua compressor"""
        try:
            from llmlingua import PromptCompressor

            self.lingua = PromptCompressor(
                model_name="microsoft/llmlingua-2-bert-base-multilingual-cased-meetingbank",
                use_llmlingua2=True,
                device_map="cpu"  # Use CPU for broader compatibility
            )
            self.initialized = True
            print("LLMLingua initialized")

        except Exception as e:
            print(f"LLMLingua initialization failed: {e}")
            print("Falling back to simple compression")
            self.initialized = False

    def compress(self, prompt: str, target_ratio: float = 0.6) -> str:
        """
        Compress a prompt to reduce token count

        Args:
            prompt: The prompt to compress
            target_ratio: Target compression ratio (0.0-1.0)

        Returns:
            Compressed prompt
        """
        if not prompt:
            return prompt

        # If LLMLingua is not available, use simple compression
        if not self.initialized or not self.lingua:
            return self._simple_compress(prompt, target_ratio)

        try:
            result = self.lingua.compress_prompt(
                prompt,
                rate=target_ratio,
                force_tokens=['\n', '.', '!', '?', ',']
            )

            compressed = result.get('compressed_prompt', prompt)

            # Log compression stats
            original_len = len(prompt)
            compressed_len = len(compressed)
            actual_ratio = compressed_len / original_len if original_len > 0 else 1.0

            print(f"Compressed: {original_len} -> {compressed_len} chars ({actual_ratio:.2%})")

            return compressed

        except Exception as e:
            print(f"Compression error: {e}")
            return self._simple_compress(prompt, target_ratio)

    def _simple_compress(self, prompt: str, target_ratio: float) -> str:
        """
        Simple fallback compression when LLMLingua is unavailable
        Uses heuristics to reduce text size
        """
        if target_ratio >= 1.0:
            return prompt

        lines = prompt.split('\n')

        # Remove empty lines and excessive whitespace
        lines = [' '.join(line.split()) for line in lines if line.strip()]

        # Calculate target line count
        target_lines = max(1, int(len(lines) * target_ratio))

        if len(lines) <= target_lines:
            return '\n'.join(lines)

        # Prioritize lines with code or important markers
        def line_importance(line: str) -> int:
            score = 0
            if any(kw in line.lower() for kw in ['import', 'export', 'function', 'class', 'def', 'const', 'let', 'var']):
                score += 3
            if any(kw in line.lower() for kw in ['error', 'warning', 'important', 'note', 'todo']):
                score += 2
            if line.startswith('#') or line.startswith('//'):
                score += 1
            if ':' in line or '=' in line:
                score += 1
            return score

        # Sort by importance and take top lines
        scored_lines = [(line_importance(line), i, line) for i, line in enumerate(lines)]
        scored_lines.sort(key=lambda x: (-x[0], x[1]))  # Sort by importance desc, then original order

        selected = scored_lines[:target_lines]
        selected.sort(key=lambda x: x[1])  # Restore original order

        return '\n'.join(line for _, _, line in selected)

    def compress_with_context(
        self,
        prompt: str,
        context: str,
        target_ratio: float = 0.6,
        context_priority: float = 0.5
    ) -> str:
        """
        Compress prompt and context together with priority weighting

        Args:
            prompt: Main prompt
            context: Additional context
            target_ratio: Overall target ratio
            context_priority: How much to prioritize context (0.0-1.0)

        Returns:
            Compressed combined text
        """
        if not context:
            return self.compress(prompt, target_ratio)

        # Calculate individual ratios based on priority
        context_ratio = target_ratio * (1 + context_priority) / 2
        prompt_ratio = target_ratio * (1 + (1 - context_priority)) / 2

        compressed_context = self.compress(context, context_ratio)
        compressed_prompt = self.compress(prompt, prompt_ratio)

        return f"{compressed_context}\n\n{compressed_prompt}"

    def estimate_tokens(self, text: str) -> int:
        """
        Estimate token count for text
        Uses simple heuristic: ~4 characters per token
        """
        return len(text) // 4

    def should_compress(self, text: str, threshold: int = 10000) -> bool:
        """
        Determine if text should be compressed

        Args:
            text: Text to check
            threshold: Character threshold

        Returns:
            True if compression is recommended
        """
        return len(text) > threshold
