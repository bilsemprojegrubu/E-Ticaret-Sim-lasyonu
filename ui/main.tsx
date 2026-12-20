import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './stil.css';
import { App } from './App';
import { kaydol } from './pwa';

kaydol();

createRoot(document.getElementById('kok')!).render(<StrictMode><App /></StrictMode>);
