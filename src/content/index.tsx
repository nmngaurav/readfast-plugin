import React from 'react';
import { createRoot } from 'react-dom/client';
import ReaderOverlay from '../components/ReaderOverlay';
import '../index.css';

// Create a container for the app
const container = document.createElement('div');
container.id = 'readfast-root';
document.body.appendChild(container);

// Use Shadow DOM to isolate styles
const shadowRoot = container.attachShadow({ mode: 'open' });

const root = createRoot(shadowRoot);

// Inject styles into Shadow DOM
const link = document.createElement('link');
link.rel = 'stylesheet';
link.href = chrome.runtime.getURL('assets/index.css');
shadowRoot.appendChild(link);

// Message listener handling moved to ReaderOverlay component for better state control
// We just need to ensure the app container is visible/rendered


root.render(
    <React.StrictMode>
        <div id="readfast-app" className="font-sans antialiased text-slate-900">
            <ReaderOverlay />
        </div>
    </React.StrictMode>
);

// Inject fonts
const fontLink = document.createElement('link');
fontLink.href = 'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap';
fontLink.rel = 'stylesheet';
document.head.appendChild(fontLink);
