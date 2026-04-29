import React from 'react';
import { createRoot } from 'react-dom/client';
import ReaderOverlay from '../components/ReaderOverlay';
import '../index.css';

const container = document.createElement('div');
container.id = 'readfast-root';
document.body.appendChild(container);

const shadowRoot = container.attachShadow({ mode: 'open' });

const root = createRoot(shadowRoot);

const link = document.createElement('link');
link.rel = 'stylesheet';
link.href = chrome.runtime.getURL('assets/index.css');
shadowRoot.appendChild(link);

root.render(
    <React.StrictMode>
        <div id="readfast-app" className="font-sans antialiased">
            <ReaderOverlay />
        </div>
    </React.StrictMode>
);
