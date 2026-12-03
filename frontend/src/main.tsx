import React from 'react';
import { createRoot } from 'react-dom/client';
import Workbench from './Workbench';
import './style.css';
import { initializeTheme } from './theme';

initializeTheme();
const mount = document.getElementById('root');
if (!mount) throw new Error('Missing workbench root');
createRoot(mount).render(<Workbench/>);
