// src/components/Admin/DashboardStats.tsx
import React from 'react';
import { 
  DollarSign, 
  Users, 
  Car, 
  ClipboardList, 
  TrendingUp,
  CarFront,
  Calendar,
  CheckCircle,
  Clock,
  AlertCircle,
  Loader2,
  Activity
} from 'lucide-react';
import { useGetUsersQuery, useGetVehiclesQuery, useGetBookingsQuery } from '../../Features/api/AdminApi';

// Define TypeScript interfaces
interface User {
  status: string;
}

interface Vehicle {
  status: string;
}

interface Booking {
  booking_status: string;
  total_amount?: number;
  created_at?: string;
}

interface ApiError {
  data?: {
    message?: string;
  };
  status?: string | number;
  message?: string;
}

const DashboardStats: React.FC = () => {
  // Fetch real data from backend APIs
  const { data: users, isLoading: usersLoading, error: usersError } = useGetUsersQuery();
  const { data: vehicles, isLoading: vehiclesLoading, error: vehiclesError } = useGetVehiclesQuery();
  const { data: bookings, isLoading: bookingsLoading, error: bookingsError } = useGetBookingsQuery();

  // Calculate statistics from real data
  const calculateStats = () => {
    if (!users || !vehicles || !bookings) return null;

    const totalUsers = users.length;
    const totalVehicles = vehicles.length;
    const availableVehicles = vehicles.filter((v: Vehicle) => v.status === 'available').length;
    
    // Map booking statuses to match your rental concepts
    const activeBookings = bookings.filter((b: Booking) => 
      b.booking_status === 'confirmed' || b.booking_status === 'active'
    ).length;
    
    const pendingBookings = bookings.filter((b: Booking) => 
      b.booking_status === 'pending'
    ).length;

    const completedBookings = bookings.filter((b: Booking) => 
      b.booking_status === 'completed'
    );
    
    // Calculate total revenue from completed bookings
    const totalRevenue = completedBookings
      .reduce((sum: number, booking: Booking) => sum + (booking.total_amount || 0), 0);

    // Calculate utilization rate (rented vehicles / total vehicles)
    const rentedVehicles = vehicles.filter((v: Vehicle) => v.status === 'rented').length;
    const utilizationRate = totalVehicles > 0 ? Math.round((rentedVehicles / totalVehicles) * 100) : 0;

    // Calculate active users (users with active status)
    const activeUsers = users.filter((u: User) => u.status === 'active').length;

    // Calculate today's revenue (bookings created today)
    const today = new Date().toISOString().split('T')[0];
    const todayRevenue = completedBookings
      .filter((b: Booking) => b.created_at && b.created_at.startsWith(today))
      .reduce((sum: number, booking: Booking) => sum + (booking.total_amount || 0), 0);

    // Calculate average revenue per booking
    const avgRevenuePerBooking = completedBookings.length > 0 
      ? Math.round(totalRevenue / completedBookings.length)
      : 0;

    return {
      totalUsers,
      activeUsers,
      totalVehicles,
      availableVehicles,
      activeBookings,
      pendingBookings,
      completedBookings: completedBookings.length,
      totalRevenue,
      todayRevenue,
      avgRevenuePerBooking,
      utilizationRate,
      rentedVehicles,
      totalBookings: bookings.length,
      inactiveUsers: users.filter((u: User) => u.status !== 'active').length,
      userActivityRate: totalUsers > 0 ? Math.round((activeUsers / totalUsers) * 100) : 0,
      vehicleAvailability: totalVehicles > 0 ? Math.round((availableVehicles / totalVehicles) * 100) : 0,
      bookingSuccessRate: bookings.length > 0 ? Math.round((completedBookings.length / bookings.length) * 100) : 0
    };
  };

  const stats = calculateStats();

  // Helper function to safely get error message with proper typing
  const getErrorMessage = (error: ApiError | unknown): string => {
    if (!error) return 'Unknown error';
    
    const apiError = error as ApiError;
    
    if (apiError.data && typeof apiError.data === 'object' && 'message' in apiError.data) {
      return apiError.data.message || 'Unknown error';
    }
    if (apiError.status) {
      return `Error ${apiError.status}`;
    }
    if (apiError.message) {
      return apiError.message;
    }
    
    return String(error);
  };

  // Show loading state
  const isLoading = usersLoading || vehiclesLoading || bookingsLoading;
  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 font-sans p-6">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <div className="p-2 bg-gradient-to-br from-blue-600 to-blue-800 rounded-xl shadow-lg">
                <TrendingUp className="text-white" size={28} />
              </div>
              <div>
                <h1 className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-blue-600 to-blue-800 bg-clip-text text-transparent">
                  Dashboard Overview
                </h1>
                <p className="text-gray-600 ml-1">Real-time statistics and insights</p>
              </div>
            </div>
          </div>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
              <div className="animate-pulse">
                <div className="flex items-center justify-between mb-4">
                  <div className="h-8 w-24 bg-gray-200 rounded"></div>
                  <div className="h-10 w-10 bg-gray-200 rounded-lg"></div>
                </div>
                <div className="h-12 w-32 bg-gray-200 rounded mb-2"></div>
                <div className="h-4 w-40 bg-gray-100 rounded"></div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // Show error state
  const hasError = usersError || vehiclesError || bookingsError;
  if (hasError) {
    const error = usersError || vehiclesError || bookingsError;
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-8">
        <div className="bg-white rounded-xl shadow-lg p-8 max-w-3xl mx-auto">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-3 bg-red-100 rounded-lg">
              <AlertCircle size={24} className="text-red-600" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-gray-900">Error Loading Dashboard</h2>
              <p className="text-gray-600">Failed to connect to the backend server.</p>
            </div>
          </div>
          
          <div className="space-y-4 mb-6">
            <div className="p-4 bg-red-50 rounded-lg border border-red-200">
              <p className="text-red-700 font-medium">
                Error: {getErrorMessage(error)}
              </p>
            </div>
            
            <div className="space-y-3">
              <h3 className="font-semibold text-gray-900">Troubleshooting steps:</h3>
              <ul className="space-y-2 text-gray-600">
                <li className="flex items-start gap-2">
                  <CheckCircle size={16} className="text-green-500 mt-0.5 flex-shrink-0" />
                  <span>Ensure backend server is running on http://localhost:3000</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle size={16} className="text-green-500 mt-0.5 flex-shrink-0" />
                  <span>Check if API routes are properly configured</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle size={16} className="text-green-500 mt-0.5 flex-shrink-0" />
                  <span>Verify your authentication token is valid</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle size={16} className="text-green-500 mt-0.5 flex-shrink-0" />
                  <span>Check browser console for detailed error information</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 font-sans p-4 md:p-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-gradient-to-br from-blue-600 to-blue-800 rounded-xl shadow-lg">
              <Activity className="text-white" size={28} />
            </div>
            <div>
              <h1 className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-blue-600 to-blue-800 bg-clip-text text-transparent">
                Dashboard Overview
              </h1>
              <p className="text-gray-600 ml-1">Real-time statistics and insights</p>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 px-3 py-1.5 bg-emerald-50 text-emerald-700 text-sm font-semibold rounded-lg">
            <Activity size={14} />
            Live Data
          </div>
        </div>
      </div>

      {/* Statistics Grid */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          {/* Revenue Card */}
          <div className="bg-white rounded-xl shadow-lg border border-gray-100 overflow-hidden transition-all duration-300 hover:shadow-xl">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <div className="p-3 bg-emerald-100 rounded-lg">
                  <DollarSign size={24} className="text-emerald-600" />
                </div>
                <div className="text-sm font-semibold text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full">
                  REVENUE
                </div>
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-2">
                ${stats.totalRevenue.toLocaleString()}
              </h3>
              <p className="text-gray-600 text-sm mb-4">Total Revenue</p>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-500">Today's Revenue</span>
                  <span className="font-semibold text-emerald-700">${stats.todayRevenue.toLocaleString()}</span>
                </div>
                <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-emerald-500 rounded-full"
                    style={{ width: `${Math.min(100, (stats.todayRevenue / (stats.totalRevenue || 1)) * 100)}%` }}
                  ></div>
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-500">
                  <Calendar size={14} />
                  <span>{stats.completedBookings} completed bookings</span>
                </div>
              </div>
            </div>
          </div>

          {/* Users Card */}
          <div className="bg-white rounded-xl shadow-lg border border-gray-100 overflow-hidden transition-all duration-300 hover:shadow-xl">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <div className="p-3 bg-blue-100 rounded-lg">
                  <Users size={24} className="text-blue-600" />
                </div>
                <div className="text-sm font-semibold text-blue-700 bg-blue-50 px-3 py-1 rounded-full">
                  USERS
                </div>
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-2">
                {stats.totalUsers.toLocaleString()}
              </h3>
              <p className="text-gray-600 text-sm mb-4">Total Users</p>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-500">Active Users</span>
                  <span className="font-semibold text-emerald-700">{stats.activeUsers}</span>
                </div>
                <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-blue-500 rounded-full"
                    style={{ width: `${(stats.activeUsers / (stats.totalUsers || 1)) * 100}%` }}
                  ></div>
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-500">
                  <CheckCircle size={14} className="text-emerald-500" />
                  <span>{stats.userActivityRate}% active rate</span>
                </div>
              </div>
            </div>
          </div>

          {/* Utilization Card */}
          <div className="bg-white rounded-xl shadow-lg border border-gray-100 overflow-hidden transition-all duration-300 hover:shadow-xl">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <div className="p-3 bg-purple-100 rounded-lg">
                  <TrendingUp size={24} className="text-purple-600" />
                </div>
                <div className="text-sm font-semibold text-purple-700 bg-purple-50 px-3 py-1 rounded-full">
                  UTILIZATION
                </div>
              </div>
              <div className="flex items-end gap-3 mb-4">
                <h3 className="text-2xl font-bold text-gray-900">
                  {stats.utilizationRate}%
                </h3>
                <div className={`px-2 py-1 rounded text-xs font-semibold ${
                  stats.utilizationRate >= 80 ? 'bg-red-100 text-red-700' :
                  stats.utilizationRate >= 60 ? 'bg-amber-100 text-amber-700' :
                  'bg-emerald-100 text-emerald-700'
                }`}>
                  {stats.utilizationRate >= 80 ? 'High' : 
                   stats.utilizationRate >= 60 ? 'Moderate' : 'Low'}
                </div>
              </div>
              <p className="text-gray-600 text-sm mb-4">Vehicle Utilization</p>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-500">Rented Vehicles</span>
                  <span className="font-semibold text-purple-700">{stats.rentedVehicles}/{stats.totalVehicles}</span>
                </div>
                <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-purple-500 rounded-full"
                    style={{ width: `${stats.utilizationRate}%` }}
                  ></div>
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-500">
                  <Car size={14} />
                  <span>{stats.availableVehicles} available vehicles</span>
                </div>
              </div>
            </div>
          </div>

          {/* Bookings Card */}
          <div className="bg-white rounded-xl shadow-lg border border-gray-100 overflow-hidden transition-all duration-300 hover:shadow-xl">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <div className="p-3 bg-amber-100 rounded-lg">
                  <ClipboardList size={24} className="text-amber-600" />
                </div>
                <div className="text-sm font-semibold text-amber-700 bg-amber-50 px-3 py-1 rounded-full">
                  BOOKINGS
                </div>
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-2">
                {stats.activeBookings}
              </h3>
              <p className="text-gray-600 text-sm mb-4">Active Bookings</p>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-500">Pending</span>
                  <span className="font-semibold text-amber-700">{stats.pendingBookings}</span>
                </div>
                <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-amber-500 rounded-full"
                    style={{ width: `${(stats.activeBookings / (stats.totalBookings || 1)) * 100}%` }}
                  ></div>
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-500">
                  <Clock size={14} />
                  <span>Total: {stats.totalBookings} bookings</span>
                </div>
              </div>
            </div>
          </div>

          {/* Fleet Card */}
          <div className="bg-white rounded-xl shadow-lg border border-gray-100 overflow-hidden transition-all duration-300 hover:shadow-xl">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <div className="p-3 bg-indigo-100 rounded-lg">
                  <CarFront size={24} className="text-indigo-600" />
                </div>
                <div className="text-sm font-semibold text-indigo-700 bg-indigo-50 px-3 py-1 rounded-full">
                  FLEET
                </div>
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-2">
                {stats.totalVehicles}
              </h3>
              <p className="text-gray-600 text-sm mb-4">Total Fleet</p>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-500">Available</span>
                  <span className="font-semibold text-emerald-700">{stats.availableVehicles}</span>
                </div>
                <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-indigo-500 rounded-full"
                    style={{ width: `${stats.vehicleAvailability}%` }}
                  ></div>
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-500">
                  <Car size={14} />
                  <span>{stats.rentedVehicles} currently rented</span>
                </div>
              </div>
            </div>
          </div>

          {/* Performance Card */}
          <div className="bg-white rounded-xl shadow-lg border border-gray-100 overflow-hidden transition-all duration-300 hover:shadow-xl">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <div className="p-3 bg-cyan-100 rounded-lg">
                  <Car size={24} className="text-cyan-600" />
                </div>
                <div className="text-sm font-semibold text-cyan-700 bg-cyan-50 px-3 py-1 rounded-full">
                  PERFORMANCE
                </div>
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-2">
                {stats.totalBookings}
              </h3>
              <p className="text-gray-600 text-sm mb-4">Total Bookings</p>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-500">Completion Rate</span>
                  <span className="font-semibold text-emerald-700">
                    {stats.bookingSuccessRate}%
                  </span>
                </div>
                <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-cyan-500 rounded-full"
                    style={{ width: `${stats.bookingSuccessRate}%` }}
                  ></div>
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-500">
                  <CheckCircle size={14} className="text-emerald-500" />
                  <span>{stats.completedBookings} successfully completed</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Quick Stats Summary */}
      {stats && (
        <div className="bg-white rounded-xl shadow-lg border border-gray-100 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Performance Metrics</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-gray-50 rounded-lg p-4">
              <div className="flex items-center gap-2 mb-1">
                <DollarSign size={16} className="text-gray-500" />
                <div className="text-sm text-gray-600">Avg. Revenue/Booking</div>
              </div>
              <div className="text-xl font-bold text-gray-900">
                ${stats.avgRevenuePerBooking.toLocaleString()}
              </div>
            </div>
            <div className="bg-gray-50 rounded-lg p-4">
              <div className="flex items-center gap-2 mb-1">
                <Users size={16} className="text-gray-500" />
                <div className="text-sm text-gray-600">User Activity Rate</div>
              </div>
              <div className="text-xl font-bold text-gray-900">
                {stats.userActivityRate}%
              </div>
            </div>
            <div className="bg-gray-50 rounded-lg p-4">
              <div className="flex items-center gap-2 mb-1">
                <CarFront size={16} className="text-gray-500" />
                <div className="text-sm text-gray-600">Vehicle Availability</div>
              </div>
              <div className="text-xl font-bold text-gray-900">
                {stats.vehicleAvailability}%
              </div>
            </div>
            <div className="bg-gray-50 rounded-lg p-4">
              <div className="flex items-center gap-2 mb-1">
                <ClipboardList size={16} className="text-gray-500" />
                <div className="text-sm text-gray-600">Booking Success Rate</div>
              </div>
              <div className="text-xl font-bold text-gray-900">
                {stats.bookingSuccessRate}%
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DashboardStats;