import React from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { CheckSquare, BarChart2, LogOut, Sun, Moon } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import toast from 'react-hot-toast';

export default function Layout() {
  const { user, logout } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    toast.success('Logged out successfully');
    navigate('/login');
  };

  return (
    <div className="app-layout">
      <aside className="sidebar">
        <div className="logo">
          <div className="logo-mark">
            <div className="logo-icon">TF</div>
            <span className="logo-text">TaskFlow</span>
          </div>
        </div>

        <nav className="nav">
          <NavLink
            to="/tasks"
            className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
          >
            <CheckSquare size={16} className="nav-icon" />
            Tasks
          </NavLink>
          <NavLink
            to="/analytics"
            className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
          >
            <BarChart2 size={16} className="nav-icon" />
            Analytics
          </NavLink>
        </nav>

        <div className="sidebar-bottom">
          <div style={{
            padding: '10px 12px',
            borderRadius: 8,
            background: 'var(--bg-muted)',
            marginBottom: 8
          }}>
            <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {user?.name}
            </div>
            <div style={{ fontSize: 11, color: 'var(--text-muted)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {user?.email}
            </div>
          </div>

          <button className="nav-item" onClick={toggleTheme}>
            {isDark ? <Sun size={16} className="nav-icon" /> : <Moon size={16} className="nav-icon" />}
            {isDark ? 'Light Mode' : 'Dark Mode'}
          </button>

          <button className="nav-item" onClick={handleLogout}>
            <LogOut size={16} className="nav-icon" />
            Logout
          </button>
        </div>
      </aside>

      <main className="main-content">
        <Outlet />
      </main>
    </div>
  );
}
