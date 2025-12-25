'use client';

import { useState } from 'react';
import { useMutation, gql } from '@apollo/client';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from './ui/Card';
import { Button } from './ui/Button';
import { Input } from './ui/Input';
import { Badge } from './ui/Badge';

const CREATE_NOTEBOOK = gql`
  mutation CreateNotebook($input: NotebookInput!) {
    createNotebook(input: $input) {
      id
      sources
      status
    }
  }
`;

const QUERY_NOTEBOOK = gql`
  mutation QueryNotebook($query: String!) {
    queryNotebook(query: $query)
  }
`;

interface Notebook {
  id: string;
  sources: string[];
  status: string;
}

export function NotebookManager() {
  const [sources, setSources] = useState('');
  const [query, setQuery] = useState('');
  const [createdNotebook, setCreatedNotebook] = useState<Notebook | null>(null);

  const [createNotebook, { loading: creating }] = useMutation(CREATE_NOTEBOOK);
  const [queryNotebook, { loading: querying, data: queryResult }] = useMutation(QUERY_NOTEBOOK);

  const handleCreate = async () => {
    const sourceList = sources
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);

    if (sourceList.length === 0) return;

    try {
      const result = await createNotebook({
        variables: {
          input: { sources: sourceList },
        },
      });
      setCreatedNotebook(result.data.createNotebook);
      setSources('');
    } catch (err) {
      console.error('Create notebook error:', err);
    }
  };

  const handleQuery = async () => {
    if (!query.trim()) return;

    try {
      await queryNotebook({
        variables: { query },
      });
    } catch (err) {
      console.error('Query notebook error:', err);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Create Notebook */}
      <Card variant="gradient">
        <CardHeader>
          <CardTitle>Create Notebook</CardTitle>
          <CardDescription>
            Add sources to create a knowledge base
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1.5">
              Sources (one URL per line)
            </label>
            <textarea
              value={sources}
              onChange={(e) => setSources(e.target.value)}
              placeholder="https://docs.example.com/api
https://github.com/example/repo
https://example.com/documentation"
              className="w-full h-32 px-4 py-3 rounded-lg bg-gray-800 border border-gray-700 text-gray-100 placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-brand-primary-500/20 focus:border-brand-primary-500 resize-none font-mono text-sm"
            />
          </div>

          <Button
            onClick={handleCreate}
            isLoading={creating}
            disabled={!sources.trim()}
            className="w-full"
          >
            Create Notebook
          </Button>

          {createdNotebook && (
            <div className="p-4 rounded-lg bg-gray-800 border border-gray-700">
              <div className="flex items-center justify-between mb-2">
                <h4 className="font-medium text-gray-100">Notebook Created</h4>
                <Badge variant="success">{createdNotebook.status}</Badge>
              </div>
              <p className="text-sm text-gray-400">ID: {createdNotebook.id}</p>
              <p className="text-sm text-gray-400">
                Sources: {createdNotebook.sources?.length || 0}
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Query Knowledge */}
      <Card variant="elevated">
        <CardHeader>
          <CardTitle>Query Knowledge</CardTitle>
          <CardDescription>
            Search your notebooks for relevant context
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Input
            label="Search Query"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="How do I implement authentication?"
          />

          <Button
            onClick={handleQuery}
            isLoading={querying}
            disabled={!query.trim()}
            variant="secondary"
            className="w-full"
          >
            Search Notebooks
          </Button>

          {queryResult?.queryNotebook && (
            <div className="mt-4">
              <h4 className="text-sm font-medium text-gray-300 mb-2">Results</h4>
              <div className="p-4 rounded-lg bg-gray-800 border border-gray-700">
                <pre className="text-sm text-gray-300 whitespace-pre-wrap">
                  {typeof queryResult.queryNotebook === 'string'
                    ? queryResult.queryNotebook
                    : JSON.stringify(queryResult.queryNotebook, null, 2)}
                </pre>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
