import React from 'react';
import { Link } from 'react-router-dom';

const Navbar = ({ currentUser, onLogout }) => {
  return (
    <nav className="navbar">
      <div className="container" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Link to="/" style={{ textDecoration: 'none' }}>
          <h1>Plex</h1>
        </Link>
        <div className="nav-links">
          <Link to="/search" className="icon-link" title="Search">
            🔍
          </Link>
          <Link to="/livetv">LiveTV</Link>
          <Link to="/watchlist">Watchlist</Link>
          {currentUser && currentUser.isAdmin && (
            <Link to="/admin">Manage (CRUD)</Link>
          )}
          {currentUser ? (
            <>
              <span>{currentUser.isAdmin ? 'Admin' : 'User'}: {currentUser.username}</span>
              <button className="logout-btn" onClick={onLogout}>Logout</button>
            </>
          ) : (
            <>
              <Link to="/login">Login</Link>
              <Link to="/signup">Sign Up</Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
