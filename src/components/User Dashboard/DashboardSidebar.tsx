// src/Components/UserDashboard/DashboardSidebar.tsx
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  TrendingUp, 
  Calendar, 
  User as UserIcon, 
  CreditCard, 
  Settings, 
  Home,
  ChevronLeft,
  ChevronRight,
  AlertCircle
} from 'lucide-react';
import { useSelector } from 'react-redux';
import type { RootState } from '../../Types/Types';

interface DashboardSidebarProps {
  activeTab: string;
  onTabChange: (tab: 'overview' | 'bookings' | 'profile' | 'payments' | 'settings') => void;
  onHomeClick?: () => void;
  isCollapsed: boolean;
  onToggleCollapse: () => void;
  pendingPayment?: boolean;
}

const DashboardSidebar: React.FC<DashboardSidebarProps> = ({ 
  activeTab, 
  onTabChange,
  onHomeClick,
  isCollapsed,
  onToggleCollapse,
  pendingPayment = false
}) => {
  const user = useSelector((state: RootState) => state.auth.user);
  const navigate = useNavigate();

  const handleHomeClick = () => {
    if (onHomeClick) {
      onHomeClick();
    } else {
      navigate('/');
    }
  };

  const navItems = [
    { id: 'home', label: 'Go to Home', icon: Home },
    { id: 'overview', label: 'Overview', icon: TrendingUp },
    { id: 'bookings', label: 'My Bookings', icon: Calendar },
    { id: 'profile', label: 'Profile', icon: UserIcon },
    { id: 'payments', label: 'Payments', icon: CreditCard },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  return (
    <>
      {/* Sidebar Container */}
      <aside 
        className={`
          fixed lg:sticky top-16 left-0 z-40 
          h-[calc(100vh-64px)]
          bg-gradient-to-b from-blue-50 to-blue-100
          text-gray-800
          transition-all duration-300 ease-in-out
          shadow-lg border-r border-blue-200
          ${isCollapsed ? 'lg:w-20 -translate-x-full lg:translate-x-0' : 'w-72 lg:w-80'}
        `}
      >
        {/* Header */}
        <div className="p-6 border-b border-blue-200">
          <div className="flex items-center justify-between">
            <div className={`
              transition-all duration-300 overflow-hidden
              ${isCollapsed ? 'opacity-0 w-0' : 'opacity-100 w-auto'}
            `}>
              <h2 className="text-2xl font-bold bg-gradient-to-r from-green-600 to-green-800 bg-clip-text text-transparent">
                My Dashboard
              </h2>
              {user && (
                <p className="text-green-700 text-sm mt-1 truncate">
                  {user.first_name} {user.last_name}
                </p>
              )}
            </div>
            <button
              onClick={onToggleCollapse}
              className="p-2 hover:bg-blue-200 rounded-lg transition-colors flex-shrink-0 border border-blue-300"
              aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            >
              {isCollapsed ? (
                <ChevronRight className="w-5 h-5 text-green-700" />
              ) : (
                <ChevronLeft className="w-5 h-5 text-green-700" />
              )}
            </button>
          </div>
        </div>

        {/* Navigation */}
        <nav className="p-4 space-y-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            
            return (
              <button
                key={item.id}
                onClick={() => {
                  if (item.id === 'home') {
                    handleHomeClick();
                  } else {
                    onTabChange(item.id as any);
                  }
                }}
                className={`
                  w-full flex items-center gap-4
                  px-4 py-3 rounded-xl
                  transition-all duration-200 relative group
                  ${isActive 
                    ? 'bg-gradient-to-r from-green-500 to-green-600 text-white shadow-md' 
                    : item.id === 'home'
                    ? 'bg-blue-100 border-2 border-blue-300 hover:bg-blue-200 hover:border-green-500 text-green-800'
                    : 'hover:bg-blue-200 text-green-700 hover:text-green-800'
                  }
                  ${isCollapsed ? 'justify-center' : ''}
                `}
              >
                <Icon className={`
                  w-6 h-6 flex-shrink-0
                  ${isActive ? 'text-white' : item.id === 'home' ? 'text-green-700' : 'text-green-600'}
                `} />
                <span className={`
                  font-medium transition-all duration-300 text-lg
                  ${isCollapsed ? 'lg:opacity-0 lg:w-0 lg:overflow-hidden' : 'opacity-100'}
                  ${pendingPayment && item.id === 'overview' ? 'flex items-center gap-2' : ''}
                `}>
                  {item.label}
                  {pendingPayment && item.id === 'overview' && !isCollapsed && (
                    <AlertCircle className="w-4 h-4 text-yellow-500 animate-pulse" />
                  )}
                </span>
                
                {/* Pending payment badge */}
                {pendingPayment && item.id === 'overview' && !isCollapsed && (
                  <div className="ml-auto">
                    <span className="px-2 py-0.5 text-xs bg-yellow-100 text-yellow-800 rounded-full animate-pulse">
                      Pending
                    </span>
                  </div>
                )}
                
                {/* Tooltip for collapsed state */}
                {isCollapsed && (
                  <div className="absolute left-full ml-2 px-3 py-2 bg-gray-800 text-white text-sm rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-50 shadow-lg">
                    {item.label}
                    {pendingPayment && item.id === 'overview' && (
                      <span className="ml-1 text-yellow-400">•</span>
                    )}
                  </div>
                )}
              </button>
            );
          })}
        </nav>

        {/* User Info Section (Bottom) - Hidden when collapsed */}
        {!isCollapsed && user && (
          <div className="absolute bottom-0 left-0 right-0 p-6 border-t border-blue-200">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-gradient-to-r from-green-400 to-green-600 flex items-center justify-center flex-shrink-0">
                <span className="font-bold text-white text-sm">
                  {user.first_name?.[0]?.toUpperCase() || 'U'}
                </span>
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-green-800 text-sm truncate">
                  {user.first_name} {user.last_name}
                </p>
                <p className="text-xs text-green-600 truncate">{user.email}</p>
              </div>
            </div>
          </div>
        )}
        
        {/* Collapsed User Info */}
        {isCollapsed && user && (
          <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-blue-200 flex justify-center">
            <div className="w-8 h-8 rounded-full bg-gradient-to-r from-green-400 to-green-600 flex items-center justify-center">
              <span className="font-bold text-white text-xs">
                {user.first_name?.[0]?.toUpperCase() || 'U'}
              </span>
            </div>
          </div>
        )}
      </aside>

      {/* Mobile Overlay */}
      {!isCollapsed && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 z-30 lg:hidden"
          onClick={onToggleCollapse}
        />
      )}
    </>
  );
};

export default DashboardSidebar;