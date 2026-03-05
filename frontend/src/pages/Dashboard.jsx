import React, { useState, useEffect } from 'react';
import { Plus, CheckCircle, Clock, XCircle, MoreVertical, Trash2, Edit2 } from 'lucide-react';
import api from '../api';
import { useAuth } from '../context/AuthContext';

const Dashboard = () => {
  const { role } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Form State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTaskId, setEditingTaskId] = useState(null);
  const [viewingTask, setViewingTask] = useState(null);
  const [newTask, setNewTask] = useState({ title: '', description: '', status: 'IN_PROGRESS', dueDate: '', assignedToId: '' });
  const [users, setUsers] = useState([]);
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const fetchTasks = async () => {
    try {
      setLoading(true);
      const response = await api.get('/tasks?size=50');
      // Spring Data REST Page object has content array usually
      setTasks(response.data.content || response.data || []);
    } catch (err) {
      setError('Failed to load tasks. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (role !== 'ADMIN') {
      fetchTasks();
    }
  }, [role]);

  const handleCreateTask = async (e) => {
    e.preventDefault();
    try {
      if (editingTaskId) {
        await api.put(`/tasks/${editingTaskId}`, newTask);
      } else {
        await api.post('/tasks', newTask);
      }
      setIsModalOpen(false);
      setEditingTaskId(null);
      setNewTask({ title: '', description: '', status: 'IN_PROGRESS', dueDate: '', assignedToId: '' });
      fetchTasks(); // Refresh list
    } catch (err) {
      alert(`Failed to ${editingTaskId ? 'update' : 'create'} task`);
    }
  };

  const handleEditTaskClick = (task) => {
    setEditingTaskId(task.id);
    
    // Convert array format [y,m,d,h,min,s] to standard string format expected by datetime-local input
    let formattedDate = '';
    if (task.dueDate) {
      if (Array.isArray(task.dueDate)) {
        const [y, m, d, h=0, min=0] = task.dueDate;
        // Pad numbers to match YYYY-MM-DDThh:mm format
        formattedDate = `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}T${String(h).padStart(2, '0')}:${String(min).padStart(2, '0')}`;
      } else {
        // If it's already a string, slice to expected YYYY-MM-DDThh:mm pattern
        formattedDate = new Date(task.dueDate).toISOString().slice(0, 16);
      }
    }

    setNewTask({
      title: task.title || '',
      description: task.description || '',
      status: task.status || 'IN_PROGRESS',
      dueDate: formattedDate,
      assignedToId: task.assignedTo ? task.assignedTo.id : ''
    });
    setIsModalOpen(true);
  };

  const handleUpdateStatus = async (id, newStatus) => {
    try {
      await api.patch(`/tasks/${id}/status`, { status: newStatus });
      fetchTasks();
    } catch (err) {
      alert('Failed to update status');
    }
  };

  const handleTaskDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this task?")) return;
    try {
      await api.delete(`/tasks/${id}`);
      fetchTasks();
    } catch (err) {
      alert('Failed to delete task');
    }
  };

  const fetchUsersForAssignment = async () => {
    try {
      if (role === 'ADMIN' || role === 'HR') {
        const response = await api.get('/users');
        setUsers(response.data);
      }
    } catch (err) {
      console.error('Failed to fetch users for assignmet', err);
    }
  };

  useEffect(() => {
    if (isModalOpen || role === 'ADMIN') {
      fetchUsersForAssignment();
    }
  }, [isModalOpen, role]);

  const statusColors = {
    IN_PROGRESS: 'var(--primary-color)',
    PENDING: 'var(--warning)',
    COMPLETED: 'var(--success)'
  };

  const statusIcons = {
    IN_PROGRESS: <Clock size={16} />,
    PENDING: <Clock size={16} color="var(--warning)" />,
    COMPLETED: <CheckCircle size={16} />
  };

  const isDeadlinePassed = (dueDateStr) => {
    if (!dueDateStr) return false;
    let due;
    if (Array.isArray(dueDateStr)) {
      const [y, m, d, h = 0, min = 0, s = 0] = dueDateStr;
      due = new Date(y, m - 1, d, h, min, s);
    } else {
      due = new Date(dueDateStr);
    }
    if (isNaN(due.getTime())) return false;
    return (due - currentTime) <= 0;
  };

  const getTimeRemaining = (dueDateStr, status) => {
    if (!dueDateStr) return null;
    if (status === 'COMPLETED') return <span style={{color: 'var(--success)'}}>Finished</span>;
    if (status === 'PENDING') return <span style={{color: 'var(--warning)', fontWeight: 'bold'}}>Deadline Missed</span>;
    
    let due;
    if (Array.isArray(dueDateStr)) {
      const [y, m, d, h = 0, min = 0, s = 0] = dueDateStr;
      // Note: JavaScript months are 0-indexed (0 = Jan, 11 = Dec)
      due = new Date(y, m - 1, d, h, min, s);
    } else {
      // Handles '2025-10-15T10:30:00' cleanly 
      due = new Date(dueDateStr);
    }
    
    // Safety check - if date is invalid, do not crash the component
    if (isNaN(due.getTime())) {
      console.error("Invalid Due Date format received from backend:", dueDateStr);
      return <span style={{color: 'var(--danger)'}}>Invalid Date</span>;
    }
    
    const diff = due - currentTime;

    if (diff <= 0) {
      return <span style={{color: 'var(--warning)', fontWeight: 'bold'}}>Deadline Passed</span>;
    }

    const hours = Math.floor(diff / (1000 * 60 * 60));
    const mins = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    const secs = Math.floor((diff % (1000 * 60)) / 1000);

    return <span style={{color: hours < 24 ? 'var(--warning)' : 'var(--text-secondary)'}}>
      {hours}h {mins}m {secs}s remaining
    </span>;
  };

  // Calculate Admin Stats
  const totalUsers = users.length;
  const pendingUsers = users.filter(u => !u.approved).length;
  const activeEmployees = users.filter(u => u.approved && u.role === 'EMPLOYEE').length;
  const activeHRs = users.filter(u => u.approved && u.role === 'HR').length;

  if (role === 'ADMIN') {
    return (
      <div className="container" style={{ paddingTop: '2rem' }}>
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 style={{ fontSize: '2rem', fontWeight: 'bold' }}>Admin Dashboard</h1>
            <p style={{ color: 'var(--text-secondary)' }}>System overview and user statistics</p>
          </div>
        </div>

        {error && (
          <div style={{ background: 'rgba(239, 68, 68, 0.1)', color: 'var(--danger)', padding: '12px', borderRadius: '6px', marginBottom: '16px', border: '1px solid var(--danger)' }}>
            {error}
          </div>
        )}

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
          <div className="glass-panel text-center" style={{ padding: '1.5rem', borderTop: '4px solid var(--primary-color)' }}>
            <h3 style={{ fontSize: '2rem', fontWeight: 'bold', color: 'var(--text-primary)' }}>{totalUsers}</h3>
            <p style={{ color: 'var(--text-secondary)' }}>Total Registered Users</p>
          </div>
          <div className="glass-panel text-center" style={{ padding: '1.5rem', borderTop: '4px solid var(--warning)' }}>
            <h3 style={{ fontSize: '2rem', fontWeight: 'bold', color: 'var(--text-primary)' }}>{pendingUsers}</h3>
            <p style={{ color: 'var(--text-secondary)' }}>Pending Approvals</p>
          </div>
          <div className="glass-panel text-center" style={{ padding: '1.5rem', borderTop: '4px solid var(--accent-color)' }}>
            <h3 style={{ fontSize: '2rem', fontWeight: 'bold', color: 'var(--text-primary)' }}>{activeEmployees}</h3>
            <p style={{ color: 'var(--text-secondary)' }}>Active Employees</p>
          </div>
          <div className="glass-panel text-center" style={{ padding: '1.5rem', borderTop: '4px solid var(--success)' }}>
            <h3 style={{ fontSize: '2rem', fontWeight: 'bold', color: 'var(--text-primary)' }}>{activeHRs}</h3>
            <p style={{ color: 'var(--text-secondary)' }}>Active HR Members</p>
          </div>
        </div>

        <div className="glass-panel" style={{ padding: '2.5rem', textAlign: 'center' }}>
          <h2 style={{ fontSize: '1.5rem', marginBottom: '1rem', fontWeight: 'bold', color: 'var(--text-primary)' }}>User Management Console</h2>
          <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem', maxWidth: '600px', margin: '0 auto 1.5rem' }}>
            As an Administrator, you have full access to manage roles and application access. You can approve new sign-ups, assign roles (Employee or HR), and revoke access.
          </p>
          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
            <a href="/users" style={{ 
              display: 'inline-block', 
              background: '#2563eb', 
              color: 'white', 
              padding: '12px 24px', 
              borderRadius: '8px', 
              textDecoration: 'none', 
              fontWeight: 'bold',
              boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
            }}>
              Manage Users
            </a>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container" style={{ paddingTop: '2rem' }}>
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 style={{ fontSize: '2rem', fontWeight: 'bold' }}>Tasks Dashboard</h1>
          <p style={{ color: 'var(--text-secondary)' }}>Manage your team's workload</p>
        </div>
        {(role === 'HR') && (
          <button 
            onClick={() => {
              setEditingTaskId(null);
              setNewTask({ title: '', description: '', status: 'IN_PROGRESS', dueDate: '', assignedToId: '' });
              setIsModalOpen(true);
            }}
            className="flex items-center gap-2 animate-fade-in"
          >
            <Plus size={18} />
            New Task
          </button>
        )}
      </div>

      {error && (
        <div style={{ background: 'rgba(239, 68, 68, 0.1)', color: 'var(--danger)', padding: '12px', borderRadius: '6px', marginBottom: '16px', border: '1px solid var(--danger)' }}>
          {error}
        </div>
      )}

      {loading ? (
        <div className="flex justify-center p-6 text-secondary">Loading tasks...</div>
      ) : (
        <div style={{ 
          display: 'grid', 
          gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', 
          gap: '1.5rem' 
        }}>
          {tasks.map((task) => (
            <div 
              key={task.id} 
              className="glass-panel p-6 animate-fade-in flex-col justify-between" 
              style={{ display: 'flex', minHeight: '180px', cursor: 'pointer', transition: 'transform 0.2s', border: '1px solid transparent' }}
              onClick={() => setViewingTask(task)}
              onMouseOver={(e) => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.border = '1px solid var(--border-color)'; }}
              onMouseOut={(e) => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.border = '1px solid transparent'; }}
            >
              <div>
                <div className="flex justify-between items-start mb-2">
                  <h3 style={{ fontSize: '1.1rem', fontWeight: 'bold', color: 'var(--text-primary)' }}>{task.title}</h3>
                  <div style={{ position: 'relative', display: 'flex', gap: '8px' }}>
                    {role === 'HR' && (
                      <>
                        <Edit2 
                          size={18} 
                          color="var(--accent-color)" 
                          style={{ opacity: 0.7 }}
                          onMouseOver={(e) => e.currentTarget.style.opacity = 1}
                          onMouseOut={(e) => e.currentTarget.style.opacity = 0.7}
                          onClick={(e) => {
                            e.stopPropagation();
                            handleEditTaskClick(task);
                          }}
                        />
                        <Trash2 
                          size={18} 
                          color="var(--danger)" 
                          style={{ opacity: 0.7 }}
                          onMouseOver={(e) => e.currentTarget.style.opacity = 1}
                          onMouseOut={(e) => e.currentTarget.style.opacity = 0.7}
                          onClick={(e) => {
                            e.stopPropagation();
                            handleTaskDelete(task.id);
                          }}
                        />
                      </>
                    )}
                  </div>
                </div>
                {(role === 'ADMIN' || role === 'HR') && task.assignedToName && (
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '4px' }}>
                    Assigned to: <strong>{task.assignedToName} (EMPLOYEE)</strong>
                  </div>
                )}
                {task.dueDate && (
                  <div style={{ fontSize: '0.8rem', marginTop: '4px', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <Clock size={14} color="var(--text-secondary)" />
                    {getTimeRemaining(task.dueDate, task.status)}
                  </div>
                )}
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '1rem', display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                  {task.description}
                </p>
              </div>
              
              <div className="flex justify-between items-center mt-4">
                <span style={{ 
                  display: 'inline-flex', 
                  alignItems: 'center', 
                  gap: '6px',
                  padding: '4px 10px', 
                  borderRadius: '20px', 
                  fontSize: '0.75rem', 
                  fontWeight: 'bold',
                  background: `${statusColors[task.status]}20`, // Add 20 for 12% opacity
                  color: statusColors[task.status],
                  border: `1px solid ${statusColors[task.status]}40`
                }}>
                  {statusIcons[task.status]}
                  {task.status?.replace('_', ' ')}
                </span>
                
                {task.status !== 'COMPLETED' && role === 'EMPLOYEE' && (
                  isDeadlinePassed(task.dueDate) ? (
                    <button 
                      disabled
                      style={{ background: 'var(--bg-secondary)', padding: '4px 8px', fontSize: '0.8rem', color: 'var(--text-secondary)', border: '1px solid var(--border-color)', cursor: 'not-allowed', opacity: 0.7 }}
                    >
                      Task End
                    </button>
                  ) : (
                    <button 
                      onClick={(e) => {
                        e.stopPropagation();
                        handleUpdateStatus(task.id, 'COMPLETED');
                      }}
                      style={{ background: 'transparent', padding: '4px 8px', fontSize: '0.8rem', color: 'var(--success)', border: '1px solid var(--success)' }}
                      onMouseOver={(e) => { e.currentTarget.style.background = 'var(--success)'; e.currentTarget.style.color = 'white'; }}
                      onMouseOut={(e) => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = 'var(--success)'; }}
                    >
                      Mark Completed
                    </button>
                  )
                )}
              </div>
            </div>
          ))}
          
          {tasks.length === 0 && !loading && (
            <div className="flex justify-center items-center w-full" style={{ gridColumn: '1 / -1', padding: '3rem', color: 'var(--text-secondary)', background: 'var(--bg-secondary)', borderRadius: '12px', border: '1px dashed var(--border-color)' }}>
              No tasks found. Create one to get started!
            </div>
          )}
        </div>
      )}

      {/* Basic Create Task Modal */}
      {isModalOpen && (
        <div style={{ position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh', background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)', zIndex: 50, display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
          <div className="glass-panel p-6 animate-fade-in" style={{ width: '100%', maxWidth: '500px', background: 'var(--bg-secondary)' }}>
            <h2 className="mb-4" style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>{editingTaskId ? 'Edit Task' : 'Create New Task'}</h2>
            <form onSubmit={handleCreateTask} className="flex flex-col gap-4">
              <div className="flex flex-col gap-2">
                <label>Title</label>
                <input 
                  required 
                  value={newTask.title} 
                  onChange={(e) => setNewTask({...newTask, title: e.target.value})} 
                  placeholder="Task title"
                />
              </div>
              <div className="flex flex-col gap-2">
                <label>Description</label>
                <textarea 
                  required
                  rows={4}
                  value={newTask.description} 
                  onChange={(e) => setNewTask({...newTask, description: e.target.value})} 
                  placeholder="Detailed description..."
                />
              </div>
              <div className="flex flex-col gap-2">
                <label>Deadline (Optional)</label>
                <input 
                  type="datetime-local"
                  value={newTask.dueDate} 
                  onChange={(e) => setNewTask({...newTask, dueDate: e.target.value})} 
                />
              </div>
              <div className="flex flex-col gap-2">
                <label>Assign To</label>
                <select 
                  value={newTask.assignedToId} 
                  onChange={(e) => setNewTask({...newTask, assignedToId: e.target.value})}
                  required
                >
                  <option value="" disabled>Select Employee</option>
                  {users.filter(u => u.role === 'EMPLOYEE').map(u => (
                    <option key={u.id} value={u.id}>{u.name} ({u.email})</option>
                  ))}
                </select>
              </div>
              <div className="flex justify-end gap-3 mt-4">
                <button 
                  type="button" 
                  onClick={() => {
                    setIsModalOpen(false);
                    setEditingTaskId(null);
                  }}
                  style={{ background: 'transparent', color: 'var(--text-secondary)', border: '1px solid var(--border-color)' }}
                >
                  Cancel
                </button>
                <button type="submit">{editingTaskId ? 'Save Changes' : 'Create Task'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Read-Only View Task Modal */}
      {viewingTask && (
        <div style={{ position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh', background: 'rgba(15, 23, 42, 0.75)', backdropFilter: 'blur(8px)', zIndex: 50, display: 'flex', justifyContent: 'center', alignItems: 'center', padding: '1rem' }} onClick={() => setViewingTask(null)}>
          <div className="modal-zoom" style={{ width: '100%', maxWidth: '650px', background: 'var(--bg-secondary)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '16px', padding: '2rem', boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)', overflowY: 'auto', maxHeight: '90vh' }} onClick={(e) => e.stopPropagation()}>
            
            <div className="flex justify-between items-start mb-6 border-b pb-4" style={{ borderColor: 'var(--border-color)' }}>
              <div>
                <h2 style={{ fontSize: '1.75rem', fontWeight: 'bold', color: 'var(--text-primary)', marginBottom: '8px' }}>
                  {viewingTask.title}
                </h2>
                <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                  <span style={{ 
                    display: 'inline-flex', alignItems: 'center', gap: '6px',
                    padding: '4px 10px', borderRadius: '20px', fontSize: '0.75rem', fontWeight: 'bold',
                    background: `${statusColors[viewingTask.status]}20`, color: statusColors[viewingTask.status], border: `1px solid ${statusColors[viewingTask.status]}40`
                  }}>
                    {statusIcons[viewingTask.status]}
                    {viewingTask.status?.replace('_', ' ')}
                  </span>
                  
                  {viewingTask.dueDate && (
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '0.8rem', color: 'var(--text-secondary)', background: 'rgba(0,0,0,0.2)', padding: '4px 10px', borderRadius: '20px' }}>
                      <Clock size={14} />
                      {getTimeRemaining(viewingTask.dueDate, viewingTask.status)}
                    </span>
                  )}
                </div>
              </div>
              <button onClick={() => setViewingTask(null)} style={{ background: 'transparent', border: 'none', color: 'var(--text-secondary)' }}>
                <XCircle size={24} />
              </button>
            </div>

            <div className="mb-6">
              <h4 style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '8px' }}>Description</h4>
              <div style={{ background: 'rgba(0,0,0,0.1)', padding: '1rem', borderRadius: '8px', lineHeight: '1.6', color: 'var(--text-primary)', whiteSpace: 'pre-wrap' }}>
                {viewingTask.description}
              </div>
            </div>

            <div className="mb-8 flex flex-col gap-2">
              <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '8px', borderBottom: '1px solid var(--border-color)' }}>
                <span style={{ color: 'var(--text-secondary)' }}>{role === 'EMPLOYEE' ? 'Assigned By:' : 'Assigned To:'}</span>
                <strong>
                  {role === 'EMPLOYEE' 
                    ? (viewingTask.createdByName ? `${viewingTask.createdByName} (HR)` : 'System / Self (HR)')
                    : (viewingTask.assignedToName || 'Unassigned')}
                  {(viewingTask.assignedToName && (role === 'ADMIN' || role === 'HR')) ? ' (EMPLOYEE)' : ''}
                </strong>
              </div>
            </div>

            <div className="flex justify-end gap-3 mt-4">
              <button 
                type="button" 
                onClick={() => setViewingTask(null)}
                style={{ background: 'transparent', color: 'var(--text-secondary)', border: '1px solid var(--border-color)' }}
              >
                Close
              </button>
              {viewingTask.status !== 'COMPLETED' && role === 'EMPLOYEE' && (
                isDeadlinePassed(viewingTask.dueDate) ? (
                  <button 
                    disabled
                    style={{ background: 'var(--bg-secondary)', color: 'var(--text-secondary)', border: '1px solid var(--border-color)', opacity: 0.7, cursor: 'not-allowed' }}
                  >
                    <XCircle size={18} style={{ display: 'inline', marginRight: '6px', verticalAlign: 'text-bottom' }} />
                    Task End
                  </button>
                ) : (
                  <button 
                    onClick={() => {
                      handleUpdateStatus(viewingTask.id, 'COMPLETED');
                      setViewingTask(null);
                    }}
                    style={{ background: 'var(--success)', border: '1px solid var(--success)' }}
                  >
                    <CheckCircle size={18} style={{ display: 'inline', marginRight: '6px', verticalAlign: 'text-bottom' }} />
                    Mark Completed
                  </button>
                )
              )}
            </div>

          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
