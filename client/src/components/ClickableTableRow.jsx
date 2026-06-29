/** Table row that opens a detail view on click; use stopPropagation on action cells. */
export default function ClickableTableRow({ children, onOpen, title = 'View details' }) {
  const handleKey = (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onOpen();
    }
  };

  return (
    <tr
      className="data-table-row-clickable"
      onClick={onOpen}
      onKeyDown={handleKey}
      tabIndex={0}
      role="button"
      title={title}
    >
      {children}
    </tr>
  );
}
