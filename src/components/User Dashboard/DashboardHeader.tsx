import React, { useState, useEffect, useRef } from 'react';
import { Bell, LogOut, Settings, ChevronDown, User, Mail, HelpCircle, MessageCircle, Calendar, CreditCard, Car, CheckCircle, AlertCircle, X, Star, Package, Truck, Shield } from 'lucide-react';
import { useSelector } from 'react-redux';
import type { RootState } from '../../Types/Types';

interface DashboardHeaderProps {
  onLogout: () => void;
  onSettingsClick?: () => void;
  onProfileClick?: () => void;
  onHelpClick?: () => void;
  onNotificationsClick?: () => void;
}

interface Notification {
  id: string;
  type: 'booking_confirmed' | 'payment_success' | 'booking_status_update' | 'vehicle_ready' | 'admin_announcement' | 'system_maintenance' | 'admin_email' | 'security_alert';
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
  bookingId?: string;
  amount?: number;
  vehicleDetails?: string;
  priority: 'critical' | 'high' | 'normal' | 'low';
  metadata?: any;
}

// Setup fetch interceptor to catch backend responses
const setupResponseInterceptor = () => {
  if ((window as any).fetchInterceptSetup) return;
  
  const originalFetch = window.fetch;
  
  window.fetch = async function(...args) {
    const response = await originalFetch.apply(this, args);
    
    // Clone response to read it without consuming
    const clonedResponse = response.clone();
    
    try {
      const data = await clonedResponse.json();
      const url = args[0] as string;
      const options = args[1] as RequestInit || {};
      const method = options.method || 'GET';
      
      // Check if this is a successful response that should trigger a notification
      if (response.ok) {
        handleBackendSuccess(url, data, method);
      }
    } catch (error) {
      // Not JSON response or error parsing, ignore
    }
    
    return response;
  };
  
  (window as any).fetchInterceptSetup = true;
};

