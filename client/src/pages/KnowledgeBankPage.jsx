import { useEffect, useMemo, useState } from 'react';
import { BookOpen, RefreshCw, Plus, Pencil, Trash2, ChevronRight } from 'lucide-react';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import PageHeader from '../components/PageHeader';
import DetailModal from '../components/DetailModal';
import ClickableTableRow from '../components/ClickableTableRow';
import AssetFormModal from '../components/AssetFormModal';
import { getKnowledgeDetailSections, getKnowledgeDetailTitle } from '../utils/assetDetails';

const CATEGORIES = ['How-to', 'Email', 'SOP', 'Network', 'Security', 'FAQ', 'General'];

const KNOWLEDGE_FIELDS = [
  { key: 'title', label: 'Title' },
  { key: 'category', label: 'Category', type: 'select', options: CATEGORIES },
  { key: 'status', label: 'Status', type: 'select', options: ['published', 'draft'] },
  { key: 'author', label: 'Author' },
  { key: 'tags', label: 'Tags (comma-separated)' },
  { key: 'summary', label: 'Summary', type: 'textarea', rows: 2, fullWidth: true },
  { key: 'content', label: 'Content', type: 'textarea', rows: 8, fullWidth: true },
];

function StatusBadge({ status }) {
  const s = (status || '').toLowerCase();
  return (
    <span className={`badge badge-${s === 'published' ? 'live' : 'warning'}`}>{status || '—'}</span>
  );
}

export default function KnowledgeBankPage() {
  const { user } = useAuth();
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [detail, setDetail] = useState(null);
  const [modal, setModal] = useState({ open: false, row: null });

  const load = () => {
    setLoading(true);
    api
      .getKnowledge()
      .then((res) => setRows(res.data || []))
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => load(), []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return rows.filter((r) => {
      if (categoryFilter && r.category !== categoryFilter) return false;
      if (!q) return true;
      return (
        (r.title || '').toLowerCase().includes(q) ||
        (r.summary || '').toLowerCase().includes(q) ||
        (r.tags || '').toLowerCase().includes(q) ||
        (r.content || '').toLowerCase().includes(q)
      );
    });
  }, [rows, search, categoryFilter]);

  const handleSave = async (payload) => {
    try {
      if (modal.row) {
        await api.updateKnowledge(modal.row.article_id, payload);
      } else {
        await api.createKnowledge(payload);
      }
      setModal({ open: false, row: null });
      load();
    } catch (e) {
      alert(e.message);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this article?')) return;
    try {
      await api.deleteKnowledge(id);
      if (detail?.article_id === id) setDetail(null);
      load();
    } catch (e) {
      alert(e.message);
    }
  };

  return (
    <>
      <PageHeader title="Knowledge Bank">
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button
            type="button"
            className="btn btn-primary btn-sm"
            style={{ width: 'auto' }}
            onClick={() => setModal({ open: true, row: null })}
          >
            <Plus size={16} /> Add article
          </button>
          <button type="button" className="btn btn-ghost btn-sm" onClick={load}>
            <RefreshCw size={16} /> Refresh
          </button>
        </div>
      </PageHeader>

      <p className="admin-hint">
        Signed in as {user?.signedInAs || user?.displayName} — click a row for full article details. Add, edit, or
        delete articles as needed.
      </p>

      <div className="panel-card">
        <h3>
          <BookOpen size={18} /> Articles & guides ({filtered.length})
        </h3>
        <div className="knowledge-filter-row">
          <input
            type="search"
            placeholder="Search title, summary, tags, content…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label="Search articles"
          />
          <select value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)} aria-label="Filter category">
            <option value="">All categories</option>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
        <p className="table-hint">Click a row to read the full article. Use actions to edit or delete.</p>

        {loading ? (
          <div className="loading">Loading articles...</div>
        ) : (
          <div className="data-table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Category</th>
                  <th>Author</th>
                  <th>Status</th>
                  <th>Updated</th>
                  <th>Actions</th>
                  <th aria-hidden />
                </tr>
              </thead>
              <tbody>
                {filtered.map((r) => (
                  <ClickableTableRow key={r.article_id} onOpen={() => setDetail(r)}>
                    <td>{r.title}</td>
                    <td>
                      <span className="knowledge-cat">{r.category}</span>
                    </td>
                    <td>{r.author || '—'}</td>
                    <td>
                      <StatusBadge status={r.status} />
                    </td>
                    <td>{r.updated_at ? new Date(r.updated_at).toLocaleDateString() : '—'}</td>
                    <td
                      className="actions-cell"
                      onClick={(e) => e.stopPropagation()}
                      onKeyDown={(e) => e.stopPropagation()}
                    >
                      <button
                        type="button"
                        className="icon-btn"
                        title="Edit"
                        onClick={() => setModal({ open: true, row: r })}
                      >
                        <Pencil size={16} />
                      </button>
                      <button
                        type="button"
                        className="icon-btn danger"
                        title="Delete"
                        onClick={() => handleDelete(r.article_id)}
                      >
                        <Trash2 size={16} />
                      </button>
                    </td>
                    <td className="detail-chevron-cell" aria-hidden>
                      <ChevronRight size={16} className="detail-chevron" />
                    </td>
                  </ClickableTableRow>
                ))}
              </tbody>
            </table>
            {filtered.length === 0 && <div className="empty-state">No articles match your search.</div>}
          </div>
        )}
      </div>

      <DetailModal
        open={Boolean(detail)}
        title={detail ? getKnowledgeDetailTitle(detail) : ''}
        subtitle={detail ? `${detail.category} · ${detail.status}` : ''}
        sections={detail ? getKnowledgeDetailSections(detail) : []}
        onClose={() => setDetail(null)}
      />

      <AssetFormModal
        wide
        open={modal.open}
        title={modal.row ? 'Edit article' : 'Add article'}
        fields={KNOWLEDGE_FIELDS}
        initial={modal.row}
        onClose={() => setModal({ open: false, row: null })}
        onSave={handleSave}
      />
    </>
  );
}
