import LiveDateTime from './LiveDateTime';

/** Page title row with live day, date, and time on every screen */
export default function PageHeader({ title, children }) {
  return (
    <div className="page-header-row">
      <div className="page-header-title-block">
        {title && <h2>{title}</h2>}
        <LiveDateTime variant="inline" />
      </div>
      {children && <div className="page-header-actions">{children}</div>}
    </div>
  );
}
