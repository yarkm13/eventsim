import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router';
import { App } from './App.tsx';
import { startAnalytics } from './lib/analytics.ts';
import './styles.css';

const basename = import.meta.env.BASE_URL.replace(/\/+$/, '') || '/';

if (import.meta.env.PROD) startAnalytics();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter basename={basename}>
      <App />
    </BrowserRouter>
  </StrictMode>,
);
