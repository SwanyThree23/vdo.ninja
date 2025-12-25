"""
SwanyBot Complete - Multi-Agent System
LangGraph-based multi-agent workflow for complex code generation
"""

import os
from typing import TypedDict, Optional, Dict, Any, Literal
import anthropic
from langgraph.graph import StateGraph, END
from dotenv import load_dotenv

load_dotenv()


class AgentState(TypedDict):
    """State passed between agents in the workflow"""
    task: str
    context: str
    code: str
    tests: str
    docs: str
    status: str
    iteration: int
    review_feedback: str


class MultiAgentSystem:
    """
    Multi-agent system using LangGraph for coordinated code generation

    Agents:
    - Researcher: Gathers context from NotebookLM
    - Coder: Generates the code
    - Tester: Creates tests
    - Documenter: Writes documentation
    - Reviewer: Reviews and approves or requests iteration
    """

    def __init__(self):
        self.anthropic_client = anthropic.Anthropic(
            api_key=os.getenv("ANTHROPIC_API_KEY")
        )
        self.model = "claude-sonnet-4-20250514"
        self.max_iterations = 3
        self.graph = self._build_graph()

    def _build_graph(self) -> StateGraph:
        """Build the LangGraph workflow"""
        workflow = StateGraph(AgentState)

        # Add nodes
        workflow.add_node("researcher", self._research)
        workflow.add_node("coder", self._code)
        workflow.add_node("tester", self._test)
        workflow.add_node("documenter", self._document)
        workflow.add_node("reviewer", self._review)

        # Add edges
        workflow.set_entry_point("researcher")
        workflow.add_edge("researcher", "coder")
        workflow.add_edge("coder", "tester")
        workflow.add_edge("tester", "documenter")
        workflow.add_edge("documenter", "reviewer")

        # Conditional edge from reviewer
        workflow.add_conditional_edges(
            "reviewer",
            self._should_iterate,
            {
                "iterate": "coder",
                "complete": END
            }
        )

        return workflow.compile()

    def _research(self, state: AgentState) -> AgentState:
        """Research agent - gathers relevant context"""
        print("Researcher: Gathering context...")

        prompt = f"""You are a research agent. Analyze this task and identify key technical requirements, patterns, and considerations.

TASK: {state['task']}

EXISTING CONTEXT: {state['context']}

Provide a structured analysis including:
1. Technical requirements
2. Recommended patterns and approaches
3. Potential challenges
4. Dependencies needed

Keep your response focused and actionable."""

        try:
            response = self.anthropic_client.messages.create(
                model=self.model,
                max_tokens=2048,
                messages=[{"role": "user", "content": prompt}]
            )

            research = response.content[0].text
            state['context'] = f"{state['context']}\n\nRESEARCH FINDINGS:\n{research}"
            state['status'] = "researched"

        except Exception as e:
            print(f"Research error: {e}")
            state['status'] = "research_failed"

        return state

    def _code(self, state: AgentState) -> AgentState:
        """Coder agent - generates the code"""
        print("Coder: Generating code...")

        iteration_context = ""
        if state.get('review_feedback'):
            iteration_context = f"\n\nPREVIOUS FEEDBACK TO ADDRESS:\n{state['review_feedback']}"

        prompt = f"""You are an expert code generator. Create production-ready code for this task.

TASK: {state['task']}

CONTEXT AND RESEARCH:
{state['context']}
{iteration_context}

REQUIREMENTS:
1. Write complete, working code
2. Include all imports and dependencies
3. Add proper error handling
4. Use TypeScript for frontend/backend
5. Follow best practices
6. Include type definitions

Format your code with file paths:
```filepath:path/to/file.ts
// code
```"""

        try:
            response = self.anthropic_client.messages.create(
                model=self.model,
                max_tokens=4096,
                messages=[{"role": "user", "content": prompt}]
            )

            state['code'] = response.content[0].text
            state['status'] = "coded"

        except Exception as e:
            print(f"Coding error: {e}")
            state['status'] = "coding_failed"

        return state

    def _test(self, state: AgentState) -> AgentState:
        """Tester agent - creates tests"""
        print("Tester: Creating tests...")

        prompt = f"""You are a test engineer. Create comprehensive tests for this code.

TASK: {state['task']}

CODE TO TEST:
{state['code']}

Create:
1. Unit tests for all functions
2. Integration tests for key flows
3. Edge case tests
4. Mock implementations as needed

Use Jest for TypeScript, pytest for Python.
Format with file paths like: ```filepath:tests/file.test.ts```"""

        try:
            response = self.anthropic_client.messages.create(
                model=self.model,
                max_tokens=3000,
                messages=[{"role": "user", "content": prompt}]
            )

            state['tests'] = response.content[0].text
            state['status'] = "tested"

        except Exception as e:
            print(f"Testing error: {e}")
            state['status'] = "testing_failed"

        return state

    def _document(self, state: AgentState) -> AgentState:
        """Documenter agent - writes documentation"""
        print("Documenter: Writing documentation...")

        prompt = f"""You are a technical writer. Create documentation for this code.

TASK: {state['task']}

CODE:
{state['code']}

TESTS:
{state['tests']}

Create:
1. API documentation with examples
2. Usage guide
3. Configuration options
4. Type definitions documentation

Keep it concise but comprehensive."""

        try:
            response = self.anthropic_client.messages.create(
                model=self.model,
                max_tokens=2048,
                messages=[{"role": "user", "content": prompt}]
            )

            state['docs'] = response.content[0].text
            state['status'] = "documented"

        except Exception as e:
            print(f"Documentation error: {e}")
            state['status'] = "documentation_failed"

        return state

    def _review(self, state: AgentState) -> AgentState:
        """Reviewer agent - reviews and approves or requests changes"""
        print("Reviewer: Reviewing output...")

        prompt = f"""You are a senior code reviewer. Review this implementation.

TASK: {state['task']}

CODE:
{state['code']}

TESTS:
{state['tests']}

DOCUMENTATION:
{state['docs']}

Review for:
1. Code quality and best practices
2. Test coverage
3. Documentation completeness
4. Security considerations
5. Performance

If the code is production-ready, respond with: APPROVED

If changes are needed, respond with: NEEDS_ITERATION
Then list specific improvements needed."""

        try:
            response = self.anthropic_client.messages.create(
                model=self.model,
                max_tokens=1500,
                messages=[{"role": "user", "content": prompt}]
            )

            review = response.content[0].text

            if "APPROVED" in review:
                state['status'] = "approved"
                state['review_feedback'] = ""
            else:
                state['status'] = "needs_iteration"
                state['review_feedback'] = review
                state['iteration'] = state.get('iteration', 0) + 1

        except Exception as e:
            print(f"Review error: {e}")
            state['status'] = "review_failed"

        return state

    def _should_iterate(self, state: AgentState) -> Literal["iterate", "complete"]:
        """Determine if we should iterate or complete"""
        if state['status'] == "approved":
            return "complete"

        iteration = state.get('iteration', 0)
        if iteration >= self.max_iterations:
            print(f"Max iterations ({self.max_iterations}) reached")
            return "complete"

        return "iterate"

    async def execute(self, task: str, context: str = "") -> Dict[str, Any]:
        """Execute the multi-agent workflow"""
        print(f"Starting multi-agent execution for: {task[:100]}...")

        initial_state: AgentState = {
            "task": task,
            "context": context,
            "code": "",
            "tests": "",
            "docs": "",
            "status": "started",
            "iteration": 0,
            "review_feedback": ""
        }

        try:
            # Run the graph
            final_state = self.graph.invoke(initial_state)

            return {
                "code": final_state.get("code", ""),
                "tests": final_state.get("tests", ""),
                "docs": final_state.get("docs", ""),
                "status": final_state.get("status", "unknown"),
                "iterations": final_state.get("iteration", 0),
                "files": self._extract_files(final_state.get("code", ""))
            }

        except Exception as e:
            print(f"Multi-agent execution error: {e}")
            raise

    def _extract_files(self, code: str) -> Dict[str, str]:
        """Extract individual files from generated code"""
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
