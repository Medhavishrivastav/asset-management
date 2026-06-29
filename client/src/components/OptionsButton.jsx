import { useState, useRef, useEffect } from 'react';
import { ChevronDown, MoreHorizontal } from 'lucide-react';

export default function OptionsButton({ label, options = [], variant = 'ghost' }) {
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
    <div className="options-btn-wrap" ref={ref}>
      <button
        type="button"
        className={`options-btn options-btn-${variant}`}
        onClick={() => setOpen(!open)}
      >
        {label || <MoreHorizontal size={18} />}
        <ChevronDown size={14} className={open ? 'open' : ''} />
      </button>
      {open && (
        <div className="options-menu">
          {options.map((opt) => (
            <button
              key={opt.label}
              type="button"
              className="dropdown-item"
              onClick={() => {
                setOpen(false);
                opt.onClick?.();
              }}
            >
              {opt.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
