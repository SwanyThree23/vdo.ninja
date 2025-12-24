'use client';
import { useState } from 'react';
import axios from 'axios';

export default function NotebookManager() {
  const [sources, setSources] = useState('');
  const [query, setQuery] = useState('');
  const [result, setResult] = useState('');

  const createNotebook = async () => {
    const res = await axios.post('http://localhost:8000/notebook-create', {
      sources: sources.split('\n')
    });
    alert(`Notebook created: ${res.data.notebook_id}`);
  };

  const queryNotebook = async () => {
    const res = await axios.post('http://localhost:8000/notebook-query', { query });
    setResult(res.data.result);
  };

  return (
    <div className="max-w-7xl mx-auto p-8">
      <div className="bg-gray-900/50 border border-gray-800 rounded-xl p-8">
        <h2 className="text-3xl font-bold mb-6">NotebookLM Knowledge</h2>

        <div className="grid grid-cols-2 gap-8">
          <div>
            <h3 className="font-bold mb-4">Create Notebook</h3>
            <textarea
              value={sources}
              onChange={(e) => setSources(e.target.value)}
              placeholder="URLs (one per line)"
              className="w-full h-32 bg-gray-900 border border-gray-700 rounded-lg p-4 mb-4"
            />
            <button onClick={createNotebook} className="px-6 py-3 bg-purple-600 rounded-lg font-bold">
              Create
            </button>
          </div>

          <div>
            <h3 className="font-bold mb-4">Query Knowledge</h3>
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Ask a question..."
              className="w-full bg-gray-900 border border-gray-700 rounded-lg px-4 py-3 mb-4"
            />
            <button onClick={queryNotebook} className="px-6 py-3 bg-cyan-600 rounded-lg font-bold">
              Query
            </button>
            {result && <pre className="mt-4 p-4 bg-gray-900 rounded-lg text-sm">{result}</pre>}
          </div>
        </div>
      </div>
    </div>
  );
}
