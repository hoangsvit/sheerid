import React from 'react';
import { createRoot } from 'react-dom/client';
import Workbench from './Workbench';
import './style.css';

const scheme = matchMedia('(prefers-color-scheme: dark)');
const syncTheme = () => document.documentElement.classList.toggle('dark',scheme.matches);
syncTheme();
scheme.addEventListener('change',syncTheme);
const mount = document.getElementById('root');
if (!mount) throw new Error('Missing workbench root');
createRoot(mount).render(<Workbench/>);
