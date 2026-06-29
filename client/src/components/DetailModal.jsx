import { useEffect } from 'react';
import { X } from 'lucide-react';

export default function DetailModal({ open, title, subtitle, sections = [], onClose }) {
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="modal-overlay" onClick={onClose} role="presentation">
      <div className="modal-card detail-modal-card" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
        <div className="modal-header">
          <div>
            <h2 className="detail-modal-title">{title}</h2>
            {subtitle ? <p className="detail-modal-subtitle">{subtitle}</p> : null}
          </div>
          <button type="button" className="modal-close" onClick={onClose} aria-label="Close">
            <X size={20} />
          </button>
        </div>
        <div className="detail-modal-body">
          {sections.map((section) => (
            <section key={section.title} className="detail-section">
              <h3 className="detail-section-title">{section.title}</h3>
              <dl className="detail-dl">
                {section.items.map((item, idx) => (
                  <div
                    key={`${section.title}-${item.label}-${idx}`}
                    className={`detail-row${item.isContent ? ' detail-row-content' : ''}`}
                  >
                    <dt>{item.label}</dt>
                    <dd>
                      {item.isContent ? (
                        <pre className="detail-content-block">{item.value || '—'}</pre>
                      ) : (
                        item.value
                      )}
                    </dd>
                  </div>
                ))}
              </dl>
            </section>
          ))}
        </div>
        <div className="detail-modal-footer">
          <button type="button" className="btn btn-ghost btn-sm" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
