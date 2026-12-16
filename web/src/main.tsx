import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './app.css';
import { App } from './App';
import { loadEngine } from './engine';
import { start } from './studio';

const root = document.getElementById('root')!;

// The app plans the film with the engine's own code, so nothing is drawn until the engine is in.
loadEngine().then(() => {
  // listening starts before the page is drawn, so nothing the stage's frame says while it loads is missed
  start();
  createRoot(root).render(<StrictMode><App /></StrictMode>);
}, (why: unknown) => {
  root.textContent = 'Scriptly could not load its film engine. Check that the studio server is running, then reload this page.';
  throw why;
});
