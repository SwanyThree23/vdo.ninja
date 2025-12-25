'use client';

import { useState } from 'react';
import { useMutation, useQuery, gql } from '@apollo/client';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from './ui/Card';
import { Button } from './ui/Button';
import { Input } from './ui/Input';
import { Badge } from './ui/Badge';

const CREATE_WORKFLOW = gql`
  mutation CreateWorkflow($input: WorkflowInput!) {
    createWorkflow(input: $input) {
      id
      name
      nodes
      status
    }
  }
`;

const GET_WORKFLOWS = gql`
  query GetWorkflows {
    workflows {
      id
      name
      nodes
      status
    }
  }
`;

interface Workflow {
  id: string;
  name: string;
  nodes: unknown;
  status: string;
}

export function WorkflowManager() {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');

  const { data, refetch } = useQuery<{ workflows: Workflow[] }>(GET_WORKFLOWS);
  const [createWorkflow, { loading }] = useMutation(CREATE_WORKFLOW);

  const handleCreate = async () => {
    if (!name.trim() || !description.trim()) return;

    try {
      await createWorkflow({
        variables: {
          input: {
            name,
            description,
          },
        },
      });
      setName('');
      setDescription('');
      refetch();
    } catch (err) {
      console.error('Create workflow error:', err);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Create Workflow */}
      <Card variant="gradient">
        <CardHeader>
          <CardTitle>Create Workflow</CardTitle>
          <CardDescription>
            Define a new automation workflow
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Input
            label="Workflow Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="My Workflow"
          />

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1.5">
              Description
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe what this workflow should do..."
              className="w-full h-32 px-4 py-3 rounded-lg bg-gray-800 border border-gray-700 text-gray-100 placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-brand-primary-500/20 focus:border-brand-primary-500 resize-none"
            />
          </div>

          <Button
            onClick={handleCreate}
            isLoading={loading}
            disabled={!name.trim() || !description.trim()}
            className="w-full"
          >
            Create Workflow
          </Button>
        </CardContent>
      </Card>

      {/* Workflows List */}
      <Card variant="elevated">
        <CardHeader>
          <CardTitle>Workflows</CardTitle>
          <CardDescription>
            Your automation workflows
          </CardDescription>
        </CardHeader>
        <CardContent>
          {data?.workflows && data.workflows.length > 0 ? (
            <div className="space-y-3">
              {data.workflows.map((workflow) => (
                <div
                  key={workflow.id}
                  className="p-4 rounded-lg bg-gray-800 border border-gray-700"
                >
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="font-medium text-gray-100">{workflow.name}</h4>
                    <Badge
                      variant={
                        workflow.status === 'active' ? 'success' :
                        workflow.status === 'error' ? 'error' : 'default'
                      }
                    >
                      {workflow.status}
                    </Badge>
                  </div>
                  <p className="text-sm text-gray-400">ID: {workflow.id}</p>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-gray-500">
              <p>No workflows yet</p>
              <p className="text-sm mt-1">Create your first workflow to get started</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
