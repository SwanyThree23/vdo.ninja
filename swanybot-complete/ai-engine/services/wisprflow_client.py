"""
SwanyBot Complete - Wisprflow Client
Workflow automation integration
"""

import os
from typing import Dict, Any, List, Optional
import aiohttp
from dotenv import load_dotenv

load_dotenv()


class WisprflowClient:
    """
    Client for Wisprflow workflow automation
    Manages workflow creation, execution, and monitoring
    """

    def __init__(self):
        self.api_key = os.getenv("WISPRFLOW_API_KEY", "")
        self.base_url = os.getenv("WISPRFLOW_URL", "https://api.wisprflow.com")
        self.session: Optional[aiohttp.ClientSession] = None

        # Local workflow storage for development
        self.workflows: Dict[str, Dict[str, Any]] = {}
        self.executions: Dict[str, Dict[str, Any]] = {}
        self.execution_counter = 0

    async def _get_session(self) -> aiohttp.ClientSession:
        """Get or create aiohttp session"""
        if self.session is None or self.session.closed:
            self.session = aiohttp.ClientSession(
                headers={
                    "Authorization": f"Bearer {self.api_key}",
                    "Content-Type": "application/json"
                }
            )
        return self.session

    async def create_workflow(
        self,
        name: str,
        steps: List[Dict[str, Any]]
    ) -> Dict[str, Any]:
        """
        Create a new workflow

        Args:
            name: Workflow name
            steps: List of workflow steps/nodes

        Returns:
            Created workflow metadata
        """
        workflow_id = f"wf_{len(self.workflows) + 1}"

        workflow = {
            "id": workflow_id,
            "name": name,
            "steps": steps,
            "status": "created",
            "version": 1
        }

        # If API key is set, try remote creation
        if self.api_key:
            try:
                session = await self._get_session()
                async with session.post(
                    f"{self.base_url}/workflows",
                    json={"name": name, "steps": steps}
                ) as response:
                    if response.status == 200:
                        workflow = await response.json()
                        workflow_id = workflow.get("id", workflow_id)
            except Exception as e:
                print(f"Remote workflow creation failed: {e}")
                print("Using local storage")

        self.workflows[workflow_id] = workflow
        print(f"Created workflow: {workflow_id}")

        return workflow

    async def execute_workflow(
        self,
        workflow_id: str,
        inputs: Dict[str, Any] = {}
    ) -> Dict[str, Any]:
        """
        Execute a workflow

        Args:
            workflow_id: Workflow ID to execute
            inputs: Input data for the workflow

        Returns:
            Execution metadata and results
        """
        if workflow_id not in self.workflows:
            raise Exception(f"Workflow {workflow_id} not found")

        self.execution_counter += 1
        execution_id = f"exec_{self.execution_counter}"

        execution = {
            "id": execution_id,
            "workflow_id": workflow_id,
            "inputs": inputs,
            "status": "running",
            "result": None,
            "started_at": None,
            "completed_at": None
        }

        # If API key is set, try remote execution
        if self.api_key:
            try:
                session = await self._get_session()
                async with session.post(
                    f"{self.base_url}/workflows/{workflow_id}/execute",
                    json=inputs
                ) as response:
                    if response.status == 200:
                        remote_result = await response.json()
                        execution["result"] = remote_result
                        execution["status"] = "completed"
            except Exception as e:
                print(f"Remote execution failed: {e}")
                print("Simulating local execution")

        # Simulate execution for development
        if execution["status"] == "running":
            workflow = self.workflows[workflow_id]
            execution["result"] = self._simulate_execution(workflow, inputs)
            execution["status"] = "completed"

        self.executions[execution_id] = execution
        print(f"Executed workflow {workflow_id}: {execution_id}")

        return execution

    def _simulate_execution(
        self,
        workflow: Dict[str, Any],
        inputs: Dict[str, Any]
    ) -> Dict[str, Any]:
        """Simulate workflow execution for development"""
        results = {
            "workflow_name": workflow["name"],
            "steps_executed": len(workflow.get("steps", [])),
            "inputs_received": inputs,
            "output": {}
        }

        # Process each step
        for i, step in enumerate(workflow.get("steps", [])):
            step_name = step.get("name", f"step_{i}")
            step_type = step.get("type", "unknown")

            results["output"][step_name] = {
                "type": step_type,
                "status": "completed",
                "output": f"Simulated output for {step_name}"
            }

        return results

    async def get_workflow_status(self, execution_id: str) -> Dict[str, Any]:
        """
        Get status of a workflow execution

        Args:
            execution_id: Execution ID

        Returns:
            Execution status and details
        """
        if execution_id not in self.executions:
            raise Exception(f"Execution {execution_id} not found")

        execution = self.executions[execution_id]

        # If API key is set, try to get remote status
        if self.api_key and execution["status"] == "running":
            try:
                session = await self._get_session()
                async with session.get(
                    f"{self.base_url}/executions/{execution_id}"
                ) as response:
                    if response.status == 200:
                        return await response.json()
            except Exception as e:
                print(f"Remote status check failed: {e}")

        return execution

    async def list_workflows(self) -> List[Dict[str, Any]]:
        """List all workflows"""
        return list(self.workflows.values())

    async def list_executions(
        self,
        workflow_id: Optional[str] = None
    ) -> List[Dict[str, Any]]:
        """
        List executions, optionally filtered by workflow

        Args:
            workflow_id: Optional workflow ID to filter by

        Returns:
            List of executions
        """
        executions = list(self.executions.values())

        if workflow_id:
            executions = [e for e in executions if e["workflow_id"] == workflow_id]

        return executions

    async def delete_workflow(self, workflow_id: str) -> bool:
        """
        Delete a workflow

        Args:
            workflow_id: Workflow ID to delete

        Returns:
            True if deleted
        """
        if workflow_id in self.workflows:
            del self.workflows[workflow_id]
            print(f"Deleted workflow: {workflow_id}")
            return True

        return False

    async def close(self):
        """Close the aiohttp session"""
        if self.session and not self.session.closed:
            await self.session.close()
