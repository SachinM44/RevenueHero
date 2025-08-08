import React from 'react';

export const LoadingSpinner: React.FC = () => {
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{
        animation: 'spin 1s linear infinite',
        borderRadius: '9999px',
        height: '2rem',
        width: '2rem',
        borderBottom: '2px solid #2563eb'
      }}></div>
    </div>
  );
};

// Add this to index.css if not already present
// @keyframes spin {
//   from {
//     transform: rotate(0deg);
//   }
//   to {
//     transform: rotate(360deg);
//   }
// }
