import { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Star,
  LogOut,
  Settings,
  ChevronDown,
  ChevronUp,
  Kanban,
} from 'lucide-react';
import { useAuthStore } from '../../store/auth.store';
import { useBoardsStore } from '../../store/boards.store';
import { Avatar } from '../ui/Avatar';

export const Sidebar = () => {
  const { user, logout } = useAuthStore();
  const boards = useBoardsStore((s) => s.boards);
  const navigate = useNavigate();
  const [showBoards, setShowBoards] = useState(true);

  const starredBoards = boards.filter((b) => b.isStarred);
  const recentBoards = boards.slice(0, 6);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <aside className="app-sidebar">
      {/* Logo */}
      <div className="sidebar-logo">
        <div className="sidebar-logo-icon">
          <Kanban size={20} color="white" />
        </div>
        <span className="sidebar-logo-text">Dantodo</span>
      </div>

      {/* Navigation */}
      <nav className="sidebar-nav">
        <NavLink
          to="/"
          end
          className={({ isActive }) => `sidebar-item ${isActive ? 'active' : ''}`}
        >
          <LayoutDashboard size={16} />
          <span>Home</span>
        </NavLink>

        {starredBoards.length > 0 && (
          <>
            <p className="sidebar-section-title">Starred</p>
            {starredBoards.map((board) => (
              <NavLink
                key={board._id}
                to={`/board/${board._id}`}
                className={({ isActive }) => `sidebar-item ${isActive ? 'active' : ''}`}
              >
                <span
                  className="sidebar-board-color"
                  style={{ background: board.background }}
                />
                <span className="truncate">{board.title}</span>
                <Star size={12} style={{ marginLeft: 'auto', color: '#f59e0b', fill: '#f59e0b' }} />
              </NavLink>
            ))}
          </>
        )}

        <div
          className="sidebar-section-title"
          style={{ cursor: 'pointer', userSelect: 'none' }}
          onClick={() => setShowBoards(!showBoards)}
        >
          <span style={{ flex: 1 }}>My Boards</span>
          {showBoards ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
        </div>

        {showBoards &&
          recentBoards.map((board) => (
            <NavLink
              key={board._id}
              to={`/board/${board._id}`}
              className={({ isActive }) => `sidebar-item ${isActive ? 'active' : ''}`}
            >
              <span
                className="sidebar-board-color"
                style={{ background: board.background }}
              />
              <span className="truncate">{board.title}</span>
            </NavLink>
          ))}
      </nav>

      {/* Footer */}
      <div className="sidebar-footer">
        <div
          className="sidebar-item"
          onClick={() => navigate('/settings')}
          style={{ marginBottom: '0.25rem' }}
        >
          <Settings size={16} />
          <span>Settings</span>
        </div>

        <div
          className="sidebar-item"
          style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}
        >
          <Avatar name={user?.name || 'U'} color={user?.color} size="sm" />
          <div style={{ flex: 1, minWidth: 0 }}>
            <div className="truncate" style={{ fontSize: '0.8rem', fontWeight: 600 }}>
              {user?.name}
            </div>
            <div className="truncate" style={{ fontSize: '0.7rem', color: 'var(--color-text-muted)' }}>
              {user?.email}
            </div>
          </div>
          <button
            className="btn btn-ghost btn-icon"
            onClick={handleLogout}
            title="Logout"
            style={{ padding: '0.3rem', color: 'var(--color-text-muted)' }}
          >
            <LogOut size={14} />
          </button>
        </div>
      </div>
    </aside>
  );
};
