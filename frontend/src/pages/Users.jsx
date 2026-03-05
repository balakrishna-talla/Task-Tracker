import React, { useState, useEffect } from 'react';
import { UserCog, CheckCircle, Trash2 } from 'lucide-react';
import api from '../api';

const Users = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const response = await api.get('/users');
      setUsers(response.data);
    } catch (err) {
      setError('Failed to load users. Please check your permissions.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleRoleChange = async (userId, newRole) => {
    try {
      await api.put(`/users/${userId}/role`, { role: newRole });
      fetchUsers();
    } catch (err) {
      alert('Failed to update role. You may not have permission.');
    }
  };

  const handleApprove = async (userId) => {
    try {
      await api.patch(`/users/${userId}/approve`);
      fetchUsers();
    } catch (err) {
      alert('Failed to approve user.');
    }
  };

  const handleReject = async (userId) => {
    if (!window.confirm("Are you sure you want to reject and delete this request?")) return;
    try {
      await api.delete(`/users/${userId}`);
      fetchUsers();
    } catch (err) {
      alert('Failed to reject user.');
    }
  };

  const handleDeleteUser = async (userId) => {
    if (!window.confirm("Are you sure you want to delete this user? This action cannot be undone.")) return;
    try {
      await api.delete(`/users/${userId}`);
      fetchUsers();
    } catch (err) {
      alert('Failed to delete user.');
    }
  };

  const pendingUsers = users.filter(u => !u.approved);
  const activeUsers = users.filter(u => u.approved);

  return (
    <div className="container" style={{ paddingTop: '2rem' }}>
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 style={{ fontSize: '2rem', fontWeight: 'bold' }}>User Management</h1>
          <p style={{ color: 'var(--text-secondary)' }}>Assign roles and manage team access</p>
        </div>
      </div>

      {error && (
        <div style={{ background: 'rgba(239, 68, 68, 0.1)', color: 'var(--danger)', padding: '12px', borderRadius: '6px', marginBottom: '16px', border: '1px solid var(--danger)' }}>
          {error}
        </div>
      )}

      {loading ? (
        <div className="flex justify-center p-6 text-secondary">Loading users...</div>
      ) : (
        <>
          {pendingUsers.length > 0 && (
            <div className="mb-8">
              <h2 className="mb-4" style={{ fontSize: '1.2rem', fontWeight: 'bold', color: 'var(--warning)' }}>Pending Approvals ({pendingUsers.length})</h2>
              <div className="glass-panel" style={{ overflow: 'hidden', padding: 0 }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                  <thead>
                    <tr style={{ borderBottom: '1px solid var(--border-color)', background: 'rgba(255,255,255,0.02)' }}>
                      <th style={{ padding: '1rem', color: 'var(--text-secondary)' }}>Name</th>
                      <th style={{ padding: '1rem', color: 'var(--text-secondary)' }}>Email</th>
                      <th style={{ padding: '1rem', color: 'var(--text-secondary)' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {pendingUsers.map((user) => (
                      <tr key={user.id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                        <td style={{ padding: '1rem' }}>{user.name}</td>
                        <td style={{ padding: '1rem' }}>{user.email}</td>
                        <td style={{ padding: '1rem' }}>
                          <div className="flex gap-2">
                            <button 
                              onClick={() => handleApprove(user.id)}
                              style={{ background: 'transparent', padding: '6px', color: 'var(--success)', border: '1px solid var(--success)', borderRadius: '6px' }}
                              title="Approve"
                            >
                              <CheckCircle size={18} />
                            </button>
                            <button 
                              onClick={() => handleReject(user.id)}
                              style={{ background: 'transparent', padding: '6px', color: 'var(--danger)', border: '1px solid var(--danger)', borderRadius: '6px' }}
                              title="Reject"
                            >
                              <Trash2 size={18} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          <h2 className="mb-4" style={{ fontSize: '1.2rem', fontWeight: 'bold' }}>Active Users ({activeUsers.length})</h2>
          <div className="glass-panel" style={{ overflow: 'hidden', padding: 0 }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--border-color)', background: 'rgba(255,255,255,0.02)' }}>
                  <th style={{ padding: '1rem', color: 'var(--text-secondary)' }}>Name</th>
                  <th style={{ padding: '1rem', color: 'var(--text-secondary)' }}>Email</th>
                  <th style={{ padding: '1rem', color: 'var(--text-secondary)' }}>Current Role</th>
                  <th style={{ padding: '1rem', color: 'var(--text-secondary)' }}>Change Role</th>
                  <th style={{ padding: '1rem', color: 'var(--text-secondary)' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {activeUsers.map((user) => (
                  <tr key={user.id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                    <td style={{ padding: '1rem' }}>{user.name}</td>
                    <td style={{ padding: '1rem' }}>{user.email}</td>
                    <td style={{ padding: '1rem' }}>
                      <span style={{ 
                        padding: '4px 8px', 
                        borderRadius: '12px', 
                        fontSize: '0.8rem',
                        background: user.role === 'ADMIN' ? 'var(--danger)20' : user.role === 'HR' ? 'var(--primary-color)20' : 'var(--text-secondary)20',
                        color: user.role === 'ADMIN' ? 'var(--danger)' : user.role === 'HR' ? 'var(--primary-color)' : 'var(--text-secondary)',
                        border: '1px solid currentColor'
                      }}>
                        {user.role}
                      </span>
                    </td>
                    <td style={{ padding: '1rem' }}>
                      <select 
                        value={user.role}
                        onChange={(e) => handleRoleChange(user.id, e.target.value)}
                        style={{ 
                          background: 'var(--bg-secondary)', 
                          border: '1px solid var(--border-color)', 
                          color: 'var(--text-primary)',
                          padding: '6px', 
                          borderRadius: '6px' 
                        }}
                        disabled={user.role === 'ADMIN'}
                      >
                        <option value="EMPLOYEE">EMPLOYEE</option>
                        <option value="HR">HR</option>
                        {user.role === 'ADMIN' && <option value="ADMIN">ADMIN</option>}
                      </select>
                    </td>
                    <td style={{ padding: '1rem' }}>
                      <button 
                        onClick={() => handleDeleteUser(user.id)}
                        disabled={user.role === 'ADMIN'}
                        style={{ 
                          background: 'transparent', padding: '6px', 
                          color: user.role === 'ADMIN' ? 'var(--text-secondary)' : 'var(--danger)', 
                          border: `1px solid ${user.role === 'ADMIN' ? 'var(--border-color)' : 'var(--danger)'}`, 
                          borderRadius: '6px',
                          cursor: user.role === 'ADMIN' ? 'not-allowed' : 'pointer',
                          opacity: user.role === 'ADMIN' ? 0.5 : 1
                        }}
                        title={user.role === 'ADMIN' ? "Cannot delete an Admin" : "Delete User"}
                      >
                        <Trash2 size={18} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
};

export default Users;
