import React from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout, isAdmin, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="navbar">
      <Link to="/" className="navbar-brand">⚡ QuizMaster</Link>
      <div className="navbar-links">
        {isAuthenticated ? (
          <>
            <NavLink to="/dashboard" className={({ isActive }) => `nav-link${isActive?' active':''}`}>Dashboard</NavLink>
            <NavLink to="/quiz" className={({ isActive }) => `nav-link${isActive?' active':''}`}>Take Quiz</NavLink>
            <NavLink to="/leaderboard" className={({ isActive }) => `nav-link${isActive?' active':''}`}>Leaderboard</NavLink>
            {isAdmin && (
              <NavLink to="/admin" className={({ isActive }) => `nav-link${isActive?' active':''}`}>Admin</NavLink>
            )}
            <NavLink to="/profile" className={({ isActive }) => `nav-link${isActive?' active':''}`}>
              {user?.username}
            </NavLink>
            <button onClick={handleLogout} className="btn btn-secondary btn-sm">Logout</button>
          </>
        ) : (
          <>
            <NavLink to="/leaderboard" className={({ isActive }) => `nav-link${isActive?' active':''}`}>Leaderboard</NavLink>
            <NavLink to="/login" className={({ isActive }) => `nav-link${isActive?' active':''}`}>Login</NavLink>
            <Link to="/register" className="btn btn-primary btn-sm">Get Started</Link>
          </>
        )}
      </div>
    </nav>
  );
}
