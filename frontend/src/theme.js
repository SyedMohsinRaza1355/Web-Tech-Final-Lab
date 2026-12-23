// 'system' follows the device; the choice is remembered on this browser
const dark = window.matchMedia('(prefers-color-scheme: dark)');
const KEY = 'mera-wallet-theme';

export const storedTheme = () => localStorage.getItem(KEY) || 'system';

export function applyTheme(choice = storedTheme()) {
  localStorage.setItem(KEY, choice);
  const resolved = choice === 'system' ? (dark.matches ? 'dark' : 'light') : choice;
  document.documentElement.dataset.theme = resolved;
  document.querySelector('meta[name="theme-color"]').content = resolved === 'dark' ? '#0e1a1a' : '#0e4f49';
}

dark.addEventListener('change', () => applyTheme());
