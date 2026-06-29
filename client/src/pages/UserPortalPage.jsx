import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Headphones, BookOpen, Bot, Monitor, ChevronRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { api } from '../api/client';
import DetailModal from '../components/DetailModal';
import { getSystemDetailSections, getSystemDetailTitle } from '../utils/assetDetails';

const pendingCalls = [
  { id: 'INC-10245', subject: 'Unable to access shared drive', priority: 'High', status: 'Open', date: '22 May 2025' },
  { id: 'INC-10238', subject: 'Outlook not syncing', priority: 'Medium', status: 'In Progress', date: '21 May 2025' },
];

export default function UserPortalPage() {
  const { user } = useAuth();
  const [workstation, setWorkstation] = useState(null);
  const [showWsDetail, setShowWsDetail] = useState(false);

  useEffect(() => {
    api.getSystems().then((res) => {
      const list = res.data || [];
      setWorkstation(list[0] || null);
    });
  }, []);

  const name = user?.displayName || `User ${user?.loginId}`;

  return (
    <>
      <div className="welcome-banner">
        <h2>Welcome, {name} 👋</h2>
        <p>How can we help you today?</p>
      </div>

      <div className="action-cards">
        <div className="action-card blue">
          <Headphones size={28} />
          <h4>Create Service Call</h4>
          <p>Raise a new service request</p>
          <button type="button" className="action-card-btn">Create New Call →</button>
        </div>
        <div className="action-card green">
          <BookOpen size={28} />
          <h4>Knowledge Bank</h4>
          <p>Search solutions & articles</p>
          <Link to="/knowledge" className="action-card-btn">
            Explore Knowledge →
          </Link>
        </div>
        <div className="action-card purple">
          <Bot size={28} />
          <h4>AI Chatbot</h4>
          <p>Get instant help</p>
          <button type="button" className="action-card-btn">Start Chat →</button>
        </div>
      </div>

      {workstation && (
        <div
          className="panel-card workstation-card workstation-card-clickable"
          role="button"
          tabIndex={0}
          onClick={() => setShowWsDetail(true)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              setShowWsDetail(true);
            }
          }}
          title="View full workstation details"
        >
          <h3>
            <Monitor size={18} /> My Workstation <ChevronRight size={16} className="detail-chevron" style={{ verticalAlign: 'middle' }} />
          </h3>
          <p className="table-hint" style={{ marginTop: -8 }}>Click for complete hardware details</p>
          <div className="workstation-grid">
            <div className="workstation-visual">🖥️</div>
            <div className="workstation-details">
              <div><span>Hostname</span><strong>{workstation.hostname}</strong></div>
              <div><span>IP Address</span><strong>{workstation.ip_address}</strong></div>
              <div><span>OS</span><strong>{workstation.os_name} {workstation.os_version}</strong></div>
              <div><span>Asset Tag</span><strong>{workstation.asset_id}</strong></div>
              <div><span>RAM</span><strong>{workstation.ram_gb} GB</strong></div>
              <div><span>Status</span><span className="badge badge-live">{workstation.status}</span></div>
            </div>
          </div>
        </div>
      )}

      <div className="panel-card">
        <h3>My Pending Service Calls</h3>
        <div className="data-table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Subject</th>
                <th>Priority</th>
                <th>Status</th>
                <th>Created</th>
              </tr>
            </thead>
            <tbody>
              {pendingCalls.map((c) => (
                <tr key={c.id}>
                  <td>{c.id}</td>
                  <td>{c.subject}</td>
                  <td>
                    <span className={`badge badge-${c.priority === 'High' ? 'critical' : 'warning'}`}>
                      {c.priority}
                    </span>
                  </td>
                  <td><span className="badge badge-info">{c.status}</span></td>
                  <td>{c.date}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <DetailModal
        open={showWsDetail && Boolean(workstation)}
        title={workstation ? getSystemDetailTitle(workstation) : ''}
        subtitle="My workstation"
        sections={workstation ? getSystemDetailSections(workstation) : []}
        onClose={() => setShowWsDetail(false)}
      />
    </>
  );
}
