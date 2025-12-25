'use client';

import { useState } from 'react';
import { useMutation, gql } from '@apollo/client';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from './ui/Card';
import { Button } from './ui/Button';

const GENERATE_THEME = gql`
  mutation GenerateTheme($input: ThemeInput!) {
    generateTheme(input: $input) {
      name
      colors
      typography
      spacing
      borderRadius
      shadows
    }
  }
`;

interface Theme {
  name: string;
  colors: Record<string, unknown>;
  typography: Record<string, unknown>;
  spacing: Record<string, unknown>;
  borderRadius: Record<string, unknown>;
  shadows: Record<string, unknown>;
}

export function ThemeGenerator() {
  const [brand, setBrand] = useState('');

  const [generateTheme, { loading, data }] = useMutation<{ generateTheme: Theme }>(GENERATE_THEME);

  const handleGenerate = async () => {
    if (!brand.trim()) return;

    try {
      await generateTheme({
        variables: {
          input: { brand },
        },
      });
    } catch (err) {
      console.error('Generate theme error:', err);
    }
  };

  return (
    <div className="space-y-6">
      {/* Brand Input */}
      <Card variant="gradient">
        <CardHeader>
          <CardTitle>Theme Generator</CardTitle>
          <CardDescription>
            Generate a complete design system from your brand description
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1.5">
              Brand Description
            </label>
            <textarea
              value={brand}
              onChange={(e) => setBrand(e.target.value)}
              placeholder="Example: A modern fintech startup focused on cryptocurrency trading. The brand should feel trustworthy, innovative, and professional with a dark theme and accent colors that convey growth and technology."
              className="w-full h-32 px-4 py-3 rounded-lg bg-gray-800 border border-gray-700 text-gray-100 placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-brand-primary-500/20 focus:border-brand-primary-500 resize-none"
            />
          </div>

          <Button
            onClick={handleGenerate}
            isLoading={loading}
            disabled={!brand.trim()}
            className="w-full"
          >
            Generate Theme
          </Button>
        </CardContent>
      </Card>

      {/* Generated Theme */}
      {data?.generateTheme && (
        <Card variant="elevated">
          <CardHeader>
            <CardTitle>{data.generateTheme.name}</CardTitle>
            <CardDescription>Generated Design System</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              {/* Colors Preview */}
              <div>
                <h4 className="text-sm font-medium text-gray-300 mb-3">Colors</h4>
                <pre className="bg-gray-950 rounded-lg p-4 overflow-x-auto text-sm text-gray-300">
                  {JSON.stringify(data.generateTheme.colors, null, 2)}
                </pre>
              </div>

              {/* Typography */}
              <div>
                <h4 className="text-sm font-medium text-gray-300 mb-3">Typography</h4>
                <pre className="bg-gray-950 rounded-lg p-4 overflow-x-auto text-sm text-gray-300">
                  {JSON.stringify(data.generateTheme.typography, null, 2)}
                </pre>
              </div>

              {/* Spacing & Border Radius */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <h4 className="text-sm font-medium text-gray-300 mb-3">Spacing</h4>
                  <pre className="bg-gray-950 rounded-lg p-4 overflow-x-auto text-sm text-gray-300">
                    {JSON.stringify(data.generateTheme.spacing, null, 2)}
                  </pre>
                </div>
                <div>
                  <h4 className="text-sm font-medium text-gray-300 mb-3">Border Radius</h4>
                  <pre className="bg-gray-950 rounded-lg p-4 overflow-x-auto text-sm text-gray-300">
                    {JSON.stringify(data.generateTheme.borderRadius, null, 2)}
                  </pre>
                </div>
              </div>

              {/* Shadows */}
              <div>
                <h4 className="text-sm font-medium text-gray-300 mb-3">Shadows</h4>
                <pre className="bg-gray-950 rounded-lg p-4 overflow-x-auto text-sm text-gray-300">
                  {JSON.stringify(data.generateTheme.shadows, null, 2)}
                </pre>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
