// src/components/admin/AdminSidebar.js
import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { 
  LayoutDashboard, 
  Users, 
  Car, 
  ClipboardList, 
  DollarSign, 
  BarChart3, 
  Settings,
  ChevronLeft,
  ChevronRight,
  Globe,
  LogOut,
  User
} from 'lucide-react';
import '../../Styles/adminstyles/AdminSidebar.css'

// Define TypeScript interfaces
interface User {
  name?: string;
  email?: string;
  role?: string;
}

interface AuthState {
  user: User | null;
  token: string | null;
}

interface RootState {
  auth: AuthState;
}

interface MenuItem {
  title: string;
  path: string;
  icon: React.ReactNode;
}

const AdminSidebar = () => {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const location = useLocation();
  
  const { user } = useSelector((state: RootState) => state.auth);

  const menuItems: MenuItem[] = [
    {
      title: 'Dashboard',
      path: '/admin/dashboard',
      icon: <LayoutDashboard size={20} />
    },
    {
      title: 'User Management',
      path: '/admin/users',
      icon: <Users size={20} />
    },
    {
      title: 'Vehicle Management',
      path: '/admin/vehicles',
      icon: <Car size={20} />
    },
    {
      title: 'Rental Management',
      path: '/admin/rentals',
      icon: <ClipboardList size={20} />
    },
    {
      title: 'Financial',
      path: '/admin/financial',
      icon: <DollarSign size={20} />
    },
    {
      title: 'Analytics',
      path: '/admin/analytics',
      icon: <BarChart3 size={20} />
    },
    {
      title: 'System',
      path: '/admin/system',
      icon: <Settings size={20} />
    }
  ];

  const isActive = (path: string): boolean => {
    return location.pathname === path;
  };

  return (
    <div className={`admin-sidebar ${isCollapsed ? 'collapsed' : ''}`}>
      {/* Sidebar Header */}
      <div className="sidebar-header">
        {!isCollapsed && (
          <div className="sidebar-logo">
            <h2>Admin Panel</h2>
            <span className="admin-badge">Administrator</span>
          </div>
        )}
        <button 
          className="collapse-btn"
          onClick={() => setIsCollapsed(!isCollapsed)}
        >
          {isCollapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
        </button>
      </div>

      {/* User Info */}
      {!isCollapsed && user && (
        <div className="sidebar-user-info">
          <div className="user-avatar">
            <User size={20} />
          </div>
          <div className="user-details">
            <p className="user-name">{user.name || 'Admin User'}</p>
            <p className="user-role">{user.role || 'Administrator'}</p>
          </div>
        </div>
      )}

      {/* Navigation Menu */}
      <nav className="sidebar-nav">
        {menuItems.map((item: MenuItem) => (
          <Link
            key={item.path}
            to={item.path}
            className={`nav-item ${isActive(item.path) ? 'active' : ''}`}
          >
            <span className="nav-icon">{item.icon}</span>
            {!isCollapsed && (
              <span className="nav-text">{item.title}</span>
            )}
          </Link>
        ))}
      </nav>

      {/* Sidebar Footer */}
      <div className="sidebar-footer">
        <Link to="/" className="back-to-site">
          <Globe size={18} />
          {!isCollapsed && <span>Back to Site</span>}
        </Link>
        <button className="logout-btn">
          <LogOut size={18} />
          {!isCollapsed && <span>Logout</span>}
        </button>
      </div>
    </div>
  );
};

export default AdminSidebar;