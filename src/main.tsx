import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource-variable/fraunces/full.css';
import '@fontsource-variable/atkinson-hyperlegible-next/index.css';
import './ds/basis.css';
import './ds/componenten.css';
import { App } from './App';
import { GegevensBron } from './data/gegevens';

createRoot(document.getElementById('app')!).render(
  <StrictMode>
    <GegevensBron>
      <App />
    </GegevensBron>
  </StrictMode>
);
