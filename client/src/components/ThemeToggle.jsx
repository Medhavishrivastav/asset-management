import { useState, useRef, useEffect } from 'react';
import { Sun, Moon, ChevronDown } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

export default function ThemeToggle() {
  const { theme, setTheme } = useTheme();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const close = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, []);

  return (
    <div className="theme-toggle-wrap" ref={ref}>
      <button
        type="button"
        className="theme-toggle-btn"
        onClick={() => setOpen(!open)}
        aria-label="Change theme"
        title="Day / Night mode"
      >
        {theme === 'light' ? <Sun size={18} /> : <Moon size={18} />}
        <span>{theme === 'light' ? 'Day mode' : 'Night mode'}</span>
        <ChevronDown size={14} className={open ? 'open' : ''} />
      </button>
      {open && (
        <div className="theme-toggle-menu">
          <button
            type="button"
            className={`theme-option ${theme === 'light' ? 'active' : ''}`}
            onClick={() => {
              setTheme('light');
              setOpen(false);
            }}
          >
            <Sun size={18} />
            <div>
              <strong>Day / Light mode</strong>
              <small>Black text · bright background</small>
            </div>
          </button>
          <button
            type="button"
            className={`theme-option ${theme === 'dark' ? 'active' : ''}`}
            onClick={() => {
              setTheme('dark');
              setOpen(false);
            }}
          >
            <Moon size={18} />
            <div>
              <strong>Night / Dark mode</strong>
              <small>Light text · dark background</small>
            </div>
          </button>
        </div>
      )}
    </div>
  );
}
