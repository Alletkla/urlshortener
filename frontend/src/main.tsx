import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { enableMocking } from '../testing/mocks/index.ts';
import App from './App.tsx';
import { env } from './config/env.ts';
import './index.css';


const root = document.getElementById('root');
if (!root) {
  // biome-ignore lint/style/noRestrictedGlobals: Meta Error outside business logic
  throw new Error('No root element found');
}

enableMocking(env.ENABLE_API_MOCKING).then(() => {
  createRoot(root).render(
    <StrictMode>
      <App />
    </StrictMode>,
  );
});