// Handle backend success responses
const handleBackendSuccess = (url: string, data: any, method: string) => {
  // Get current user from localStorage
  const userData = JSON.parse(localStorage.getItem('user') || '{}');
  const userId = userData.user_id;
  const userEmail = userData.email;
  
  // Don't process if no user ID
  if (!userId) return;

  let notification: Partial<Notification> | null = null;

  // Determine notification based on endpoint and method
  if (url.includes('/api/bookings') && method === 'POST') {
    // New booking created
    const bookingData = data.data || data;
    notification = {
      type: 'booking_confirmed',
      title: '📋 Booking Created',
      message: `Your booking #${bookingData.booking_id || data.bookingId || 'New'} has been created successfully.`,
      bookingId: bookingData.booking_id || data.bookingId,
      priority: 'high',
      metadata: bookingData
    };
  } 
  else if (url.includes('/api/payments') && method === 'POST') {
    // Payment related
    if (data.success && data.data?.status === 'pending') {
      notification = {
        type: 'payment_success',
        title: '💳 Payment Requested',
        message: data.data?.display_text || 'Payment request sent to your phone',
        bookingId: data.data?.metadata?.booking_id || data.booking_id,
        amount: data.data?.amount_kes || data.amount,
        priority: 'high',
        metadata: data.data
      };
    }
  }
  else if (url.includes('/api/payments/verify') && method === 'POST') {
    // Payment verified
    if (data.success && data.data?.status === 'completed') {
      notification = {
        type: 'payment_success',
        title: '✅ Payment Successful!',
        message: `Payment of KES ${data.data?.amount_kes?.toLocaleString() || data.amount} completed successfully`,
        bookingId: data.data?.metadata?.booking_id || data.bookingId,
        amount: data.data?.amount_kes || data.amount,
        priority: 'critical',
        metadata: data.data
      };
    }
  }
  else if (url.includes('/api/bookings/') && url.includes('/status') && method === 'PATCH') {
    // Booking status updated
    const bookingData = data.data || data;
    const status = bookingData.booking_status || data.status;
    
    if (status === 'confirmed') {
      notification = {
        type: 'booking_confirmed',
        title: '🎉 Booking Confirmed!',
        message: 'Admin has confirmed your booking. Your vehicle is ready for pickup.',
        bookingId: bookingData.booking_id || data.bookingId,
        priority: 'high',
        metadata: bookingData
      };
    } else if (status === 'cancelled') {
      notification = {
        type: 'booking_status_update',
        title: '❌ Booking Cancelled',
        message: 'Admin has cancelled your booking',
        bookingId: bookingData.booking_id || data.bookingId,
        priority: 'high',
        metadata: bookingData
      };
    }
  }
  else if ((url.includes('/api/bookings/') && method === 'PUT') || 
           (url.includes('/api/bookings/update') && method === 'POST')) {
    // Direct booking update (admin might use this)
    const bookingData = data.data || data;
    if (bookingData.booking_status === 'confirmed') {
      notification = {
        type: 'booking_confirmed',
        title: '🎉 Booking Confirmed!',
        message: 'Admin has confirmed your booking',
        bookingId: bookingData.booking_id,
        priority: 'high',
        metadata: bookingData
      };
    }
  }

  // Dispatch notification if applicable
  if (notification) {
    window.dispatchEvent(new CustomEvent('backendNotification', {
      detail: {
        userId,
        userEmail,
        notification: {
          id: `notification_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
          timestamp: new Date().toISOString(),
          read: false,
          ...notification
        }
      }
    }));
  }
};

// Listen for global events from admin panel
const setupGlobalListeners = () => {
  // Listen for localStorage changes (cross-tab communication from admin panel)
  const handleStorageChange = (event: StorageEvent) => {
    if (event.key?.startsWith('admin_notification_')) {
      try {
        const update = JSON.parse(event.newValue || '{}');
        const userData = JSON.parse(localStorage.getItem('user') || '{}');
        
        // Check if update is for current user
        if (update.userId === userData.user_id || update.userEmail === userData.email) {
          window.dispatchEvent(new CustomEvent('adminNotification', {
            detail: {
              userId: userData.user_id,
              userEmail: userData.email,
              notification: {
                id: `admin_${Date.now()}`,
                type: update.type || 'admin_announcement',
                title: update.title || 'Admin Update',
                message: update.message,
                timestamp: new Date().toISOString(),
                read: false,
                bookingId: update.bookingId,
                priority: update.priority || 'high',
                metadata: update
              }
            }
          }));
        }
      } catch (error) {
        console.error('Error parsing admin notification:', error);
      }
    }
    
    // Listen for admin email notifications
    if (event.key?.startsWith('admin_email_')) {
      try {
        const emailData = JSON.parse(event.newValue || '{}');
        const userData = JSON.parse(localStorage.getItem('user') || '{}');
        
        // Check if email is for current user
        if (emailData.to === userData.email) {
          window.dispatchEvent(new CustomEvent('adminEmail', {
            detail: {
              userId: userData.user_id,
              userEmail: userData.email,
              notification: {
                id: `email_${Date.now()}`,
                type: 'admin_email',
                title: '📧 Email from Admin',
                message: emailData.subject || 'You have received an email from the admin',
                timestamp: new Date().toISOString(),
                read: false,
                priority: 'normal',
                metadata: emailData
              }
            }
          }));
        }
      } catch (error) {
        console.error('Error parsing admin email:', error);
      }
    }
  };

  window.addEventListener('storage', handleStorageChange);

  // Listen for custom events from other parts of the app
  window.addEventListener('adminUpdate', (event: any) => {
    const { bookingId, status, userId: eventUserId, userEmail: eventUserEmail } = event.detail;
    const userData = JSON.parse(localStorage.getItem('user') || '{}');
    
    // Check if event is for current user
    if (eventUserId === userData.user_id || eventUserEmail === userData.email) {
      let title = '📋 Booking Updated';
      let message = `Your booking #${bookingId} has been updated by admin`;
      let priority: 'critical' | 'high' | 'normal' | 'low' = 'high';
      
      if (status === 'confirmed') {
        title = '🎉 Booking Confirmed!';
        message = 'Admin has confirmed your booking';
      } else if (status === 'cancelled') {
        title = '❌ Booking Cancelled';
        message = 'Admin has cancelled your booking';
      }
      
      window.dispatchEvent(new CustomEvent('adminNotification', {
        detail: {
          userId: userData.user_id,
          userEmail: userData.email,
          notification: {
            id: `admin_update_${Date.now()}`,
            type: 'booking_status_update',
            title,
            message,
            timestamp: new Date().toISOString(),
            read: false,
            bookingId,
            priority,
            metadata: { bookingId, status }
          }
        }
      }));
    }
  });

  return () => {
    window.removeEventListener('storage', handleStorageChange);
  };
};

const DashboardHeader: React.FC<DashboardHeaderProps> = ({ 
  onLogout, 
  onSettingsClick,
  onProfileClick,
  onHelpClick,
  onNotificationsClick
}) => {
  const user = useSelector((state: RootState) => state.auth.user);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showHelpMenu, setShowHelpMenu] = useState(false);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const isInterceptorSetup = useRef(false);
  const pollInterval = useRef<number | null>(null);

  // Initialize
  useEffect(() => {
    if (user?.user_id && !isInterceptorSetup.current) {
      // Setup fetch interceptor
      setupResponseInterceptor();
      
      // Setup global listeners
      setupGlobalListeners();
      
      isInterceptorSetup.current = true;
      
      // Load saved notifications
      loadNotifications();
      
      // Start polling for updates
      startPollingForUpdates();
    }

    return () => {
      if (pollInterval.current !== null) {
        clearInterval(pollInterval.current);
      }
    };
  }, [user?.user_id]);

  // Poll for updates every 30 seconds
  const startPollingForUpdates = () => {
    if (pollInterval.current !== null) {
      clearInterval(pollInterval.current);
    }
    
    pollInterval.current = window.setInterval(async () => {
      await checkForUpdates();
    }, 30000);
  };

  // FIXED: Check for updates - using correct API endpoint
  const checkForUpdates = async () => {
    if (!user?.user_id) return;

    try {
      const token = localStorage.getItem('authToken') || sessionStorage.getItem('authToken');
      
      // CORRECTED: Using existing endpoint /api/bookings/user/:user_id
      // Removed "/recent" from the URL
      const response = await fetch(`http://localhost:3000/api/bookings/user/${user.user_id}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (!response.ok) {
        // Don't log 404 errors as they're expected if user has no bookings
        if (response.status !== 404) {
          console.warn('Failed to fetch user bookings:', response.status);
        }
        return;
      }

      const data = await response.json();
      
      // Handle different response formats
      let bookingsArray = [];
      
      if (Array.isArray(data)) {
        // If response is directly an array
        bookingsArray = data;
      } else if (data && typeof data === 'object') {
        // If response is an object with bookings property
        if (Array.isArray(data.bookings)) {
          bookingsArray = data.bookings;
        } else if (Array.isArray(data.data)) {
          bookingsArray = data.data;
        }
      }
      
      // Process bookings if we have any
      if (bookingsArray.length > 0) {
        bookingsArray.forEach((booking: any) => {
          if (booking.updated_at || booking.updatedAt) {
            const updateTime = new Date(booking.updated_at || booking.updatedAt).getTime();
            const tenMinutesAgo = Date.now() - (10 * 60 * 1000);
            
            // Only notify about updates from the last 10 minutes
            if (updateTime > tenMinutesAgo) {
              const bookingId = booking.booking_id || booking.id;
              const existingNotification = notifications.find(
                n => n.bookingId === bookingId?.toString() && 
                n.metadata?.updatedAt === (booking.updated_at || booking.updatedAt)
              );
              
              // Create notification for recently confirmed bookings
              if (!existingNotification && (booking.booking_status === 'confirmed' || booking.status === 'confirmed')) {
                addNotification({
                  id: `booking_${bookingId}_${booking.updated_at || booking.updatedAt}`,
                  type: 'booking_confirmed',
                  title: '🎉 Booking Confirmed!',
                  message: 'Your booking has been confirmed',
                  timestamp: booking.updated_at || booking.updatedAt,
                  read: false,
                  bookingId: bookingId?.toString(),
                  priority: 'high',
                  metadata: booking
                });
              }
            }
          }
        });
      }
      
    } catch (error) {
      console.error('Error checking for updates:', error);
    }
  };

  // Load notifications from localStorage
  const loadNotifications = () => {
    if (!user?.user_id) return;
    
    const saved = localStorage.getItem(`notifications_${user.user_id}`);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          setNotifications(parsed);
          setUnreadCount(parsed.filter(n => !n.read).length);
        }
      } catch (error) {
        console.error('Error loading notifications:', error);
      }
    }
  };

  // Save notifications to localStorage
  const saveNotifications = (notifs: Notification[]) => {
    if (!user?.user_id) return;
    localStorage.setItem(`notifications_${user.user_id}`, JSON.stringify(notifs));
  };

  // Listen for notifications from different sources
  useEffect(() => {
    const handleBackendNotification = (event: CustomEvent) => {
      const { userId, userEmail, notification } = event.detail;
      
      // Check if notification is for current user
      const isForCurrentUser = 
        user?.user_id?.toString() === userId?.toString() ||
        user?.email === userEmail;
      
      if (isForCurrentUser) {
        addNotification(notification);
      }
    };

    const handleAdminNotification = (event: CustomEvent) => {
      const { userId, userEmail, notification } = event.detail;
      
      const isForCurrentUser = 
        user?.user_id?.toString() === userId?.toString() ||
        user?.email === userEmail;
      
      if (isForCurrentUser) {
        addNotification(notification);
      }
    };

    const handleAdminEmail = (event: CustomEvent) => {
      const { userId, userEmail, notification } = event.detail;
      
      const isForCurrentUser = 
        user?.user_id?.toString() === userId?.toString() ||
        user?.email === userEmail;
      
      if (isForCurrentUser) {
        addNotification(notification);
      }
    };

    window.addEventListener('backendNotification', handleBackendNotification as EventListener);
    window.addEventListener('adminNotification', handleAdminNotification as EventListener);
    window.addEventListener('adminEmail', handleAdminEmail as EventListener);

    return () => {
      window.removeEventListener('backendNotification', handleBackendNotification as EventListener);
      window.removeEventListener('adminNotification', handleAdminNotification as EventListener);
      window.removeEventListener('adminEmail', handleAdminEmail as EventListener);
    };
  }, [user?.user_id, user?.email]);

  // Add a new notification
  const addNotification = (notificationData: Notification) => {
    const newNotification: Notification = {
      ...notificationData,
      id: notificationData.id || `notification_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      timestamp: notificationData.timestamp || new Date().toISOString(),
      read: false
    };

    setNotifications(prev => {
      // Check if similar notification already exists
      const isDuplicate = prev.some(n => 
        n.bookingId === newNotification.bookingId && 
        n.type === newNotification.type &&
        Math.abs(new Date(n.timestamp).getTime() - new Date(newNotification.timestamp).getTime()) < 60000
      );
      
      if (isDuplicate) {
        return prev;
      }
      
      const updated = [newNotification, ...prev.slice(0, 49)];
      saveNotifications(updated);
      return updated;
    });
    
    setUnreadCount(prev => prev + 1);
  };

  const getInitials = () => {
    if (!user?.first_name && !user?.last_name) return 'U';
    return `${user?.first_name?.charAt(0) || ''}${user?.last_name?.charAt(0) || ''}`.toUpperCase();
  };

  const getUserName = () => {
    if (!user?.first_name && !user?.last_name) return 'User';
    return `${user?.first_name || ''} ${user?.last_name || ''}`.trim();
  };

  const handleUserMenuToggle = () => {
    setShowUserMenu(!showUserMenu);
    setShowNotifications(false);
    setShowHelpMenu(false);
  };

  const handleNotificationsToggle = () => {
    setShowNotifications(!showNotifications);
    setShowUserMenu(false);
    setShowHelpMenu(false);
    
    if (!showNotifications) {
      markAllAsRead();
    }
  };

  const handleHelpToggle = () => {
    setShowHelpMenu(!showHelpMenu);
    setShowUserMenu(false);
    setShowNotifications(false);
  };

  const handleHelpClick = () => {
    onHelpClick?.();
    setShowHelpMenu(false);
  };

  const handleNotificationsClick = () => {
    onNotificationsClick?.();
    setShowNotifications(false);
  };

  const handleProfileClick = () => {
    onProfileClick?.();
    setShowUserMenu(false);
  };

  const handleSettingsClick = () => {
    onSettingsClick?.();
    setShowUserMenu(false);
  };

  const handleLogoutClick = () => {
    onLogout();
    setShowUserMenu(false);
  };

  const markAsRead = (notificationId: string) => {
    setNotifications(prev => {
      const updated = prev.map(notification =>
        notification.id === notificationId ? { ...notification, read: true } : notification
      );
      saveNotifications(updated);
      return updated;
    });
    setUnreadCount(prev => Math.max(0, prev - 1));
  };

  const markAllAsRead = () => {
    setNotifications(prev => {
      const updated = prev.map(notification => ({ ...notification, read: true }));
      saveNotifications(updated);
      return updated;
    });
    setUnreadCount(0);
  };

  const clearNotification = (notificationId: string) => {
    setNotifications(prev => {
      const updated = prev.filter(notification => notification.id !== notificationId);
      saveNotifications(updated);
      return updated;
    });
    setUnreadCount(prev => Math.max(0, prev - 1));
  };

  const clearAllNotifications = () => {
    setNotifications([]);
    setUnreadCount(0);
    saveNotifications([]);
  };

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'booking_confirmed':
        return <Calendar size={16} className="text-blue-500" />;
      case 'payment_success':
        return <CreditCard size={16} className="text-green-500" />;
      case 'booking_status_update':
        return <Package size={16} className="text-purple-500" />;
      case 'vehicle_ready':
        return <Car size={16} className="text-orange-500" />;
      case 'admin_announcement':
        return <Star size={16} className="text-yellow-500" />;
      case 'system_maintenance':
        return <AlertCircle size={16} className="text-red-500" />;
      case 'admin_email':
        return <Mail size={16} className="text-indigo-500" />;
      case 'security_alert':
        return <Shield size={16} className="text-red-500" />;
      default:
        return <Bell size={16} className="text-gray-500" />;
    }
  };

  const getNotificationPriorityColor = (priority: string) => {
    switch (priority) {
      case 'critical':
        return 'bg-red-50 border-red-200';
      case 'high':
        return 'bg-orange-50 border-orange-100';
      case 'normal':
        return 'bg-blue-50 border-blue-100';
      default:
        return 'bg-gray-50 border-gray-100';
    }
  };

  const formatTimeAgo = (timestamp: string) => {
    const now = new Date();
    const time = new Date(timestamp);
    const diffInMinutes = Math.floor((now.getTime() - time.getTime()) / (1000 * 60));
    
    if (diffInMinutes < 1) return 'Just now';
    if (diffInMinutes < 60) return `${diffInMinutes}m ago`;
    if (diffInMinutes < 1440) return `${Math.floor(diffInMinutes / 60)}h ago`;
    return `${Math.floor(diffInMinutes / 1440)}d ago`;
  };

  // Filter notifications to show only unread and high priority
  const importantNotifications = notifications.filter(notification => 
    !notification.read || 
    notification.priority === 'critical' || 
    notification.priority === 'high'
  );

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-white border-b border-gray-200 shadow-sm h-16">
      <div className="h-full px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-full">
          {/* Left Section - Logo/Brand */}
          <div className="flex-1">
            <h1 className="text-xl font-bold text-gray-800">CarRental Pro</h1>
          </div>

          {/* Right Section - User Actions */}
          <div className="flex items-center gap-3 lg:gap-4">
            {/* Help & Support */}
            <div className="relative">
              <button 
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors relative"
                onClick={handleHelpToggle}
                aria-label="Help & Support"
              >
                <HelpCircle size={20} className="text-gray-600" />
              </button>

              {/* Help Dropdown */}
              {showHelpMenu && (
                <div className="absolute right-0 mt-2 w-80 bg-white rounded-xl shadow-xl border border-gray-200 z-50 overflow-hidden">
                  <div className="p-4 border-b border-gray-100 flex items-center gap-3 bg-gradient-to-r from-blue-50 to-gray-50">
                    <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                      <HelpCircle size={20} className="text-blue-600" />
                    </div>
                    <h3 className="font-bold text-gray-900">Help & Support</h3>
                  </div>
                  <div className="p-2">
                    <button 
                      className="w-full flex items-center gap-3 p-3 hover:bg-gray-50 rounded-lg transition-colors"
                      onClick={handleHelpClick}
                    >
                      <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                        <MessageCircle size={18} className="text-green-600" />
                      </div>
                      <div className="text-left">
                        <div className="font-medium text-gray-900">Contact Support</div>
                        <div className="text-sm text-gray-600">Get help with your account</div>
                      </div>
                    </button>
                    <a 
                      href="/help" 
                      className="w-full flex items-center gap-3 p-3 hover:bg-gray-50 rounded-lg transition-colors"
                    >
                      <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
                        <HelpCircle size={18} className="text-purple-600" />
                      </div>
                      <div className="text-left">
                        <div className="font-medium text-gray-900">Help Center</div>
                        <div className="text-sm text-gray-600">FAQs and guides</div>
                      </div>
                    </a>
                  </div>
                </div>
              )}
            </div>

            {/* Notifications */}
            <div className="relative">
              <button 
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors relative group"
                onClick={handleNotificationsToggle}
                aria-label={`${unreadCount} notifications`}
              >
                <Bell size={20} className="text-gray-600 group-hover:text-blue-600 transition-colors" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs font-bold min-w-[18px] h-[18px] rounded-full flex items-center justify-center px-1">
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </span>
                )}
              </button>

              {/* Notifications Dropdown */}
              {showNotifications && (
                <div className="absolute right-0 mt-2 w-96 bg-white rounded-xl shadow-xl border border-gray-200 z-50 overflow-hidden">
                  <div className="p-4 border-b border-gray-100 flex items-center justify-between bg-gradient-to-r from-blue-50 to-gray-50">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                        <Bell size={20} className="text-blue-600" />
                      </div>
                      <div>
                        <h3 className="font-bold text-gray-900">Updates</h3>
                        <p className="text-xs text-gray-600">{unreadCount} unread • {notifications.length} total</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      {importantNotifications.length > 0 && unreadCount > 0 && (
                        <button 
                          className="text-sm text-green-600 hover:text-green-800 font-medium"
                          onClick={markAllAsRead}
                        >
                          Mark all read
                        </button>
                      )}
                      {importantNotifications.length > 0 && (
                        <button 
                          className="text-sm text-red-600 hover:text-red-800 font-medium"
                          onClick={clearAllNotifications}
                        >
                          Clear all
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="max-h-[400px] overflow-y-auto">
                    {importantNotifications.length > 0 ? (
                      importantNotifications.slice(0, 8).map((notification) => (
                        <div 
                          key={notification.id} 
                          className={`p-4 border-b border-gray-100 last:border-b-0 hover:bg-gray-50 transition-colors cursor-pointer ${
                            notification.read ? 'bg-white' : 'bg-blue-50/30'
                          } ${getNotificationPriorityColor(notification.priority)}`}
                          onClick={() => markAsRead(notification.id)}
                        >
                          <div className="flex gap-3">
                            <div className="w-8 h-8 flex items-center justify-center flex-shrink-0">
                              {getNotificationIcon(notification.type)}
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-start justify-between mb-1">
                                <h4 className="font-semibold text-gray-900 text-sm">{notification.title}</h4>
                                <button 
                                  className="text-gray-400 hover:text-gray-600"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    clearNotification(notification.id);
                                  }}
                                  aria-label="Delete notification"
                                >
                                  <X size={14} />
                                </button>
                              </div>
                              <p className="text-gray-600 text-sm mt-1">{notification.message}</p>
                              {notification.amount && (
                                <div className="mt-2 inline-block px-2 py-1 bg-green-100 text-green-700 text-xs rounded-md">
                                  KES {notification.amount.toLocaleString()}
                                </div>
                              )}
                              {notification.bookingId && (
                                <div className="mt-1 text-xs text-gray-500">
                                  Booking #{notification.bookingId}
                                </div>
                              )}
                              <div className="flex items-center justify-between mt-2">
                                <span className="text-xs text-gray-500">
                                  {formatTimeAgo(notification.timestamp)}
                                </span>
                                {!notification.read && (
                                  <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                                )}
                              </div>
                            </div>
                          </div>
                        </div>
                      ))
                    ) : (
                      <div className="p-8 text-center">
                        <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                          <Bell size={24} className="text-gray-400" />
                        </div>
                        <p className="font-medium text-gray-900 mb-1">No updates</p>
                        <span className="text-sm text-gray-600">Your notifications will appear here</span>
                      </div>
                    )}
                  </div>

                  {notifications.length > 8 && (
                    <div className="p-4 border-t border-gray-100 bg-gray-50">
                      <button 
                        className="w-full py-2 text-center text-blue-600 hover:text-blue-800 font-medium"
                        onClick={handleNotificationsClick}
                      >
                        View All Notifications ({notifications.length})
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* User Profile Menu */}
            <div className="relative">
              <button 
                className="flex items-center gap-3 p-2 hover:bg-gray-100 rounded-lg transition-colors group"
                onClick={handleUserMenuToggle}
                aria-expanded={showUserMenu}
                aria-label="User menu"
              >
                <div className="relative">
                  <div className="w-8 h-8 rounded-full bg-gradient-to-r from-blue-500 to-purple-500 flex items-center justify-center text-white font-semibold text-sm">
                    {getInitials()}
                  </div>
                  <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-green-500 border-2 border-white rounded-full"></div>
                </div>
                <div className="hidden lg:block text-left">
                  <div className="font-semibold text-gray-900 text-sm">{getUserName()}</div>
                  <div className="text-xs text-gray-600">
                    {unreadCount > 0 ? `${unreadCount} updates` : 'No updates'}
                  </div>
                </div>
                <ChevronDown 
                  size={16} 
                  className={`text-gray-500 transition-transform duration-200 ${showUserMenu ? 'rotate-180' : ''}`} 
                />
              </button>

              {/* User Dropdown Menu */}
              {showUserMenu && (
                <div className="absolute right-0 mt-2 w-80 bg-white rounded-xl shadow-xl border border-gray-200 z-50 overflow-hidden">
                  <div className="p-6 border-b border-gray-100 bg-gradient-to-r from-blue-50 to-purple-50">
                    <div className="flex items-center gap-4">
                      <div className="w-14 h-14 rounded-full bg-gradient-to-r from-blue-500 to-purple-500 flex items-center justify-center text-white font-bold text-lg">
                        {getInitials()}
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="font-bold text-gray-900 text-lg truncate">{getUserName()}</h3>
                        <p className="text-gray-600 text-sm flex items-center gap-2 mt-1">
                          <Mail size={14} />
                          {user?.email}
                        </p>
                        <div className="flex items-center gap-2 mt-2">
                          <span className="inline-block px-3 py-1 bg-gradient-to-r from-blue-100 to-blue-200 text-blue-800 text-xs font-bold rounded-full">
                            Member
                          </span>
                          <span className="text-xs text-gray-600">
                            {unreadCount} unread
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="p-2">
                    {onSettingsClick && (
                      <button 
                        className="w-full flex items-center gap-3 p-3 hover:bg-gray-50 rounded-lg transition-colors"
                        onClick={handleSettingsClick}
                      >
                        <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center">
                          <Settings size={18} className="text-gray-600" />
                        </div>
                        <div className="text-left">
                          <div className="font-medium text-gray-900">Account Settings</div>
                          <div className="text-sm text-gray-600">Privacy and security settings</div>
                        </div>
                      </button>
                    )}
                  </div>

                  <div className="p-2 border-t border-gray-100">
                    <button 
                      className="w-full flex items-center justify-center gap-2 p-3 text-red-600 hover:bg-red-50 rounded-lg transition-colors font-medium"
                      onClick={handleLogoutClick}
                    >
                      <LogOut size={18} />
                      <span>Sign Out</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Overlay for closing dropdowns */}
          {(showUserMenu || showNotifications || showHelpMenu) && (
            <div 
              className="fixed inset-0 z-40"
              onClick={() => {
                setShowUserMenu(false);
                setShowNotifications(false);
                setShowHelpMenu(false);
              }}
            />
          )}
        </div>
      </div>
    </header>
  );
};

export default DashboardHeader;