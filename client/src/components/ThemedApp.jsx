import { useAuth } from '../context/AuthContext';
import { ThemeProvider } from '../context/ThemeContext';
import App from '../App';

export default function ThemedApp() {
  const { user, loading, error } = useAuth();
  const useOpsTheme = user?.isAdmin || user?.isServiceEngineer;

  if (error) {
    return (
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        height: '100vh',
        backgroundColor: '#070b14',
        color: '#f87171',
        fontSize: '18px',
        fontFamily: 'system-ui, sans-serif',
        padding: '20px',
        textAlign: 'center'
      }}>
        <div>
          <h2>⚠️ Error Loading Application</h2>
          <p>{error}</p>
          <p style={{ fontSize: '14px', color: '#94a3b8', marginTop: '10px' }}>
            Make sure the backend server is running: <code>cd server && npm run dev</code>
          </p>
        </div>
      </div>
    );
  }

  return (
    <ThemeProvider isAdmin={useOpsTheme}>
      {loading ? <div className="loading">Loading...</div> : <App />}
    </ThemeProvider>
  );
}
