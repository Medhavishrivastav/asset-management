import { useState, useEffect } from 'react';
import { X } from 'lucide-react';

export default function AssetFormModal({ open, title, fields, initial, onClose, onSave, wide = false }) {
  const [form, setForm] = useState({});

  useEffect(() => {
    if (open) {
      const base = {};
      fields.forEach((f) => {
        base[f.key] = initial?.[f.key] ?? '';
      });
      setForm(base);
    }
  }, [open, initial, fields]);

  if (!open) return null;

  const handleChange = (key, value) => setForm((p) => ({ ...p, [key]: value }));

  const handleSubmit = (e) => {
    e.preventDefault();
    const payload = { ...form };
    fields.forEach((f) => {
      if (f.type === 'number' && payload[f.key] !== '') {
        payload[f.key] = Number(payload[f.key]);
      }
    });
    onSave(payload);
  };

  return (
    <div className="modal-overlay" onClick={onClose} role="presentation">
      <div className={`modal-card${wide ? ' modal-card-wide' : ''}`} onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3>{title}</h3>
          <button type="button" className="modal-close" onClick={onClose} aria-label="Close">
            <X size={20} />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="modal-form">
          <div className="modal-grid">
            {fields.map((f) => (
              <div
                key={f.key}
                className={`form-group${f.fullWidth ? ' modal-field-full' : ''}`}
              >
                <label htmlFor={f.key}>{f.label}</label>
                {f.type === 'select' ? (
                  <select
                    id={f.key}
                    value={form[f.key]}
                    onChange={(e) => handleChange(f.key, e.target.value)}
                  >
                    {f.options.map((o) => (
                      <option key={o} value={o}>
                        {o}
                      </option>
                    ))}
                  </select>
                ) : f.type === 'textarea' ? (
                  <textarea
                    id={f.key}
                    rows={f.rows || 4}
                    value={form[f.key]}
                    onChange={(e) => handleChange(f.key, e.target.value)}
                  />
                ) : (
                  <input
                    id={f.key}
                    type={f.type === 'number' ? 'text' : 'text'}
                    value={form[f.key]}
                    onChange={(e) => handleChange(f.key, e.target.value)}
                  />
                )}
              </div>
            ))}
          </div>
          <div className="modal-actions">
            <button type="button" className="btn btn-ghost" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" style={{ width: 'auto' }}>
              Save
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
