import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import Userback from '@userback/widget';
import './index.css';
import App from './App.tsx';

// Not awaited: the feedback widget loads a remote script, and the app must
// render whether or not that script arrives (it may be slow or blocked).
Userback('A-eeYuutQIhHQAs5pegjunETiA7').catch((error: unknown) => {
  console.error('Userback failed to load', error);
});

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
