import React, { useState, useRef, useEffect } from 'react';
import { Bell, User, LogOut, CheckCheck, Menu, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useNotifications } from '../context/NotificationContext';
import { Link, useNavigate } from 'react-router-dom';
import { BrandLogo } from './BrandLogo';

interface NavbarProps {
  onToggleSidebar?: () => void;
  isSidebarOpen?: boolean;
}

export const Navbar: React.FC<NavbarProps> = ({ onToggleSidebar, isSidebarOpen }) => {
  const { user, logout } = useAuth();
  const { notifications, unreadCount, markAsRead, markAllAsRead } = useNotifications();
  const [showNotifications, setShowNotifications] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const notifRef = useRef<HTMLDivElement>(null);
  const userRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setShowNotifications(false);
      }
      if (userRef.current && !userRef.current.contains(e.target as Node)) {
        setShowUserMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="sticky top-0 z-30 flex items-center justify-between h-14 px-4 md:px-6 bg-white border-b border-zinc-200/90 shadow-2xs">
      <div className="flex items-center gap-3">
        <button
          onClick={onToggleSidebar}
          className="p-1.5 text-zinc-600 rounded-md lg:hidden hover:bg-zinc-100 cursor-pointer"
          aria-label="Toggle navigation"
        >
          {isSidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>

        <Link to="/" className="flex items-center gap-2 lg:hidden cursor-pointer">
          <BrandLogo size="sm" />
        </Link>
      </div>

      <div className="flex items-center gap-2.5">
        {/* Notification Bell Dropdown */}
        <div className="relative" ref={notifRef}>
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            className="relative p-2 text-zinc-600 hover:text-zinc-900 rounded-md hover:bg-zinc-100 transition-colors cursor-pointer"
            aria-label="Notifications"
          >
            <Bell className="w-4 h-4" />
            {unreadCount > 0 && (
              <span className="absolute top-1.5 right-1.5 flex items-center justify-center min-w-3.5 h-3.5 px-1 text-[9px] font-bold text-white bg-[#3B82F6] rounded-full ring-1 ring-white">
                {unreadCount > 9 ? '9+' : unreadCount}
              </span>
            )}
          </button>

          {showNotifications && (
            <div className="absolute right-0 mt-1.5 w-80 md:w-88 bg-white rounded-xl shadow-lg border border-zinc-200 overflow-hidden z-50 animate-in fade-in duration-100">
              <div className="flex items-center justify-between px-4 py-2.5 bg-zinc-50/70 border-b border-zinc-100">
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-xs text-zinc-900">Notifications</span>
                  {unreadCount > 0 && (
                    <span className="text-[10px] bg-zinc-200 text-zinc-800 px-1.5 py-0.2 rounded-sm font-medium">
                      {unreadCount} new
                    </span>
                  )}
                </div>
                {unreadCount > 0 && (
                  <button
                    onClick={() => markAllAsRead()}
                    className="inline-flex items-center gap-1 text-[11px] text-zinc-600 hover:text-zinc-900 font-medium cursor-pointer"
                  >
                    <CheckCheck className="w-3 h-3" />
                    Mark all read
                  </button>
                )}
              </div>

              <div className="max-h-80 overflow-y-auto divide-y divide-zinc-100 text-xs">
                {notifications.length === 0 ? (
                  <div className="p-6 text-center text-zinc-500">
                    No new notifications.
                  </div>
                ) : (
                  notifications.map((n) => (
                    <div
                      key={n.id}
                      onClick={() => {
                        if (!n.isRead) markAsRead(n.id);
                        if (n.linkPath) {
                          setShowNotifications(false);
                          navigate(n.linkPath);
                        }
                      }}
                      className={`p-3 hover:bg-zinc-50 transition-colors cursor-pointer ${
                        !n.isRead ? 'bg-zinc-50/80 font-medium' : ''
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <p className={`text-xs ${!n.isRead ? 'text-zinc-900 font-semibold' : 'text-zinc-700'}`}>
                          {n.title}
                        </p>
                        <span className="text-[10px] text-zinc-400 whitespace-nowrap">
                          {new Date(n.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                      <p className="text-[11px] text-zinc-600 mt-0.5 line-clamp-2">{n.message}</p>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* User Menu Dropdown */}
        <div className="relative" ref={userRef}>
          <button
            onClick={() => setShowUserMenu(!showUserMenu)}
            className="flex items-center gap-2 px-2.5 py-1 text-zinc-700 hover:text-zinc-900 rounded-md hover:bg-zinc-100 transition-colors cursor-pointer border border-transparent hover:border-zinc-200"
          >
            <div className="w-6 h-6 rounded-md bg-[#3B82F6] text-white font-semibold flex items-center justify-center text-[10px]">
              {user?.fullName ? user.fullName.charAt(0).toUpperCase() : 'U'}
            </div>
            <div className="hidden md:block text-left">
              <p className="text-xs font-semibold text-zinc-900 leading-none">{user?.fullName || 'User'}</p>
            </div>
          </button>

          {showUserMenu && (
            <div className="absolute right-0 mt-1.5 w-48 bg-white rounded-xl shadow-lg border border-zinc-200 overflow-hidden z-50 animate-in fade-in duration-100 py-1">
              <div className="px-3.5 py-2 border-b border-zinc-100">
                <p className="text-xs font-semibold text-zinc-900">{user?.fullName}</p>
                <p className="text-[11px] text-zinc-500 truncate">{user?.email}</p>
              </div>
              <Link
                to="/profile"
                onClick={() => setShowUserMenu(false)}
                className="flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-zinc-700 hover:bg-zinc-50 hover:text-zinc-900 transition-colors"
              >
                <User className="w-3.5 h-3.5 text-zinc-500" />
                Profile & Skills
              </Link>
              <button
                onClick={handleLogout}
                className="w-full flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer text-left"
              >
                <LogOut className="w-3.5 h-3.5" />
                Sign Out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
