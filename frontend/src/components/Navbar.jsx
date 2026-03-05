import React from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { LogOut, LayoutDashboard } from 'lucide-react';

const Navbar = () => {
  const { role, name, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav style={{ 
      background: 'var(--bg-secondary)', 
      borderBottom: '1px solid var(--border-color)',
      padding: '0 1.5rem',
      height: '64px',
      position: 'sticky',
      top: 0,
      zIndex: 10
    }}>
      <div className="container flex justify-between items-center" style={{ height: '100%' }}>
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2" style={{ color: 'var(--text-primary)', fontWeight: 'bold', fontSize: '1.2rem', cursor: 'pointer' }} onClick={() => navigate('/')}>
            <LayoutDashboard size={24} color="var(--accent-color)" />
            TaskTracker
          </div>
        </div>
        
        <div className="flex items-center gap-4">
          {name && (
            <span style={{ color: 'var(--text-primary)', fontWeight: 'bold', fontSize: '0.95rem' }}>
              {role === 'ADMIN' ? 'Bala Krishna Talla' : `Welcome, ${name}`}
            </span>
          )}
          {role && (
            <span style={{ 
              background: 'rgba(59, 130, 246, 0.15)', 
              color: 'var(--accent-color)', 
              padding: '4px 10px', 
              borderRadius: '20px', 
              fontSize: '0.75rem', 
              fontWeight: 'bold',
              border: '1px solid rgba(59, 130, 246, 0.3)'
            }}>
              {role}
            </span>
          )}
          
          <button 
            onClick={handleLogout}
            className="flex items-center gap-2"
            style={{ 
              background: 'transparent', 
              color: 'var(--text-secondary)',
              border: '1px solid var(--border-color)',
            }}
            onMouseOver={(e) => e.currentTarget.style.color = 'var(--danger)'}
            onMouseOut={(e) => e.currentTarget.style.color = 'var(--text-secondary)'}
          >
            <LogOut size={16} />
            Logout
          </button>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
