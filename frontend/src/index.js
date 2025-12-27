import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import VisualDashboard from './components/VisualDashboard';

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <VisualDashboard />
  </React.StrictMode>
);
