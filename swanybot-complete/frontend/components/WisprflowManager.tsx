'use client';

import { useState } from 'react';
import { useMutation, gql } from '@apollo/client';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from './ui/Card';
import { Button } from './ui/Button';
import { Input } from './ui/Input';
import { Badge } from './ui/Badge';

const CREATE_WISPRFLOW = gql`
  mutation CreateWisprflowWorkflow($input: WisprflowInput!) {
    createWisprflowWorkflow(input: $input) {
      id
      name
      steps
      status
    }
  }
`;

const EXECUTE_WISPRFLOW = gql`
  mutation ExecuteWisprflow($workflowId: ID!, $inputs: JSON) {
    executeWisprflow(workflowId: $workflowId, inputs: $inputs) {
      id
      workflowId
      status
      result
      createdAt
    }
  }
`;

interface WisprflowWorkflow {
  id: string;
  name: string;
  steps: unknown[];
  status: string;
}

interface WisprflowExecution {
  id: string;
  workflowId: string;
  status: string;
  result: unknown;
  createdAt: string;
}

const defaultSteps = [
  { name: 'fetch_context', type: 'notebooklm', config: { query: 'dynamic' } },
  { name: 'compress_prompt', type: 'llmlingua', config: { ratio: 0.6 } },
  { name: 'generate_code', type: 'claude', config: { mode: 'extended' } },
  { name: 'review_code', type: 'multi_agent', config: { agents: ['reviewer'] } },
];

export function WisprflowManager() {
  const [name, setName] = useState('');
  const [createdWorkflow, setCreatedWorkflow] = useState<WisprflowWorkflow | null>(null);

  const [createWisprflow, { loading: creating }] = useMutation(CREATE_WISPRFLOW);
  const [executeWisprflow, { loading: executing, data: executionData }] = useMutation(EXECUTE_WISPRFLOW);

  const handleCreate = async () => {
    if (!name.trim()) return;

    try {
      const result = await createWisprflow({
        variables: {
          input: {
            name,
            steps: defaultSteps,
          },
        },
      });
      setCreatedWorkflow(result.data.createWisprflowWorkflow);
      setName('');
    } catch (err) {
      console.error('Create Wisprflow error:', err);
    }
  };

  const handleExecute = async () => {
    if (!createdWorkflow) return;

    try {
      await executeWisprflow({
        variables: {
          workflowId: createdWorkflow.id,
          inputs: { test: true },
        },
      });
    } catch (err) {
      console.error('Execute Wisprflow error:', err);
    }
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Create Wisprflow */}
        <Card variant="gradient">
          <CardHeader>
            <CardTitle>Create Wisprflow Workflow</CardTitle>
            <CardDescription>
              Build automated AI pipelines
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Input
              label="Workflow Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="My AI Pipeline"
            />

            {/* Default Steps Preview */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Pipeline Steps (default)
              </label>
              <div className="space-y-2">
                {defaultSteps.map((step, i) => (
                  <div
                    key={i}
                    className="flex items-center gap-3 p-3 rounded-lg bg-gray-800 border border-gray-700"
                  >
                    <span className="w-6 h-6 rounded-full bg-brand-primary-600 flex items-center justify-center text-xs">
                      {i + 1}
                    </span>
                    <div>
                      <p className="text-sm font-medium text-gray-100">{step.name}</p>
                      <p className="text-xs text-gray-400">{step.type}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <Button
              onClick={handleCreate}
              isLoading={creating}
              disabled={!name.trim()}
              className="w-full"
            >
              Create Workflow
            </Button>
          </CardContent>
        </Card>

        {/* Created Workflow & Execution */}
        <Card variant="elevated">
          <CardHeader>
            <CardTitle>Workflow Status</CardTitle>
            <CardDescription>
              Execute and monitor your workflow
            </CardDescription>
          </CardHeader>
          <CardContent>
            {createdWorkflow ? (
              <div className="space-y-4">
                <div className="p-4 rounded-lg bg-gray-800 border border-gray-700">
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="font-medium text-gray-100">{createdWorkflow.name}</h4>
                    <Badge variant="success">{createdWorkflow.status}</Badge>
                  </div>
                  <p className="text-sm text-gray-400">ID: {createdWorkflow.id}</p>
                  <p className="text-sm text-gray-400">
                    Steps: {Array.isArray(createdWorkflow.steps) ? createdWorkflow.steps.length : 0}
                  </p>
                </div>

                <Button
                  onClick={handleExecute}
                  isLoading={executing}
                  variant="secondary"
                  className="w-full"
                >
                  Execute Workflow
                </Button>

                {executionData?.executeWisprflow && (
                  <div className="p-4 rounded-lg bg-gray-800 border border-gray-700">
                    <h4 className="font-medium text-gray-100 mb-2">Execution Result</h4>
                    <Badge
                      variant={
                        executionData.executeWisprflow.status === 'completed'
                          ? 'success'
                          : 'warning'
                      }
                    >
                      {executionData.executeWisprflow.status}
                    </Badge>
                    <pre className="mt-3 text-xs text-gray-400 overflow-x-auto">
                      {JSON.stringify(executionData.executeWisprflow.result, null, 2)}
                    </pre>
                  </div>
                )}
              </div>
            ) : (
              <div className="text-center py-8 text-gray-500">
                <p>No workflow created yet</p>
                <p className="text-sm mt-1">Create a workflow to get started</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
