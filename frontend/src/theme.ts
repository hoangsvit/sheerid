export type ThemeChoice = 'system' | 'light' | 'dark';
const KEY = 'workbench-theme';
const scheme = matchMedia('(prefers-color-scheme: dark)');
export function readTheme(): ThemeChoice {
  try {
    const value = localStorage.getItem(KEY);
    if (value === 'light' || value === 'dark') return value;
  } catch { /* preference storage is optional */ }
  return 'system';
}
function renderTheme(choice:ThemeChoice) {
  document.documentElement.classList.toggle('dark',choice === 'dark' || (choice === 'system' && scheme.matches));
}
export function applyTheme(choice:ThemeChoice) {
  try { if (choice === 'system') localStorage.removeItem(KEY); else localStorage.setItem(KEY,choice); } catch { /* keep current-page preference */ }
  current = choice;
  renderTheme(choice);
}
export function nextTheme(choice:ThemeChoice):ThemeChoice {
  return choice === 'system' ? 'light' : choice === 'light' ? 'dark' : 'system';
}
let current = readTheme();
export function initializeTheme() {
  renderTheme(current);
  scheme.addEventListener('change',()=>renderTheme(current));
}
