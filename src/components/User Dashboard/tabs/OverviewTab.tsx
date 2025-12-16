import React from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Car, 
  Calendar, 
  User as UserIcon, 
  CreditCard, 
  Star,
  CheckCircle,
  Clock,
  XCircle,
  ArrowRight,
  AlertCircle,
  Settings,
  History
} from 'lucide-react';
import { useSelector } from 'react-redux';
import { useGetUserBookingsQuery } from '../../../Features/api/UserApi';
import type { RootState, Booking, UserStats } from '../../../Types/Types';

interface OverviewTabProps {
  onTabChange?: (tab: string) => void;
}

const OverviewTab: React.FC<OverviewTabProps> = ({ onTabChange }) => {
  const user = useSelector((state: RootState) => state.auth.user);
  const navigate = useNavigate();
  
  const { data: bookingsData, isLoading: bookingsLoading, error: bookingsError } = useGetUserBookingsQuery(user?.user_id?.toString() || '', {
    skip: !user?.user_id
  });

  // Handle API response format
  const bookings: Booking[] = Array.isArray(bookingsData) ? bookingsData : bookingsData?.data?.bookings || [];

  // Calculate user stats
  const calculateUserStats = (): UserStats => {
    const paidBookings = bookings.filter(booking => booking.payment_status === 'paid');
    const totalSpent = paidBookings.reduce((sum, booking) => sum + booking.total_amount, 0);
    
    return {
      totalBookings: bookings.length,
      activeBookings: bookings.filter(booking => 
        ['pending', 'confirmed', 'active'].includes(booking.booking_status)
      ).length,
      totalSpent: totalSpent,
      loyaltyPoints: Math.floor(totalSpent / 1000) * 10
    };
  };

  const userStats = calculateUserStats();

  // Quick action handlers
  const handleBookVehicle = () => {
    navigate('/vehicles');
  };

  const handleViewBookings = () => {
    if (onTabChange) {
      onTabChange('bookings');
    } else {
      // Fallback: navigate to dashboard with query param
      navigate('/dashboard?tab=bookings');
    }
  };

  const handleViewProfile = () => {
    if (onTabChange) {
      onTabChange('profile');
    } else {
      navigate('/dashboard?tab=profile');
    }
  };

  const handleViewPayments = () => {
    if (onTabChange) {
      onTabChange('payments');
    } else {
      navigate('/dashboard?tab=payments');
    }
  };

  const handleSettings = () => {
    if (onTabChange) {
      onTabChange('settings');
    } else {
      navigate('/dashboard?tab=settings');
    }
  };

  const formatCurrency = (amount: number): string => {
    return new Intl.NumberFormat('en-KE', {
      style: 'currency',
      currency: 'KES',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount);
  };

  const formatDate = (dateString: string): string => {
    if (!dateString) return 'N/A';
    try {
      return new Date(dateString).toLocaleDateString('en-KE', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
      });
    } catch {
      return 'Invalid Date';
    }
  };

  const getStatusBadge = (status: string) => {
    const statusConfig: { [key: string]: { color: string; icon: React.ReactElement; label: string } } = {
      pending: { 
        color: 'bg-yellow-100 text-yellow-800 border-yellow-200', 
        icon: <Clock size={14} />,
        label: 'Pending Review'
      },
      confirmed: { 
        color: 'bg-blue-100 text-blue-800 border-blue-200', 
        icon: <CheckCircle size={14} />,
        label: 'Confirmed'
      },
      active: { 
        color: 'bg-green-100 text-green-800 border-green-200', 
        icon: <Car size={14} />,
        label: 'Active Rental'
      },
      completed: { 
        color: 'bg-gray-100 text-gray-800 border-gray-200', 
        icon: <CheckCircle size={14} />,
        label: 'Completed'
      },
      cancelled: { 
        color: 'bg-red-100 text-red-800 border-red-200', 
        icon: <XCircle size={14} />,
        label: 'Cancelled'
      }
    };

    const config = statusConfig[status] || statusConfig.pending;
    return (
      <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium border ${config.color}`}>
        {config.icon}
        {config.label}
      </span>
    );
  };

  // Helper function to get vehicle image
  const getVehicleImage = (booking: Booking): string | null => {
    if (!booking.vehicle) return null;
    
    const spec = booking.vehicle.vehicle_specification;
    
    if (spec?.exterior_image) return spec.exterior_image;
    if (spec?.interior_image) return spec.interior_image;
    if (spec?.additional_image) return spec.additional_image;
    
    if (booking.vehicle.image1) return booking.vehicle.image1;
    if (booking.vehicle.image2) return booking.vehicle.image2;
    if (booking.vehicle.image3) return booking.vehicle.image3;
    
    return null;
  };

  const recentBookings = bookings.slice(0, 3);

  if (bookingsError) {
    return (
      <div className="min-h-[600px] flex items-center justify-center bg-gradient-to-b from-blue-50 to-white p-6">
        <div className="text-center max-w-md">
          <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <h3 className="text-2xl font-bold text-gray-900 mb-2">Unable to Load Data</h3>
          <p className="text-gray-600 mb-6">We couldn't load your dashboard information. Please try refreshing the page.</p>
          <button 
            className="px-6 py-3 bg-gradient-to-r from-blue-600 to-blue-500 text-white font-semibold rounded-lg hover:from-blue-700 hover:to-blue-600 transition-all duration-200 shadow-sm hover:shadow"
            onClick={() => window.location.reload()}
          >
            Refresh Page
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Welcome Section */}
        <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl p-8 mb-8 shadow-xl">
          <div className="text-white">
            <h1 className="text-3xl md:text-4xl font-bold mb-2">
              Welcome back, {user?.first_name || 'User'}! 👋
            </h1>
            <p className="text-blue-100 text-lg mb-6">
              Here's what's happening with your bookings today
            </p>
            <div className="flex flex-wrap gap-6">
              <div className="bg-white/20 backdrop-blur-sm rounded-xl p-4 min-w-[180px]">
                <div className="text-2xl font-bold text-white">{userStats.activeBookings}</div>
                <div className="text-blue-100 text-sm">Active Bookings</div>
              </div>
              <div className="bg-white/20 backdrop-blur-sm rounded-xl p-4 min-w-[180px]">
                <div className="text-2xl font-bold text-white">{formatCurrency(userStats.totalSpent)}</div>
                <div className="text-blue-100 text-sm">Total Spent</div>
              </div>
            </div>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Your Dashboard</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100 hover:shadow-xl transition-shadow duration-300">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                  <Calendar className="w-6 h-6 text-blue-600" />
                </div>
                <div>
                  <div className="text-2xl font-bold text-gray-900">{userStats.totalBookings}</div>
                  <div className="text-gray-600 text-sm">Total Bookings</div>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100 hover:shadow-xl transition-shadow duration-300">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                  <Car className="w-6 h-6 text-green-600" />
                </div>
                <div>
                  <div className="text-2xl font-bold text-gray-900">{userStats.activeBookings}</div>
                  <div className="text-gray-600 text-sm">Active Bookings</div>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100 hover:shadow-xl transition-shadow duration-300">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-yellow-100 rounded-lg flex items-center justify-center">
                  <CreditCard className="w-6 h-6 text-yellow-600" />
                </div>
                <div>
                  <div className="text-2xl font-bold text-gray-900">{formatCurrency(userStats.totalSpent)}</div>
                  <div className="text-gray-600 text-sm">Total Spent</div>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100 hover:shadow-xl transition-shadow duration-300">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                  <Star className="w-6 h-6 text-purple-600" />
                </div>
                <div>
                  <div className="text-2xl font-bold text-gray-900">{userStats.loyaltyPoints}</div>
                  <div className="text-gray-600 text-sm">Loyalty Points</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Actions & Recent Bookings Grid */}
        <div className="grid lg:grid-cols-2 gap-8">
          {/* Quick Actions */}
          <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
            <div className="p-6 border-b border-gray-100">
              <h3 className="text-xl font-bold text-gray-900">Quick Actions</h3>
            </div>
            <div className="p-6">
              <div className="grid grid-cols-1 gap-4">
                <button
                  onClick={handleBookVehicle}
                  className="group flex items-center justify-between p-4 bg-blue-50 hover:bg-blue-100 rounded-xl transition-colors duration-200 w-full text-left"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 bg-blue-100 group-hover:bg-blue-200 rounded-lg flex items-center justify-center transition-colors">
                      <Car className="w-5 h-5 text-blue-600" />
                    </div>
                    <div>
                      <div className="font-semibold text-gray-900">Book New Vehicle</div>
                      <div className="text-sm text-gray-600">Find and book your next ride</div>
                    </div>
                  </div>
                  <ArrowRight className="w-5 h-5 text-gray-400 group-hover:text-blue-600 transition-colors" />
                </button>

                <button
                  onClick={handleViewBookings}
                  className="group flex items-center justify-between p-4 bg-green-50 hover:bg-green-100 rounded-xl transition-colors duration-200 w-full text-left"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 bg-green-100 group-hover:bg-green-200 rounded-lg flex items-center justify-center transition-colors">
                      <Calendar className="w-5 h-5 text-green-600" />
                    </div>
                    <div>
                      <div className="font-semibold text-gray-900">View My Bookings</div>
                      <div className="text-sm text-gray-600">Manage your reservations</div>
                    </div>
                  </div>
                  <ArrowRight className="w-5 h-5 text-gray-400 group-hover:text-green-600 transition-colors" />
                </button>

                <button
                  onClick={handleViewProfile}
                  className="group flex items-center justify-between p-4 bg-purple-50 hover:bg-purple-100 rounded-xl transition-colors duration-200 w-full text-left"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 bg-purple-100 group-hover:bg-purple-200 rounded-lg flex items-center justify-center transition-colors">
                      <UserIcon className="w-5 h-5 text-purple-600" />
                    </div>
                    <div>
                      <div className="font-semibold text-gray-900">My Profile</div>
                      <div className="text-sm text-gray-600">View and edit your profile</div>
                    </div>
                  </div>
                  <ArrowRight className="w-5 h-5 text-gray-400 group-hover:text-purple-600 transition-colors" />
                </button>

                <button
                  onClick={handleViewPayments}
                  className="group flex items-center justify-between p-4 bg-yellow-50 hover:bg-yellow-100 rounded-xl transition-colors duration-200 w-full text-left"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 bg-yellow-100 group-hover:bg-yellow-200 rounded-lg flex items-center justify-center transition-colors">
                      <CreditCard className="w-5 h-5 text-yellow-600" />
                    </div>
                    <div>
                      <div className="font-semibold text-gray-900">Payment History</div>
                      <div className="text-sm text-gray-600">View your payment records</div>
                    </div>
                  </div>
                  <ArrowRight className="w-5 h-5 text-gray-400 group-hover:text-yellow-600 transition-colors" />
                </button>

                <button
                  onClick={handleSettings}
                  className="group flex items-center justify-between p-4 bg-gray-50 hover:bg-gray-100 rounded-xl transition-colors duration-200 w-full text-left"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 bg-gray-100 group-hover:bg-gray-200 rounded-lg flex items-center justify-center transition-colors">
                      <Settings className="w-5 h-5 text-gray-600" />
                    </div>
                    <div>
                      <div className="font-semibold text-gray-900">Account Settings</div>
                      <div className="text-sm text-gray-600">Manage your account preferences</div>
                    </div>
                  </div>
                  <ArrowRight className="w-5 h-5 text-gray-400 group-hover:text-gray-600 transition-colors" />
                </button>
              </div>
            </div>
          </div>

          {/* Recent Bookings */}
          <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
            <div className="p-6 border-b border-gray-100 flex items-center justify-between">
              <h3 className="text-xl font-bold text-gray-900">Recent Bookings</h3>
              <button
                onClick={handleViewBookings}
                className="text-blue-600 hover:text-blue-800 font-medium flex items-center gap-1"
              >
                View All <ArrowRight className="w-4 h-4" />
              </button>
            </div>
            
            <div className="p-6">
              {bookingsLoading ? (
                <div className="flex flex-col items-center justify-center py-12">
                  <div className="w-12 h-12 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin mb-4"></div>
                  <p className="text-gray-600">Loading your bookings...</p>
                </div>
              ) : recentBookings.length > 0 ? (
                <div className="space-y-4">
                  {recentBookings.map((booking: Booking) => {
                    const vehicleImage = getVehicleImage(booking);
                    const spec = booking.vehicle?.vehicle_specification;
                    
                    return (
                      <div key={booking.booking_id} className="flex items-center gap-4 p-4 border border-gray-100 rounded-xl hover:border-blue-200 transition-colors">
                        <div className="w-16 h-16 bg-gray-100 rounded-lg overflow-hidden flex items-center justify-center flex-shrink-0">
                          {vehicleImage ? (
                            <img 
                              src={vehicleImage} 
                              alt={`${spec?.manufacturer} ${spec?.model}`}
                              className="w-full h-full object-cover"
                              loading="lazy"
                              onError={(e) => {
                                const target = e.target as HTMLImageElement;
                                target.style.display = 'none';
                                const placeholder = target.nextElementSibling;
                                if (placeholder) placeholder.classList.remove('hidden');
                              }}
                            />
                          ) : null}
                          <div className={`${vehicleImage ? 'hidden' : 'flex'} items-center justify-center w-full h-full`}>
                            <Car className="w-8 h-8 text-gray-400" />
                          </div>
                        </div>
                        <div className="flex-1 min-w-0">
                          <h4 className="font-semibold text-gray-900 truncate">
                            {spec?.manufacturer} {spec?.model}
                          </h4>
                          <p className="text-sm text-gray-600 mb-2">
                            {formatDate(booking.booking_date)} - {formatDate(booking.return_date)}
                          </p>
                          <div className="flex items-center gap-3">
                            {getStatusBadge(booking.booking_status)}
                            <span className="font-semibold text-gray-900">{formatCurrency(booking.total_amount)}</span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="text-center py-12">
                  <Calendar className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                  <h4 className="text-lg font-semibold text-gray-900 mb-2">No bookings yet</h4>
                  <p className="text-gray-600 mb-6">Start your journey by booking your first vehicle</p>
                  <button
                    onClick={handleBookVehicle}
                    className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-600 to-blue-500 text-white font-semibold rounded-lg hover:from-blue-700 hover:to-blue-600 transition-all duration-200 shadow-sm hover:shadow"
                  >
                    <Car className="w-5 h-5" />
                    Book Your First Vehicle
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OverviewTab;