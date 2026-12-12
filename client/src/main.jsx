// Entry point: the first JavaScript file the browser runs.
// It finds <div id="root"> in index.html and tells React to render <App /> inside it.
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';

import App from './App.jsx';
import './styles/tokens.css';
import './styles/global.css';
import { registerServiceWorker } from './pwa/install.js';
import { startCloudSync } from './sync/cloudSync.js';

// Lets CodeNest be installed as an app and open offline (see src/pwa/).
registerServiceWorker();

// When you are logged in, copies your progress to your account (see src/sync/cloudSync.js).
startCloudSync();

createRoot(document.getElementById('root')).render(
  <StrictMode>
    {/* BrowserRouter watches the URL so we can show different pages without reloading. */}
    {/* basename = the folder the site lives in ("/" locally, "/codenest/" on GitHub Pages). */}
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <App />
    </BrowserRouter>
  </StrictMode>,
);
