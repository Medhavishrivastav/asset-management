import { Component } from 'react';

export class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('React Error Boundary caught:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          height: '100vh',
          backgroundColor: '#070b14',
          color: '#f87171',
          fontFamily: 'system-ui, sans-serif',
          padding: '20px',
          textAlign: 'center',
          flexDirection: 'column'
        }}>
          <h1>💥 Application Error</h1>
          <p>{this.state.error?.toString()}</p>
          <pre style={{
            backgroundColor: '#0d1424',
            padding: '15px',
            borderRadius: '8px',
            overflow: 'auto',
            maxWidth: '600px',
            textAlign: 'left',
            fontSize: '12px',
            color: '#22d3ee'
          }}>
            {this.state.error?.stack}
          </pre>
          <button onClick={() => window.location.reload()} style={{
            marginTop: '20px',
            padding: '10px 20px',
            backgroundColor: '#3b82f6',
            color: 'white',
            border: 'none',
            borderRadius: '6px',
            cursor: 'pointer',
            fontSize: '16px'
          }}>
            Reload Page
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
