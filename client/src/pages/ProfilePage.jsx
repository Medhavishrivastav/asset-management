import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Save, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { api } from '../api/client';
import PageHeader from '../components/PageHeader';

export default function ProfilePage() {
  const { user, refreshUser } = useAuth();
  const [searchParams] = useSearchParams();
  const editing = searchParams.get('edit') === '1';

  const [form, setForm] = useState({
    display_name: user?.displayName || '',
    email: user?.email || '',
    department: user?.department || '',
    phone: user?.phone || '',
  });
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');

  const set = (key, val) => setForm((f) => ({ ...f, [key]: val }));

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMsg('');
    try {
      const res = await api.updateProfile(form);
      await refreshUser(res.user);
      setMsg('Profile saved successfully.');
    } catch (err) {
      setMsg(err.message || 'Could not save profile');
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <PageHeader title="My profile" />
      <div className="panel-card profile-card">
        <h3>
          <User size={18} /> {user?.signedInAs}
        </h3>
        <p className="profile-id-line">
          <strong>ID:</strong> {user?.employeeId || user?.loginId}
        </p>

        {msg && <div className="toast-msg">{msg}</div>}

        <form onSubmit={handleSave} className="profile-form">
          <div className="form-group">
            <label htmlFor="display_name">Display name</label>
            <input
              id="display_name"
              value={form.display_name}
              onChange={(e) => set('display_name', e.target.value)}
              disabled={!editing && false}
            />
          </div>
          <div className="form-group">
            <label htmlFor="email">Email</label>
            <input
              id="email"
              type="email"
              value={form.email}
              onChange={(e) => set('email', e.target.value)}
              placeholder="you@ongc.co.in"
            />
          </div>
          <div className="form-group">
            <label htmlFor="department">Department</label>
            <input
              id="department"
              value={form.department}
              onChange={(e) => set('department', e.target.value)}
              placeholder="IT / Operations"
            />
          </div>
          <div className="form-group">
            <label htmlFor="phone">Phone</label>
            <input
              id="phone"
              value={form.phone}
              onChange={(e) => set('phone', e.target.value)}
              placeholder="Extension or mobile"
            />
          </div>
          <button type="submit" className="btn btn-primary" style={{ width: 'auto' }} disabled={saving}>
            <Save size={16} />
            {saving ? 'Saving...' : 'Save profile'}
          </button>
        </form>
      </div>
    </>
  );
}
