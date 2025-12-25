'use client';

import { useState } from 'react';
import { useMutation, gql } from '@apollo/client';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from './ui/Card';
import { Button } from './ui/Button';
import { Badge } from './ui/Badge';
import { cn } from '@/lib/cn';

const BUILD_FEATURE = gql`
  mutation BuildFeature($input: BuildInput!) {
    buildFeature(input: $input) {
      id
      description
      mode
      code
      status
      createdAt
    }
  }
`;

type BuildMode = 'YOLO' | 'EXTENDED' | 'MULTI_AGENT';

interface ModeOption {
  id: BuildMode;
  label: string;
  description: string;
  icon: string;
}

const modes: ModeOption[] = [
  {
    id: 'YOLO',
    label: 'YOLO Mode',
    description: 'Fast, direct code generation',
    icon: '⚡',
  },
  {
    id: 'EXTENDED',
    label: 'Extended Thinking',
    description: 'Deep reasoning with thinking budget',
    icon: '🧠',
  },
  {
    id: 'MULTI_AGENT',
    label: 'Multi-Agent',
    description: 'Coordinated agent workflow',
    icon: '🤖',
  },
];

export function BuildInterface() {
  const [spec, setSpec] = useState('');
  const [mode, setMode] = useState<BuildMode>('YOLO');

  const [buildFeature, { loading, data, error }] = useMutation(BUILD_FEATURE);

  const handleBuild = async () => {
    if (!spec.trim()) return;

    try {
      await buildFeature({
        variables: {
          input: {
            description: spec,
            mode,
          },
        },
      });
    } catch (err) {
      console.error('Build error:', err);
    }
  };

  return (
    <div className="space-y-6">
      {/* Mode Selector */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {modes.map((m) => (
          <button
            key={m.id}
            onClick={() => setMode(m.id)}
            className={cn(
              'p-4 rounded-xl border text-left transition-all duration-200',
              mode === m.id
                ? 'border-brand-primary-500 bg-brand-primary-500/10'
                : 'border-gray-800 bg-gray-900 hover:border-gray-700'
            )}
          >
            <div className="flex items-center gap-3 mb-2">
              <span className="text-2xl">{m.icon}</span>
              <span className="font-semibold text-gray-100">{m.label}</span>
            </div>
            <p className="text-sm text-gray-400">{m.description}</p>
          </button>
        ))}
      </div>

      {/* Specification Input */}
      <Card variant="gradient">
        <CardHeader>
          <CardTitle>Build Specification</CardTitle>
          <CardDescription>
            Describe what you want to build in natural language
          </CardDescription>
        </CardHeader>
        <CardContent>
          <textarea
            value={spec}
            onChange={(e) => setSpec(e.target.value)}
            placeholder="Example: Create a React component for a user profile card with avatar, name, bio, and social links. Include hover effects and support for dark/light themes."
            className="w-full h-48 px-4 py-3 rounded-lg bg-gray-800 border border-gray-700 text-gray-100 placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-brand-primary-500/20 focus:border-brand-primary-500 resize-none"
          />

          <div className="flex items-center justify-between mt-4">
            <Badge variant="info">
              Mode: {modes.find((m) => m.id === mode)?.label}
            </Badge>
            <Button
              onClick={handleBuild}
              isLoading={loading}
              disabled={!spec.trim()}
            >
              Build Feature
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Error Display */}
      {error && (
        <Card className="border-red-500/50 bg-red-900/20">
          <CardContent>
            <p className="text-red-400">Error: {error.message}</p>
          </CardContent>
        </Card>
      )}

      {/* Result Display */}
      {data?.buildFeature && (
        <Card variant="elevated">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Generated Code</CardTitle>
              <Badge
                variant={
                  data.buildFeature.status === 'COMPLETED' ? 'success' : 'warning'
                }
              >
                {data.buildFeature.status}
              </Badge>
            </div>
            <CardDescription>Build ID: {data.buildFeature.id}</CardDescription>
          </CardHeader>
          <CardContent>
            <pre className="bg-gray-950 rounded-lg p-4 overflow-x-auto">
              <code className="text-sm text-gray-300">
                {typeof data.buildFeature.code === 'string'
                  ? data.buildFeature.code
                  : JSON.stringify(data.buildFeature.code, null, 2)}
              </code>
            </pre>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
