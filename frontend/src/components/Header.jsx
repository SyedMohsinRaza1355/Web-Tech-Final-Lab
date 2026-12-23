import { useState } from 'react';
import { applyTheme, storedTheme } from '../theme.js';

export default function Header() {
  const [theme, setTheme] = useState(storedTheme);
  return (
    <header className="header">
      <h1>
        <img src="/favicon.svg" alt="" width="36" height="36" />
        Mera Wallet
      </h1>
      <p>Your personal income and expense ledger</p>
      <select
        className="theme"
        aria-label="Theme"
        value={theme}
        onChange={(e) => {
          setTheme(e.target.value);
          applyTheme(e.target.value);
        }}
      >
        <option value="system">System theme</option>
        <option value="light">Light theme</option>
        <option value="dark">Dark theme</option>
      </select>
    </header>
  );
}
