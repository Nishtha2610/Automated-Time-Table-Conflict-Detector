import React, { useState, useEffect } from 'react';
import { useLocation, Link } from 'react-router-dom';
import {
  FaShieldAlt,
  FaExclamationTriangle,
  FaPlusCircle,
  FaExpand,
  FaCompress,
  FaBars,
  FaSignOutAlt,
  FaSyncAlt,
  FaSun,
  FaMoon
} from 'react-icons/fa';
import { useTimetable } from '../context/TimetableContext';

export default function Header() {
  const location = useLocation();
  const [isFullscreen, setIsFullscreen] = useState(false);
  const {
    auditAllConflicts,
    user,
    syncStatus,
    signOutUser,
    theme,
    toggleTheme,
    isSidebarOpen,
    setIsSidebarOpen
  } = useTimetable();
  const conflicts = auditAllConflicts();

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
  }, []);

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(err => {
        console.warn('Error enabling fullscreen mode:', err);
      });
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen();
      }
    }
  };

  const getPageMeta = () => {
    switch (location.pathname) {
      case '/':
        return {
          title: 'Executive Overview',
          subtitle: 'Live timetable schedule matrix and real-time conflict telemetry'
        };
      case '/matrix':
        return {
          title: 'Weekly Timetable Matrix',
          subtitle: 'Interactive 5-day academic master schedule grid'
        };
      case '/builder':
        return {
          title: 'Schedule Builder Engine',
          subtitle: 'Create lectures with real-time interval conflict & leave interception'
        };
      case '/conflicts':
        return {
          title: 'Conflict Reports & Audit',
          subtitle: 'Detailed diagnostics on teacher, classroom, and cohort overlaps'
        };
      case '/resources':
        return {
          title: 'Resource Management',
          subtitle: 'Faculty directory, classroom venues, curriculum courses, and cohorts'
        };
      case '/leaves':
        return {
          title: 'Faculty Leave & Substitute Handler',
          subtitle: 'Manage leave dates, substitute assignments, and schedule availability'
        };
      default:
        return {
          title: 'Schedule Manager System',
          subtitle: 'Automated Timetable Conflict Detector'
        };
    }
  };

  const { title, subtitle } = getPageMeta();

  return (
    <header className="topbar-header">
      <div className="topbar-left" style={{ display: 'flex', alignItems: 'center', gap: '12px', minWidth: 0 }}>
        <button
          type="button"
          className="mobile-menu-btn"
          onClick={() => setIsSidebarOpen(!isSidebarOpen)}
          aria-label="Toggle Navigation Menu"
        >
          <FaBars />
        </button>
        <div style={{ minWidth: 0 }}>
          <h1 className="topbar-title">{title}</h1>
          <p className="topbar-subtitle">{subtitle}</p>
        </div>
      </div>

      <div className="topbar-right">
        {/* Conflict Alert Pill */}
        <Link to="/conflicts" className={`conflict-badge-pill ${conflicts.length > 0 ? 'alert' : 'clean'}`}>
          {conflicts.length > 0 ? (
            <>
              <FaExclamationTriangle />
              <span>{conflicts.length} Conflict{conflicts.length > 1 ? 's' : ''}</span>
            </>
          ) : (
            <>
              <FaShieldAlt />
              <span>0 Conflicts</span>
            </>
          )}
        </Link>

        {/* Quick Add Schedule CTA Button */}
        <Link to="/builder" className="btn btn-primary btn-sm">
          <FaPlusCircle />
          <span>New Schedule</span>
        </Link>

        {/* Signed-in User & Sync Badge */}
        {user && (
          <div className="user-profile-pill" title={`Signed in as ${user.email} (${syncStatus === 'synced' ? 'Cloud/DB Synced' : 'Local Sync'})`}>
            <span className={`sync-dot ${syncStatus === 'synced' ? 'online' : 'local'}`} />
            <FaSyncAlt className={syncStatus === 'syncing' ? 'spin-icon' : ''} style={{ fontSize: '0.72rem', opacity: 0.85 }} />
            <span className="user-pill-name">{user.name}</span>
          </div>
        )}

        {/* Sign Out Button */}
        {user && (
          <button
            type="button"
            className="btn-signout"
            onClick={signOutUser}
            title="Sign Out"
            aria-label="Sign Out"
          >
            <FaSignOutAlt />
            <span className="signout-label">Sign Out</span>
          </button>
        )}

        {/* Theme Switcher Button (Light / Dark) */}
        <button
          type="button"
          className="btn-theme-toggle"
          onClick={toggleTheme}
          title={theme === 'dark' ? 'Switch to Light Theme' : 'Switch to Dark Theme'}
          aria-label={theme === 'dark' ? 'Switch to Light Theme' : 'Switch to Dark Theme'}
        >
          {theme === 'dark' ? <FaSun /> : <FaMoon />}
          <span className="theme-toggle-label">{theme === 'dark' ? 'Light' : 'Dark'}</span>
        </button>

        {/* Fullscreen Mode Toggle Button */}
        <button
          className="btn-topbar-fullscreen"
          onClick={toggleFullscreen}
          title={isFullscreen ? 'Exit Full Screen' : 'Toggle Full Screen Mode (F11)'}
          aria-label={isFullscreen ? 'Exit Full Screen' : 'Full Screen Mode'}
        >
          {isFullscreen ? <FaCompress /> : <FaExpand />}
        </button>
      </div>
    </header>
  );
}
