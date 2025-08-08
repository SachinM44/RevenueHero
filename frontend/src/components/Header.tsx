import React from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Calendar, LogOut } from 'lucide-react';

export const Header: React.FC = () => {
  const { user, logout } = useAuth();

  return (
    <header style={{ 
      backgroundColor: 'white', 
      boxShadow: '0 1px 2px 0 rgba(0, 0, 0, 0.05)', 
      borderBottom: '1px solid #e5e7eb' 
    }}>
      <div style={{ 
        maxWidth: '80rem', 
        marginLeft: 'auto', 
        marginRight: 'auto', 
        paddingLeft: '1rem', 
        paddingRight: '1rem' 
      }}>
        <div style={{ 
          display: 'flex', 
          justifyContent: 'space-between', 
          alignItems: 'center', 
          height: '4rem' 
        }}>
          <div style={{ display: 'flex', alignItems: 'center' }}>
            <div style={{ flexShrink: 0, display: 'flex', alignItems: 'center' }}>
              <Calendar style={{ height: '2rem', width: '2rem', color: '#2563eb' }} />
              <span style={{ 
                marginLeft: '0.5rem', 
                fontSize: '1.25rem', 
                fontWeight: 'bold', 
                color: '#111827' 
              }}>
                Meeting Follow-Up
              </span>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              {user?.picture && (
                <img
                  style={{ height: '2rem', width: '2rem', borderRadius: '9999px' }}
                  src={user.picture}
                  alt={user.name}
                />
              )}
              <div className="user-info" style={{ display: 'none' }}>
                <p style={{ fontSize: '0.875rem', fontWeight: 500, color: '#111827' }}>{user?.name}</p>
                <p style={{ fontSize: '0.75rem', color: '#6b7280' }}>{user?.email}</p>
              </div>
            </div>

            <button
              onClick={logout}
              style={{ 
                display: 'inline-flex', 
                alignItems: 'center', 
                padding: '0.5rem 0.75rem', 
                border: '1px solid #d1d5db', 
                borderRadius: '0.375rem', 
                fontSize: '0.875rem', 
                fontWeight: 500, 
                color: '#374151', 
                backgroundColor: 'white', 
                transition: 'background-color 0.2s' 
              }}
              onMouseOver={(e) => e.currentTarget.style.backgroundColor = '#f9fafb'}
              onMouseOut={(e) => e.currentTarget.style.backgroundColor = 'white'}
            >
              <LogOut style={{ height: '1rem', width: '1rem', marginRight: '0.5rem' }} />
              Sign out
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};
