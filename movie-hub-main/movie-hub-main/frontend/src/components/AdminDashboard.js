import React, { useState, useEffect } from 'react';
import axios from 'axios';

const BACKEND_URL = process.env.REACT_APP_API_URL || 'http://localhost:5001';

const AdminDashboard = ({ adminUser }) => {
  const [users, setUsers] = useState([]);
  const [movies, setMovies] = useState([]);
  const [activeTab, setActiveTab] = useState('users');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (adminUser) {
      if (activeTab === 'users') fetchUsers();
      if (activeTab === 'movies') fetchMovies();
    }
  }, [adminUser, activeTab]);

  const config = {
    headers: { 'user-id': adminUser ? adminUser._id : '' },
  };

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const res = await axios.get(`${BACKEND_URL}/api/users`, config);
      setUsers(res.data);
      setError(null);
    } catch (err) {
      setError('Failed to fetch users');
    } finally {
      setLoading(false);
    }
  };

  const fetchMovies = async () => {
    try {
      setLoading(true);
      const res = await axios.get(`${BACKEND_URL}/api/movies`);
      setMovies(res.data);
      setError(null);
    } catch (err) {
      setError('Failed to fetch movies');
    } finally {
      setLoading(false);
    }
  };

  const toggleAdminRole = async (user) => {
    try {
      await axios.put(`${BACKEND_URL}/api/users/${user._id}`, { isAdmin: !user.isAdmin }, config);
      fetchUsers();
    } catch (err) {
      setError('Failed to update user role');
    }
  };

  const deleteUser = async (id) => {
    if (window.confirm('Are you sure you want to delete this user?')) {
      try {
        await axios.delete(`${BACKEND_URL}/api/users/${id}`, config);
        fetchUsers();
      } catch (err) {
        setError('Failed to delete user');
      }
    }
  };

  const deleteMovie = async (id) => {
    if (window.confirm('Are you sure you want to delete this movie?')) {
      try {
        await axios.delete(`${BACKEND_URL}/api/movies/${id}`, config);
        fetchMovies();
      } catch (err) {
        setError('Failed to delete movie');
      }
    }
  };

  if (!adminUser || !adminUser.isAdmin) return <div className="error">Access Denied. Admins only.</div>;

  return (
    <div className="admin-dashboard" style={{ color: 'white', padding: '2rem' }}>
      <h2>Admin Dashboard</h2>
      
      <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem' }}>
        <button 
          className={activeTab === 'users' ? 'btn-primary' : 'btn-secondary'}
          onClick={() => setActiveTab('users')}
        >
          Manage Users
        </button>
        <button 
          className={activeTab === 'movies' ? 'btn-primary' : 'btn-secondary'}
          onClick={() => setActiveTab('movies')}
        >
          Manage Movies
        </button>
      </div>

      {error && <div className="error">{error}</div>}
      {loading && <div>Loading...</div>}

      {!loading && activeTab === 'users' && (
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid #333' }}>
              <th style={{ padding: '1rem' }}>Username</th>
              <th style={{ padding: '1rem' }}>Role</th>
              <th style={{ padding: '1rem' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map(u => (
              <tr key={u._id} style={{ borderBottom: '1px solid #333' }}>
                <td style={{ padding: '1rem' }}>{u.username}</td>
                <td style={{ padding: '1rem' }}>{u.isAdmin ? 'Admin' : 'User'}</td>
                <td style={{ padding: '1rem' }}>
                  <button onClick={() => toggleAdminRole(u)} style={{ marginRight: '1rem' }}>
                    {u.isAdmin ? 'Revoke Admin' : 'Make Admin'}
                  </button>
                  <button onClick={() => deleteUser(u._id)} style={{ color: 'red' }}>
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {!loading && activeTab === 'movies' && (
        <div>
          <p>You can add/edit movies on the main page. Here you can quickly delete them.</p>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', marginTop: '1rem' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid #333' }}>
                <th style={{ padding: '1rem' }}>Title</th>
                <th style={{ padding: '1rem' }}>Rating</th>
                <th style={{ padding: '1rem' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {movies.map(m => (
                <tr key={m._id} style={{ borderBottom: '1px solid #333' }}>
                  <td style={{ padding: '1rem' }}>{m.title}</td>
                  <td style={{ padding: '1rem' }}>{m.rating}</td>
                  <td style={{ padding: '1rem' }}>
                    <button onClick={() => deleteMovie(m._id)} style={{ color: 'red' }}>
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
