import React, { useState, useEffect } from 'react';

const DiagnosticPage = () => {
  const [backendStatus, setBackendStatus] = useState('Checking...');
  const [error, setError] = useState(null);
  const [detailed, setDetailed] = useState(false);
  
  const API_URL = 'http://localhost:5000/api';
  
  const checkBackend = async () => {
    try {
      // Try to connect to the backend root
      const rootResponse = await fetch('http://localhost:5000/');
      
      if (rootResponse.ok) {
        setBackendStatus('Connected to backend root endpoint');
        return;
      }
      
      // Try user endpoints
      const userResponse = await fetch(`${API_URL}/users`);
      if (userResponse.ok) {
        setBackendStatus('Connected to users API endpoint');
        return;
      }
      
      setBackendStatus('Backend is running but endpoints are not responding as expected');
    } catch (err) {
      console.error('Backend connection error:', err);
      setBackendStatus('Failed to connect to backend');
      setError(err.message);
    }
  };
  
  useEffect(() => {
    checkBackend();
  }, []);
  
  return (
    <div style={{ 
      maxWidth: '800px', 
      margin: '0 auto', 
      padding: '20px', 
      fontFamily: 'Arial, sans-serif',
      color: '#333'
    }}>
      <h1 style={{ fontSize: '24px', marginBottom: '20px' }}>Backend Diagnostic Page</h1>
      
      <div style={{ 
        padding: '15px', 
        backgroundColor: backendStatus.includes('Connected') ? '#e6ffed' : '#ffebe9',
        border: `1px solid ${backendStatus.includes('Connected') ? '#34d058' : '#ff8080'}`,
        borderRadius: '5px',
        marginBottom: '20px'
      }}>
        <h2 style={{ fontSize: '18px', marginBottom: '10px' }}>Backend Status</h2>
        <p style={{ fontSize: '16px' }}><strong>Status:</strong> {backendStatus}</p>
        {error && (
          <div>
            <p style={{ color: '#d73a49', marginTop: '10px' }}><strong>Error:</strong> {error}</p>
            <button 
              onClick={() => setDetailed(!detailed)}
              style={{
                marginTop: '10px',
                padding: '5px 10px',
                backgroundColor: '#f6f8fa',
                border: '1px solid #d1d5da',
                borderRadius: '3px',
                cursor: 'pointer'
              }}
            >
              {detailed ? 'Hide Details' : 'Show Details'}
            </button>
            
            {detailed && (
              <div style={{ 
                backgroundColor: '#f6f8fa', 
                padding: '10px', 
                borderRadius: '3px',
                marginTop: '10px',
                overflowX: 'auto'
              }}>
                <h3 style={{ fontSize: '16px', marginBottom: '8px' }}>Troubleshooting Steps:</h3>
                <ol style={{ paddingLeft: '20px' }}>
                  <li>Check if the backend server is running (npm run dev in the server directory)</li>
                  <li>Verify that the server is running on port 5000</li>
                  <li>Check for CORS configuration in the backend</li>
                  <li>Verify that the .env file is properly configured with:</li>
                  <ul style={{ paddingLeft: '20px', marginTop: '5px' }}>
                    <li>PORT=5000</li>
                    <li>MONGO_URI=[your MongoDB connection string]</li>
                    <li>JWT_SECRET=[your JWT secret key]</li>
                    <li>JWT_EXPIRES_IN=30d (or your preferred expiration)</li>
                  </ul>
                  <li>Restart both frontend and backend servers</li>
                </ol>
              </div>
            )}
          </div>
        )}
      </div>
      
      <div style={{ marginTop: '20px' }}>
        <button 
          onClick={checkBackend}
          style={{
            padding: '8px 16px',
            backgroundColor: '#0366d6',
            color: 'white',
            border: 'none',
            borderRadius: '5px',
            cursor: 'pointer'
          }}
        >
          Recheck Backend Connection
        </button>
      </div>
    </div>
  );
};

export default DiagnosticPage; 