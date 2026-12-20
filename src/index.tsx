import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './components/app';
import './index.css';

const root: ReturnType<typeof createRoot> = createRoot(
  document.getElementById('root') as HTMLElement,
);

root.render(
  <StrictMode>
    <App />
  </StrictMode>,
);
