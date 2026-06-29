import { Link } from 'react-router-dom';
import { HelpCircle } from 'lucide-react';
import PageHeader from '../components/PageHeader';

export default function HelpPage() {
  return (
    <>
      <PageHeader title="Help & support" />
      <div className="panel-card">
        <h3>
          <HelpCircle size={18} /> Quick links
        </h3>
        <ul className="knowledge-list">
          <li>
            <Link to="/service-call">Create a service call</Link>
          </li>
          <li>
            <Link to="/knowledge">Knowledge Bank articles</Link>
          </li>
          <li>
            <Link to="/notifications">View notifications</Link>
          </li>
          <li>
            <Link to="/profile">Edit your profile</Link>
          </li>
        </ul>
        <p className="page-intro" style={{ marginTop: 16 }}>
          IT helpdesk: extension 1234 · Email: it-support@ongc.co.in
        </p>
      </div>
    </>
  );
}
