// src/components/Admin/Analytics.tsx - Clean Version
import React, { useState, useMemo, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import {
  useGetBookingsQuery,
  useGetPaymentsQuery,
  useGetUsersQuery,
  useGetVehiclesQuery,
  useGetDashboardStatsQuery,
} from '../../Features/api/AdminApi';
import { toast } from 'sonner';
import {
  BarChart3,
  LineChart,
  PieChart,
  Users,
  Car,
  Calendar,
  DollarSign,
  Clock,
  XCircle,
  Download,
  RefreshCw,
  ChevronDown,
  ArrowUpRight,
  ArrowDownRight,
  MapPin,
  Target,
  Activity,
  ShoppingCart,
  Star,
  Loader2,
  CreditCard,
  Truck,
  Eye,
  Database,
  AlertCircle
} from 'lucide-react';

// Recharts for graphs
import {
  LineChart as RechartsLineChart,
  Line,
  BarChart as RechartsBarChart,
  Bar,
  PieChart as RechartsPieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  AreaChart,
  Area,
  ComposedChart
} from 'recharts';

type TabType = 'overview' | 'revenue' | 'users' | 'vehicles' | 'bookings' | 'performance';

const Analytics: React.FC = () => {
  const location = useLocation();
  
  // Fetch data from backend
  const { 
    data: bookings = [], 
    isLoading: bookingsLoading,
    error: bookingsError,
    refetch: refetchBookings
  } = useGetBookingsQuery();

  const { 
    data: payments = [],
    isLoading: paymentsLoading,
    error: paymentsError,
    refetch: refetchPayments
  } = useGetPaymentsQuery();

  const { 
    data: users = [],
    isLoading: usersLoading,
    error: usersError,
    refetch: refetchUsers
  } = useGetUsersQuery();

  const { 
    data: vehicles = [],
    isLoading: vehiclesLoading,
    error: vehiclesError,
    refetch: refetchVehicles
  } = useGetVehiclesQuery();

  const {
    data: dashboardStats,
    isLoading: statsLoading,
    error: statsError,
    refetch: refetchStats
  } = useGetDashboardStatsQuery();

  const [timeRange, setTimeRange] = useState<'week' | 'month' | 'quarter' | 'year'>('month');
  const [activeTab, setActiveTab] = useState<TabType>('overview');
  const [isExporting, setIsExporting] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Handle data refresh
  const handleRefreshData = async () => {
    setIsRefreshing(true);
    try {
      await Promise.all([
        refetchBookings(),
        refetchPayments(),
        refetchUsers(),
        refetchVehicles(),
        refetchStats()
      ]);
      toast.success('Data refreshed successfully');
    } catch (error) {
      console.error('Failed to refresh data:', error);
      toast.error('Failed to refresh data');
    } finally {
      setIsRefreshing(false);
    }
  };

  // Process actual data from APIs
  const processAnalyticsData = useMemo(() => {
    console.log('🔄 Processing backend data...');
    console.log('📊 Bookings:', bookings.length);
    console.log('💰 Payments:', payments.length);
    console.log('👥 Users:', users.length);
    console.log('🚗 Vehicles:', vehicles.length);

    // Current month
    const currentMonth = new Date().getMonth();
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    
    // Calculate statistics from real data
    const completedPayments = payments.filter(p => p.payment_status === 'completed');
    const totalRevenue = completedPayments.reduce((sum, p) => sum + (p.amount || 0), 0);
    const totalBookings = bookings.length;
    const totalUsers = users.length;
    const totalVehicles = vehicles.length;

    // Calculate active bookings
    const activeBookings = bookings.filter(b => 
      b.booking_status === 'active' || b.booking_status === 'confirmed'
    ).length;

    // Calculate pending bookings
    const pendingBookings = bookings.filter(b => b.booking_status === 'pending').length;

    // Calculate maintenance vehicles
    const maintenanceVehicles = vehicles.filter(v => v.status === 'maintenance').length;

    // Calculate available vehicles
    const availableVehicles = vehicles.filter(v => v.status === 'available').length;

    // Calculate monthly revenue (simplified - you can improve this based on payment dates)
    const revenueData = monthNames.map((month, index) => {
      const monthPayments = completedPayments.filter(p => {
        if (!p.payment_date) return false;
        const paymentDate = new Date(p.payment_date);
        return paymentDate.getMonth() === index;
      });
      
      const monthRevenue = monthPayments.reduce((sum, p) => sum + (p.amount || 0), 0);
      const monthBookings = bookings.filter(b => {
        if (!b.created_at) return false;
        const bookingDate = new Date(b.created_at);
        return bookingDate.getMonth() === index;
      }).length;

      return {
        month,
        revenue: monthRevenue,
        bookings: monthBookings,
        avgRevenue: monthBookings > 0 ? monthRevenue / monthBookings : 0
      };
    });

    // Calculate user growth
    const userGrowthData = monthNames.map((month, index) => {
      const monthUsers = users.filter(u => {
        if (!u.created_at) return false;
        const userDate = new Date(u.created_at);
        return userDate.getMonth() === index;
      });

      const activeUsers = monthUsers.filter(u => u.status === 'active').length;
      const totalUsersByMonth = users.filter(u => {
        if (!u.created_at) return false;
        const userDate = new Date(u.created_at);
        return userDate.getMonth() <= index;
      }).length;

      return {
        month,
        newUsers: monthUsers.length,
        activeUsers,
        totalUsers: totalUsersByMonth
      };
    });

    // Calculate KPI metrics
    const completedBookings = bookings.filter(b => b.booking_status === 'completed').length;
    const bookingSuccessRate = totalBookings > 0 ? (completedBookings / totalBookings) * 100 : 0;
    
    const activeUsers = users.filter(u => u.status === 'active').length;
    const userActivityRate = totalUsers > 0 ? (activeUsers / totalUsers) * 100 : 0;
    
    const vehicleAvailability = totalVehicles > 0 ? (availableVehicles / totalVehicles) * 100 : 0;

    // Calculate average booking value
    const avgBookingValue = completedBookings > 0 ? totalRevenue / completedBookings : 0;

    // Calculate growth rates (simplified - you can improve with historical data)
    const revenueGrowth = currentMonth > 0 ? 
      revenueData[currentMonth].revenue > 0 ? 
        ((revenueData[currentMonth].revenue - revenueData[currentMonth - 1].revenue) / revenueData[currentMonth - 1].revenue) * 100 : 0 
      : 0;

    const bookingGrowth = currentMonth > 0 ?
      revenueData[currentMonth].bookings > 0 ?
        ((revenueData[currentMonth].bookings - revenueData[currentMonth - 1].bookings) / revenueData[currentMonth - 1].bookings) * 100 : 0
      : 0;

    const userGrowth = currentMonth > 0 ?
      userGrowthData[currentMonth].newUsers > 0 ?
        ((userGrowthData[currentMonth].newUsers - userGrowthData[currentMonth - 1].newUsers) / userGrowthData[currentMonth - 1].newUsers) * 100 : 0
      : 0;

    return {
      revenueData,
      userGrowthData,
      kpis: {
        totalRevenue,
        totalBookings,
        totalUsers,
        totalVehicles,
        avgBookingValue,
        bookingSuccessRate,
        userActivityRate,
        vehicleAvailability,
        revenueGrowth,
        bookingGrowth,
        userGrowth
      },
      realTimeStats: {
        activeBookings,
        pendingApprovals: pendingBookings,
        maintenanceVehicles,
        lowInventory: availableVehicles < 5 ? availableVehicles : 0
      }
    };
  }, [bookings, payments, users, vehicles]);

  // Formatting utilities
  const formatCurrency = (amount: number): string => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount);
  };

  const formatNumber = (num: number): string => {
    return new Intl.NumberFormat('en-US').format(num);
  };

  const formatPercentage = (value: number): string => {
    return `${value.toFixed(1)}%`;
  };

  // Loading state
  const isLoading = bookingsLoading || paymentsLoading || usersLoading || vehiclesLoading || statsLoading;

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[600px] bg-gradient-to-br from-gray-50 to-gray-100 rounded-3xl p-8">
        <div className="relative">
          <div className="w-20 h-20 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin mb-6"></div>
          <div className="absolute inset-0 flex items-center justify-center">
            <BarChart3 size={32} className="text-blue-600" />
          </div>
        </div>
        <h3 className="text-2xl font-bold text-gray-900 mb-3">Loading Analytics</h3>
        <p className="text-gray-600 text-lg">Fetching data from APIs...</p>
      </div>
    );
  }

  // Check if we have any API errors
  const hasApiError = bookingsError || paymentsError || usersError || vehiclesError || statsError;
  const apiData = processAnalyticsData;

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-4 md:p-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6 mb-8">
        <div>
          <div className="flex items-center gap-3 mb-3">
            <div className="p-2 bg-gradient-to-br from-purple-100 to-pink-100 rounded-xl">
              <BarChart3 className="text-purple-600" size={24} />
            </div>
            <h1 className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
              Analytics Dashboard
            </h1>
          </div>
          <div className="flex items-center gap-2">
            <p className="text-gray-600 text-lg">
              Real-time insights and performance metrics
            </p>
            {hasApiError && (
              <span className="inline-flex items-center gap-1 px-3 py-1 bg-amber-100 text-amber-800 rounded-full text-sm font-medium">
                <AlertCircle size={14} />
                Partial Data
              </span>
            )}
          </div>
        </div>
        
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 w-full lg:w-auto">
          <div className="flex items-center gap-3">
            <div className="relative">
              <select 
                value={timeRange}
                onChange={(e) => setTimeRange(e.target.value as any)}
                className="appearance-none px-6 py-3 border-2 border-gray-300 rounded-2xl bg-white focus:border-purple-500 focus:ring-4 focus:ring-purple-100 outline-none text-lg font-medium min-w-[160px] pr-10"
              >
                <option value="week">Last Week</option>
                <option value="month">Last Month</option>
                <option value="quarter">Last Quarter</option>
                <option value="year">Last Year</option>
              </select>
              <ChevronDown className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
            </div>
            
            <button 
              onClick={handleRefreshData}
              disabled={isRefreshing}
              className="p-3 bg-gradient-to-br from-blue-100 to-blue-200 text-blue-600 rounded-2xl hover:from-blue-200 hover:to-blue-300 transition-all duration-300"
              title="Refresh data"
            >
              <RefreshCw size={20} className={isRefreshing ? 'animate-spin' : ''} />
            </button>
          </div>
          
          <button 
            onClick={() => {
              setIsExporting(true);
              // TODO: Implement export functionality
              setTimeout(() => {
                setIsExporting(false);
                toast.success('Export started');
              }, 1000);
            }}
            disabled={isExporting}
            className="inline-flex items-center gap-3 px-6 py-3 bg-gradient-to-r from-emerald-600 to-emerald-700 text-white font-bold rounded-2xl hover:from-emerald-700 hover:to-emerald-800 transition-all duration-300 shadow-lg hover:shadow-xl disabled:opacity-50"
          >
            {isExporting ? (
              <>
                <Loader2 size={20} className="animate-spin" />
                <span>Exporting...</span>
              </>
            ) : (
              <>
                <Download size={20} />
                <span>Export Report</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* API Error Banner */}
      {hasApiError && (
        <div className="mb-6 p-4 bg-amber-50 border border-amber-200 rounded-xl flex items-start gap-3">
          <AlertCircle className="text-amber-600 mt-0.5" size={20} />
          <div className="flex-1">
            <p className="text-amber-800 font-medium">
              Some data sources may be unavailable. Showing available data only.
            </p>
            <div className="text-amber-600 text-sm mt-2 grid grid-cols-2 md:grid-cols-4 gap-2">
              {[
                { name: 'Bookings', error: bookingsError, count: bookings.length },
                { name: 'Payments', error: paymentsError, count: payments.length },
                { name: 'Users', error: usersError, count: users.length },
                { name: 'Vehicles', error: vehiclesError, count: vehicles.length }
              ].map((source, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <div className={`w-2 h-2 rounded-full ${source.error ? 'bg-red-500' : 'bg-green-500'}`}></div>
                  <span className="font-medium">{source.name}:</span>
                  <span>{source.error ? 'Failed' : `${source.count} records`}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Navigation Tabs */}
      <div className="flex flex-wrap gap-2 mb-8">
        {[
          { id: 'overview', label: 'Overview', icon: <BarChart3 size={18} /> },
          { id: 'revenue', label: 'Revenue', icon: <DollarSign size={18} /> },
          { id: 'users', label: 'Users', icon: <Users size={18} /> },
          { id: 'vehicles', label: 'Vehicles', icon: <Car size={18} /> },
          { id: 'bookings', label: 'Bookings', icon: <Calendar size={18} /> },
          { id: 'performance', label: 'Performance', icon: <Activity size={18} /> }
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as TabType)}
            className={`inline-flex items-center gap-2 px-5 py-3 rounded-xl font-medium transition-all duration-300 ${
              activeTab === tab.id
                ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow-lg'
                : 'bg-white text-gray-700 hover:bg-gray-50 hover:shadow-md border border-gray-200'
            }`}
          >
            {tab.icon}
            {tab.label}
          </button>
        ))}
      </div>

      {/* Real-time Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        {[
          {
            title: 'Active Bookings',
            value: apiData.realTimeStats.activeBookings,
            icon: <Calendar className="text-blue-600" size={20} />,
            bgColor: 'bg-blue-50',
            borderColor: 'border-blue-200',
            source: bookingsError ? 'Failed' : `${bookings.length} records`
          },
          {
            title: 'Pending Approvals',
            value: apiData.realTimeStats.pendingApprovals,
            icon: <Clock className="text-amber-600" size={20} />,
            bgColor: 'bg-amber-50',
            borderColor: 'border-amber-200',
            source: bookingsError ? 'Failed' : `${bookings.length} records`
          },
          {
            title: 'Maintenance',
            value: apiData.realTimeStats.maintenanceVehicles,
            icon: <Car className="text-red-600" size={20} />,
            bgColor: 'bg-red-50',
            borderColor: 'border-red-200',
            source: vehiclesError ? 'Failed' : `${vehicles.length} records`
          },
          {
            title: 'Available Vehicles',
            value: vehicles.filter(v => v.status === 'available').length,
            icon: <Truck className="text-emerald-600" size={20} />,
            bgColor: 'bg-emerald-50',
            borderColor: 'border-emerald-200',
            source: vehiclesError ? 'Failed' : `${vehicles.length} records`
          }
        ].map((stat, index) => (
          <div 
            key={index} 
            className={`${stat.bgColor} border ${stat.borderColor} rounded-2xl p-4 relative`}
          >
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm text-gray-600">{stat.title}</p>
              <span className="text-xs px-2 py-1 bg-white rounded-full text-gray-500">
                {stat.source}
              </span>
            </div>
            <p className="text-2xl font-bold text-gray-900 mb-2">{stat.value}</p>
            <div className="p-2 bg-white rounded-xl absolute right-4 bottom-4">
              {stat.icon}
            </div>
          </div>
        ))}
      </div>

      {/* Main KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
        {[
          {
            title: 'Total Revenue',
            value: formatCurrency(apiData.kpis.totalRevenue),
            icon: <DollarSign size={24} />,
            change: `${apiData.kpis.revenueGrowth > 0 ? '+' : ''}${formatPercentage(apiData.kpis.revenueGrowth)}`,
            positive: apiData.kpis.revenueGrowth > 0,
            color: 'from-green-500 to-emerald-600',
            bg: 'bg-emerald-50',
            source: paymentsError ? 'API Failed' : `${payments.length} payments`
          },
          {
            title: 'Total Bookings',
            value: formatNumber(apiData.kpis.totalBookings),
            icon: <Calendar size={24} />,
            change: `${apiData.kpis.bookingGrowth > 0 ? '+' : ''}${formatPercentage(apiData.kpis.bookingGrowth)}`,
            positive: apiData.kpis.bookingGrowth > 0,
            color: 'from-blue-500 to-blue-600',
            bg: 'bg-blue-50',
            source: bookingsError ? 'API Failed' : `${bookings.length} bookings`
          },
          {
            title: 'Total Users',
            value: formatNumber(apiData.kpis.totalUsers),
            icon: <Users size={24} />,
            change: `${apiData.kpis.userGrowth > 0 ? '+' : ''}${formatPercentage(apiData.kpis.userGrowth)}`,
            positive: apiData.kpis.userGrowth > 0,
            color: 'from-purple-500 to-purple-600',
            bg: 'bg-purple-50',
            source: usersError ? 'API Failed' : `${users.length} users`
          }
        ].map((kpi, index) => (
          <div 
            key={index} 
            className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100 hover:shadow-xl transition-all duration-300"
          >
            <div className="flex items-start justify-between mb-4">
              <div className={`p-3 ${kpi.bg} rounded-xl`}>
                <div className={`text-white bg-gradient-to-br ${kpi.color} p-2 rounded-lg`}>
                  {kpi.icon}
                </div>
              </div>
              <div className="flex flex-col items-end gap-1">
                <div className={`flex items-center gap-1 text-sm font-bold ${kpi.positive ? 'text-emerald-600' : 'text-red-600'}`}>
                  {kpi.positive ? <ArrowUpRight size={16} /> : <ArrowDownRight size={16} />}
                  {kpi.change}
                </div>
                <span className="text-xs px-2 py-1 bg-gray-100 rounded-full text-gray-500">
                  {kpi.source}
                </span>
              </div>
            </div>
            <div className="text-2xl font-bold text-gray-900 mb-1">{kpi.value}</div>
            <div className="text-gray-600 text-sm font-medium">{kpi.title}</div>
          </div>
        ))}
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        {/* Revenue Trend Chart */}
        <div className="bg-white rounded-2xl shadow-lg p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-xl font-bold text-gray-900">Revenue Trend</h3>
              <p className="text-gray-600 text-sm">Monthly revenue and bookings</p>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs px-2 py-1 bg-gray-100 rounded-full text-gray-500">
                {paymentsError ? 'API Failed' : `${payments.length} payments`}
              </span>
              <div className="p-3 bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl">
                <LineChart size={20} className="text-blue-600" />
              </div>
            </div>
          </div>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={apiData.revenueData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                <XAxis 
                  dataKey="month" 
                  stroke="#6B7280"
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis 
                  stroke="#6B7280"
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(value) => `$${value / 1000}k`}
                />
                <Tooltip 
                  contentStyle={{ 
                    borderRadius: '8px',
                    border: 'none',
                    boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                    padding: '12px'
                  }}
                  formatter={(value, name) => {
                    if (name === 'revenue') return [formatCurrency(Number(value)), 'Revenue'];
                    if (name === 'bookings') return [value, 'Bookings'];
                    return [value, name];
                  }}
                />
                <Legend />
                <Bar 
                  dataKey="bookings" 
                  name="Bookings"
                  fill="#93C5FD"
                  radius={[4, 4, 0, 0]}
                />
                <Line 
                  type="monotone" 
                  dataKey="revenue" 
                  name="Revenue"
                  stroke="#3B82F6" 
                  strokeWidth={2}
                  dot={{ fill: '#3B82F6', r: 4 }}
                  activeDot={{ r: 6 }}
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* User Growth Chart */}
        <div className="bg-white rounded-2xl shadow-lg p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-xl font-bold text-gray-900">User Growth</h3>
              <p className="text-gray-600 text-sm">New and active users</p>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs px-2 py-1 bg-gray-100 rounded-full text-gray-500">
                {usersError ? 'API Failed' : `${users.length} users`}
              </span>
              <div className="p-3 bg-gradient-to-br from-emerald-50 to-emerald-100 rounded-xl">
                <Users size={20} className="text-emerald-600" />
              </div>
            </div>
          </div>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={apiData.userGrowthData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                <XAxis 
                  dataKey="month" 
                  stroke="#6B7280"
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis 
                  stroke="#6B7280"
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                />
                <Tooltip 
                  contentStyle={{ 
                    borderRadius: '8px',
                    border: 'none',
                    boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                    padding: '12px'
                  }}
                />
                <Legend />
                <Area 
                  type="monotone" 
                  dataKey="newUsers" 
                  name="New Users"
                  stackId="1"
                  stroke="#8B5CF6" 
                  fill="url(#colorNewUsers)" 
                  strokeWidth={2}
                />
                <Area 
                  type="monotone" 
                  dataKey="activeUsers" 
                  name="Active Users"
                  stackId="1"
                  stroke="#10B981" 
                  fill="url(#colorActiveUsers)" 
                  strokeWidth={2}
                />
                <defs>
                  <linearGradient id="colorNewUsers" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#8B5CF6" stopOpacity={0.8}/>
                    <stop offset="95%" stopColor="#8B5CF6" stopOpacity={0.1}/>
                  </linearGradient>
                  <linearGradient id="colorActiveUsers" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10B981" stopOpacity={0.8}/>
                    <stop offset="95%" stopColor="#10B981" stopOpacity={0.1}/>
                  </linearGradient>
                </defs>
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Performance Metrics */}
      <div className="bg-white rounded-2xl shadow-lg p-6 mb-8">
        <h3 className="text-xl font-bold text-gray-900 mb-6">Performance Metrics</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            {
              title: 'Avg Booking Value',
              value: formatCurrency(apiData.kpis.avgBookingValue),
              description: 'Average revenue per booking',
              icon: <DollarSign className="text-emerald-600" size={20} />,
              source: paymentsError ? 'API Failed' : `${completedPayments.length} payments`
            },
            {
              title: 'Booking Success Rate',
              value: formatPercentage(apiData.kpis.bookingSuccessRate),
              description: 'Completed vs total bookings',
              icon: <Target className="text-blue-600" size={20} />,
              source: bookingsError ? 'API Failed' : `${bookings.length} bookings`
            },
            {
              title: 'User Activity Rate',
              value: formatPercentage(apiData.kpis.userActivityRate),
              description: 'Active users percentage',
              icon: <Activity className="text-purple-600" size={20} />,
              source: usersError ? 'API Failed' : `${users.length} users`
            },
            {
              title: 'Vehicle Availability',
              value: formatPercentage(apiData.kpis.vehicleAvailability),
              description: 'Available vehicles percentage',
              icon: <Car className="text-amber-600" size={20} />,
              source: vehiclesError ? 'API Failed' : `${vehicles.length} vehicles`
            }
          ].map((metric, index) => (
            <div key={index} className="p-4 bg-gray-50 rounded-xl">
              <div className="flex items-center gap-3 mb-2">
                <div className="p-2 bg-white rounded-lg">
                  {metric.icon}
                </div>
                <div>
                  <div className="text-lg font-bold text-gray-900">{metric.value}</div>
                  <div className="text-sm text-gray-600">{metric.title}</div>
                </div>
              </div>
              <div className="text-xs text-gray-500 mt-2">{metric.description}</div>
              <div className="text-xs text-gray-400 mt-1">{metric.source}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Analytics;