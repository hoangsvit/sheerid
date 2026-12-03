import React from 'react';
import { createRoot } from 'react-dom/client';
import { flushSync } from 'react-dom';
import Workbench from './Workbench';
import { initializeWorkbench } from './controller.js';
import './style.css';

const mount = document.getElementById('root');
if (!mount) throw new Error('Missing workbench root');
const root = createRoot(mount);
// Mount exactly once before the existing DOM controller takes ownership.
flushSync(() => root.render(<Workbench />));
initializeWorkbench();
