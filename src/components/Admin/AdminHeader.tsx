// src/components/admin/AdminHeader.tsx
import React, { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate, useLocation } from 'react-router-dom';
import { 
  Search, 
  Bell, 
  Moon, 
  Sun, 
  User, 
  Settings, 
  Shield,
  BarChart3,
  Globe,
  HelpCircle,
  LogOut,
  ChevronDown,
  Home,
  LayoutDashboard,
  Car,
  Users,
  FileText,
  CreditCard,
  Server
} from 'lucide-react';

// Import the correct logout action from your AuthSlice
import { clearCredentials } from '../../Features/slices/AuthSlice';

interface RootState {
  auth: {
    user: {
      first_name?: string;
      last_name?: string;
      email?: string;
      role?: string;
    } | null;
  };
}

const AdminHeader: React.FC = () => {
  const [showNotifications, setShowNotifications] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [notificationCount, setNotificationCount] = useState(0);
  
  const { user } = useSelector((state: RootState) => state.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  // Fetch real notification count (you can implement API call here)
  useEffect(() => {
    // TODO: Replace with actual API call to get notification count
    // Example: fetchNotificationCount().then(count => setNotificationCount(count));
    setNotificationCount(0); // Set to 0 since we don't have notifications yet
  }, []);

  const handleLogout = () => {
    dispatch(clearCredentials());
    navigate('/');
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      console.log('Searching for:', searchQuery);
      // Implement search functionality
      // navigate(`/admin/search?q=${encodeURIComponent(searchQuery)}`);
    }
  };

  const handleProfileClick = () => {
    setShowUserMenu(false);
    navigate('/admin/profile');
  };

  const handleSettingsClick = () => {
    setShowUserMenu(false);
    navigate('/admin/settings');
  };

  const handleSecurityClick = () => {
    setShowUserMenu(false);
    navigate('/admin/security');
  };

  const handleAnalyticsClick = () => {
    setShowUserMenu(false);
    navigate('/admin/analytics');
  };

  const handleViewSiteClick = () => {
    setShowUserMenu(false);
    navigate('/');
  };

  const handleHelpSupportClick = () => {
    setShowUserMenu(false);
    navigate('/admin/help');
  };

  const handleThemeToggle = () => {
    setIsDarkMode(!isDarkMode);
    // TODO: Implement theme toggle logic
    console.log('Theme toggled:', !isDarkMode ? 'Dark' : 'Light');
  };

  // Get user's full name
  const getUserFullName = () => {
    if (!user) return 'Admin User';
    const firstName = user.first_name || '';
    const lastName = user.last_name || '';
    return `${firstName} ${lastName}`.trim() || 'Admin User';
  };

  // Get user initials for avatar
  const getUserInitials = () => {
    if (!user) return 'A';
    const firstInitial = user.first_name?.charAt(0) || '';
    const lastInitial = user.last_name?.charAt(0) || '';
    return `${firstInitial}${lastInitial}`.toUpperCase() || 'A';
  };

  // Get current page name from URL
  const getCurrentPage = () => {
    const path = location.pathname;
    
    const pageConfig = [
      { path: '/admin/dashboard', name: 'Dashboard', icon: LayoutDashboard },
      { path: '/admin/users', name: 'User Management', icon: Users },
      { path: '/admin/vehicles', name: 'Vehicle Management', icon: Car },
      { path: '/admin/bookings', name: 'Booking Management', icon: FileText },
      { path: '/admin/rentals', name: 'Rental Management', icon: Car },
      { path: '/admin/payments', name: 'Payment Management', icon: CreditCard },
      { path: '/admin/financial', name: 'Financial Reports', icon: CreditCard },
      { path: '/admin/analytics', name: 'Analytics', icon: BarChart3 },
      { path: '/admin/system', name: 'System Settings', icon: Server },
      { path: '/admin/profile', name: 'Profile', icon: User },
      { path: '/admin/settings', name: 'Settings', icon: Settings },
      { path: '/admin/security', name: 'Security', icon: Shield },
      { path: '/admin/help', name: 'Help & Support', icon: HelpCircle },
    ];

    const currentPage = pageConfig.find(page => path.includes(page.path));
    return currentPage || { name: 'Dashboard', icon: LayoutDashboard };
  };

  const currentPage = getCurrentPage();
  const PageIcon = currentPage.icon;

  return (
    <header className="sticky top-0 z-50 w-full bg-white border-b border-gray-200 shadow-sm">
      <div className="px-6 py-4">
        <div className="flex items-center justify-between">
          {/* Left Section - Breadcrumb & Search */}
          <div className="flex items-center space-x-6 flex-1">
            {/* Breadcrumb */}
            <div className="flex items-center space-x-2">
              <button
                onClick={() => navigate('/admin/dashboard')}
                className="flex items-center space-x-2 text-gray-600 hover:text-blue-600 transition-colors"
              >
                <Home size={18} />
                <span className="text-sm font-medium">Admin</span>
              </button>
              <span className="text-gray-400">/</span>
              <div className="flex items-center space-x-2">
                <PageIcon size={18} className="text-blue-600" />
                <span className="text-sm font-semibold text-gray-900">
                  {currentPage.name}
                </span>
              </div>
            </div>

            {/* Search Bar */}
            <form onSubmit={handleSearch} className="flex-1 max-w-xl">
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Search size={18} className="text-gray-400" />
                </div>
                <input
                  type="text"
                  placeholder="Search users, vehicles, bookings..."
                  className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-xl bg-gray-50 focus:bg-white focus:border-blue-500 focus:ring-3 focus:ring-blue-100 outline-none transition-all"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
                <button
                  type="submit"
                  className="absolute inset-y-0 right-0 pr-3 flex items-center"
                >
                  <span className="text-sm text-gray-500">Enter ↵</span>
                </button>
              </div>
            </form>
          </div>

          {/* Right Section - Actions & User Menu */}
          <div className="flex items-center space-x-4">
            {/* Theme Toggle */}
            <button
              onClick={handleThemeToggle}
              className="p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
              title={isDarkMode ? 'Switch to light mode' : 'Switch to dark mode'}
            >
              {isDarkMode ? (
                <Sun size={20} />
              ) : (
                <Moon size={20} />
              )}
            </button>

            {/* Notifications */}
            <div className="relative">
              <button
                onClick={() => setShowNotifications(!showNotifications)}
                className="relative p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <Bell size={20} />
                {notificationCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-xs font-bold rounded-full flex items-center justify-center">
                    {notificationCount}
                  </span>
                )}
              </button>

              {showNotifications && (
                <div className="absolute right-0 mt-2 w-80 bg-white rounded-xl shadow-xl border border-gray-200 overflow-hidden z-50">
                  <div className="p-4 border-b border-gray-200">
                    <div className="flex items-center justify-between">
                      <h3 className="font-semibold text-gray-900">Notifications</h3>
                      <span className="text-sm text-blue-600 font-medium">
                        {notificationCount} unread
                      </span>
                    </div>
                  </div>
                  <div className="p-4">
                    <div className="text-center py-8">
                      <Bell size={48} className="mx-auto text-gray-300 mb-3" />
                      <p className="text-gray-600 font-medium">No new notifications</p>
                      <p className="text-sm text-gray-500 mt-1">
                        You're all caught up!
                      </p>
                    </div>
                  </div>
                  <div className="p-4 border-t border-gray-200 bg-gray-50">
                    <button
                      onClick={() => {
                        setShowNotifications(false);
                        // navigate('/admin/notifications');
                      }}
                      className="w-full text-center text-blue-600 hover:text-blue-700 font-medium text-sm py-2"
                    >
                      View All Notifications
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* User Menu */}
            <div className="relative">
              <button
                onClick={() => setShowUserMenu(!showUserMenu)}
                className="flex items-center space-x-3 p-2 rounded-lg hover:bg-gray-100 transition-colors"
              >
                <div className="flex items-center justify-center w-9 h-9 rounded-full bg-gradient-to-br from-blue-500 to-blue-600 text-white font-semibold">
                  {getUserInitials()}
                </div>
                <div className="hidden md:block text-left">
                  <p className="text-sm font-semibold text-gray-900">
                    {getUserFullName()}
                  </p>
                  <p className="text-xs text-gray-500">
                    {user?.role ? user.role.charAt(0).toUpperCase() + user.role.slice(1) : 'Administrator'}
                  </p>
                </div>
                <ChevronDown size={16} className="text-gray-500" />
              </button>

              {showUserMenu && (
                <div className="absolute right-0 mt-2 w-64 bg-white rounded-xl shadow-xl border border-gray-200 overflow-hidden z-50">
                  {/* User Info */}
                  <div className="p-4 border-b border-gray-200">
                    <div className="flex items-center space-x-3">
                      <div className="flex items-center justify-center w-12 h-12 rounded-full bg-gradient-to-br from-blue-500 to-blue-600 text-white font-bold text-lg">
                        {getUserInitials()}
                      </div>
                      <div>
                        <p className="font-semibold text-gray-900">
                          {getUserFullName()}
                        </p>
                        <p className="text-sm text-gray-600 truncate max-w-[180px]">
                          {user?.email || 'admin@example.com'}
                        </p>
                        <span className="inline-block mt-1 px-2 py-0.5 bg-blue-100 text-blue-700 text-xs font-medium rounded-full">
                          {user?.role ? user.role.toUpperCase() : 'ADMIN'}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Menu Items */}
                  <div className="py-2">
                    <button
                      onClick={handleProfileClick}
                      className="w-full flex items-center space-x-3 px-4 py-3 text-gray-700 hover:bg-gray-50 transition-colors text-left"
                    >
                      <User size={18} className="text-gray-500" />
                      <span>My Profile</span>
                    </button>
                    
                    <button
                      onClick={handleSettingsClick}
                      className="w-full flex items-center space-x-3 px-4 py-3 text-gray-700 hover:bg-gray-50 transition-colors text-left"
                    >
                      <Settings size={18} className="text-gray-500" />
                      <span>Settings</span>
                    </button>
                    
                    <button
                      onClick={handleSecurityClick}
                      className="w-full flex items-center space-x-3 px-4 py-3 text-gray-700 hover:bg-gray-50 transition-colors text-left"
                    >
                      <Shield size={18} className="text-gray-500" />
                      <span>Security</span>
                    </button>
                    
                    <button
                      onClick={handleAnalyticsClick}
                      className="w-full flex items-center space-x-3 px-4 py-3 text-gray-700 hover:bg-gray-50 transition-colors text-left"
                    >
                      <BarChart3 size={18} className="text-gray-500" />
                      <span>Analytics</span>
                    </button>
                  </div>

                  {/* Divider */}
                  <div className="border-t border-gray-200"></div>

                  {/* Additional Menu Items */}
                  <div className="py-2">
                    <button
                      onClick={handleViewSiteClick}
                      className="w-full flex items-center space-x-3 px-4 py-3 text-gray-700 hover:bg-gray-50 transition-colors text-left"
                    >
                      <Globe size={18} className="text-gray-500" />
                      <span>View Site</span>
                    </button>
                    
                    <button
                      onClick={handleHelpSupportClick}
                      className="w-full flex items-center space-x-3 px-4 py-3 text-gray-700 hover:bg-gray-50 transition-colors text-left"
                    >
                      <HelpCircle size={18} className="text-gray-500" />
                      <span>Help & Support</span>
                    </button>
                  </div>

                  {/* Logout */}
                  <div className="border-t border-gray-200 p-2">
                    <button
                      onClick={handleLogout}
                      className="w-full flex items-center justify-center space-x-2 px-4 py-3 bg-red-50 text-red-700 hover:bg-red-100 rounded-lg transition-colors font-medium"
                    >
                      <LogOut size={18} />
                      <span>Logout</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};

export default AdminHeader;