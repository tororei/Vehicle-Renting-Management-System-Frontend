// src/components/Admin/FinancialManagement.tsx
import React, { useState, useMemo, useEffect } from 'react';
import { 
  DollarSign,
  TrendingUp,
  TrendingDown,
  CreditCard,
  Calendar,
  Filter,
  Search,
  Download,
  RefreshCw,
  BarChart3,
  PieChart,
  FileText,
  Eye,
  MoreVertical,
  ChevronDown,
  CheckCircle,
  Clock,
  XCircle,
  Banknote,
  Wallet,
  Receipt,
  ArrowUpRight,
  ArrowDownRight,
  Users as UsersIcon,
  Car,
  X,
  Loader2,
  AlertCircle,
  Shield
} from 'lucide-react';
import { toast } from 'sonner';
import { 
  useGetUsersQuery,
  useGetBookingsQuery,
  useGetVehiclesQuery,
  type User,
  type Booking,
  type Vehicle
} from '../../Features/api/AdminApi';
import { 
  useGetPaymentsByUserIdQuery,
  useUpdatePaymentStatusMutation,
  type Payment
} from '../../Features/api/paymentsApi';

interface PaymentDetailsModalProps {
  payment: Payment;
  user?: User;
  onClose: () => void;
  onUpdateStatus: (paymentId: string, status: string) => Promise<void>;
}

const PaymentDetailsModal: React.FC<PaymentDetailsModalProps> = ({ 
  payment, 
  user,
  onClose,
  onUpdateStatus 
}) => {
  const [isProcessing, setIsProcessing] = useState(false);
  
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-KE', {
      style: 'currency',
      currency: 'KES',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    if (!dateString) return 'N/A';
    try {
      return new Date(dateString).toLocaleDateString('en-KE', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch {
      return 'Invalid Date';
    }
  };

  const getPaymentStatusBadge = (status: string) => {
    const config = {
      completed: { 
        color: 'bg-emerald-100 text-emerald-800 border-emerald-200', 
        icon: <CheckCircle size={18} /> 
      },
      pending: { 
        color: 'bg-amber-100 text-amber-800 border-amber-200', 
        icon: <Clock size={18} /> 
      },
      failed: { 
        color: 'bg-red-100 text-red-800 border-red-200', 
        icon: <XCircle size={18} /> 
      },
      refunded: { 
        color: 'bg-blue-100 text-blue-800 border-blue-200', 
        icon: <Receipt size={18} /> 
      },
      cancelled: { 
        color: 'bg-gray-100 text-gray-800 border-gray-200', 
        icon: <XCircle size={18} /> 
      }
    }[status] || { 
      color: 'bg-gray-100 text-gray-800 border-gray-200', 
      icon: <MoreVertical size={18} /> 
    };

    return (
      <span className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold border ${config.color}`}>
        {config.icon}
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </span>
    );
  };

  const getPaymentMethodIcon = (method: string) => {
    switch(method?.toLowerCase()) {
      case 'credit_card': return <CreditCard size={20} className="text-blue-600" />;
      case 'mpesa': return <div className="w-5 h-5 bg-green-500 text-white rounded flex items-center justify-center text-xs font-bold">M</div>;
      case 'paypal': return <Banknote size={20} className="text-blue-500" />;
      case 'bank_transfer': return <Wallet size={20} className="text-green-600" />;
      case 'cash': return <DollarSign size={20} className="text-green-600" />;
      case 'paystack': return <div className="w-5 h-5 bg-orange-500 text-white rounded flex items-center justify-center text-xs font-bold">P</div>;
      default: return <CreditCard size={20} className="text-gray-600" />;
    }
  };

  const handleStatusUpdate = async (newStatus: string) => {
    setIsProcessing(true);
    try {
      await onUpdateStatus(payment.payment_id, newStatus);
      toast.success(`Payment status updated to ${newStatus}`);
      onClose();
    } catch (error) {
      toast.error('Failed to update payment status');
    } finally {
      setIsProcessing(false);
    }
  };

  const statusOptions = ['pending', 'completed', 'failed', 'refunded', 'cancelled'];

  return (
    <div 
      className="fixed inset-0 bg-black/70 flex items-center justify-center p-4 z-50 backdrop-blur-sm"
      onClick={onClose}
    >
      <div 
        className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="flex justify-between items-center p-6 border-b border-gray-200 bg-gradient-to-r from-gray-50 to-white">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Payment Details</h2>
            <p className="text-gray-600 mt-1">Admin View - Payment #{payment.payment_id}</p>
          </div>
          <button 
            className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-full transition-colors duration-200"
            onClick={onClose}
          >
            <X size={24} />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Left Column - Payment Information */}
            <div className="space-y-6">
              <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl p-5">
                <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                  <DollarSign size={20} className="text-blue-600" />
                  Payment Information
                </h3>
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-700">Payment ID:</span>
                    <span className="text-xl font-bold text-gray-900">#{payment.payment_id}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-700">Transaction ID:</span>
                    <span className="font-medium text-gray-900">{payment.transaction_id || 'N/A'}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-700">Amount:</span>
                    <span className="text-2xl font-bold text-emerald-700">
                      {formatCurrency(payment.amount)}
                    </span>
                  </div>
                </div>
              </div>

              <div className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-xl p-5">
                <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                  <Calendar size={20} className="text-gray-600" />
                  Payment Dates
                </h3>
                <div className="space-y-2">
                  <div className="flex justify-between items-center py-2 border-b border-gray-200">
                    <span className="text-gray-700">Payment Date:</span>
                    <span className="font-medium text-gray-900">
                      {formatDate(payment.payment_date)}
                    </span>
                  </div>
                  {payment.created_at && (
                    <div className="flex justify-between items-center py-2 border-b border-gray-200">
                      <span className="text-gray-700">Created:</span>
                      <span className="font-medium text-gray-900">
                        {formatDate(payment.created_at)}
                      </span>
                    </div>
                  )}
                  {payment.updated_at && (
                    <div className="flex justify-between items-center py-2">
                      <span className="text-gray-700">Last Updated:</span>
                      <span className="font-medium text-gray-900">
                        {formatDate(payment.updated_at)}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Right Column - Status & Methods */}
            <div className="space-y-6">
              <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-xl p-5">
                <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                  <Shield size={20} className="text-purple-600" />
                  Payment Configuration
                </h3>
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-700">Payment Method:</span>
                    <div className="flex items-center gap-2">
                      {getPaymentMethodIcon(payment.payment_method)}
                      <span className="font-medium text-gray-900 capitalize">
                        {payment.payment_method?.replace('_', ' ') || 'N/A'}
                      </span>
                    </div>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-700">Currency:</span>
                    <span className="font-medium text-gray-900">KES</span>
                  </div>
                </div>
              </div>

              <div className="bg-gradient-to-br from-emerald-50 to-emerald-100 rounded-xl p-5">
                <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                  <CheckCircle size={20} className="text-emerald-600" />
                  Payment Status
                </h3>
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-700">Current Status:</span>
                    <div className="scale-105">
                      {getPaymentStatusBadge(payment.payment_status)}
                    </div>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Update Status:
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {statusOptions.map((status) => (
                        <button
                          key={status}
                          onClick={() => handleStatusUpdate(status)}
                          disabled={isProcessing || payment.payment_status === status}
                          className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                            payment.payment_status === status
                              ? status === 'completed' 
                                ? 'bg-emerald-600 text-white'
                                : status === 'pending'
                                ? 'bg-amber-600 text-white'
                                : status === 'failed'
                                ? 'bg-red-600 text-white'
                                : status === 'refunded'
                                ? 'bg-blue-600 text-white'
                                : 'bg-gray-600 text-white'
                              : 'bg-gray-100 text-gray-700 hover:bg-gray-200 disabled:opacity-50'
                          }`}
                        >
                          {status.charAt(0).toUpperCase() + status.slice(1)}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Customer Information */}
          {user && (
            <div className="mt-6 bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl p-5">
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                <UsersIcon size={20} className="text-blue-600" />
                Customer Information
              </h3>
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center text-white font-bold">
                    {user.first_name?.[0]}{user.last_name?.[0]}
                  </div>
                  <div>
                    <h4 className="font-bold text-gray-900">
                      {user.first_name} {user.last_name}
                    </h4>
                    <p className="text-sm text-gray-600">{user.email}</p>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div>
                    <span className="text-gray-600">User ID:</span>
                    <span className="font-medium text-gray-900 ml-2">#{user.user_id}</span>
                  </div>
                  <div>
                    <span className="text-gray-600">Phone:</span>
                    <span className="font-medium text-gray-900 ml-2">
                      {user.contact_phone || 'N/A'}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const FinancialManagement: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [dateRange, setDateRange] = useState({ start: '', end: '' });
  const [selectedPayment, setSelectedPayment] = useState<Payment | null>(null);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [isExporting, setIsExporting] = useState(false);

  // Fetch all users first
  const { 
    data: users = [], 
    isLoading: usersLoading,
    error: usersError 
  } = useGetUsersQuery();

  const { 
    data: bookings = [], 
    isLoading: bookingsLoading,
    error: bookingsError 
  } = useGetBookingsQuery();

  const { 
    data: vehicles = [], 
    isLoading: vehiclesLoading,
    error: vehiclesError 
  } = useGetVehiclesQuery();

  const [updatePaymentStatus] = useUpdatePaymentStatusMutation();

  // State to store all payments from all users
  const [allPayments, setAllPayments] = useState<Payment[]>([]);
  const [loadingPayments, setLoadingPayments] = useState(true);

  // Fetch payments for all users
  useEffect(() => {
    const fetchAllPayments = async () => {
      setLoadingPayments(true);
      try {
        const paymentsPromises = users.map(user => 
          fetch(`http://localhost:3000/api/payments/user/${user.user_id}`, {
            headers: {
              'Authorization': `Bearer ${localStorage.getItem('authToken')}`,
              'Content-Type': 'application/json'
            }
          })
          .then(res => {
            if (!res.ok) {
              console.log(`No payments for user ${user.user_id}`);
              return [];
            }
            return res.json();
          })
          .then(data => {
            const payments = data?.data || data || [];
            return payments.map((payment: Payment) => ({
              ...payment,
              user_id: user.user_id,
              user_name: `${user.first_name} ${user.last_name}`,
              user_email: user.email
            }));
          })
          .catch(error => {
            console.error(`Error fetching payments for user ${user.user_id}:`, error);
            return [];
          })
        );

        const allResults = await Promise.all(paymentsPromises);
        const combinedPayments = allResults.flat();
        setAllPayments(combinedPayments);
        
        console.log('All payments loaded:', {
          totalUsers: users.length,
          totalPayments: combinedPayments.length,
          payments: combinedPayments.map(p => ({
            id: p.payment_id,
            user: p.user_name,
            amount: p.amount,
            status: p.payment_status
          }))
        });

      } catch (error) {
        console.error('Error fetching all payments:', error);
        toast.error('Failed to load payment data');
      } finally {
        setLoadingPayments(false);
      }
    };

    if (users.length > 0) {
      fetchAllPayments();
    }
  }, [users]);

  // Create lookup objects
  const usersLookup = useMemo(() => {
    return users.reduce((acc: Record<number, User>, user) => {
      acc[user.user_id] = user;
      return acc;
    }, {});
  }, [users]);

  const bookingsLookup = useMemo(() => {
    return bookings.reduce((acc: Record<number, Booking>, booking) => {
      acc[parseInt(booking.booking_id)] = booking;
      return acc;
    }, {});
  }, [bookings]);

  // Calculate statistics
  const stats = useMemo(() => {
    const completedPayments = allPayments.filter(p => p.payment_status === 'completed');
    const pendingPayments = allPayments.filter(p => p.payment_status === 'pending');
    const failedPayments = allPayments.filter(p => p.payment_status === 'failed');
    
    const totalRevenue = completedPayments.reduce((sum, p) => sum + p.amount, 0);
    const averageRevenue = completedPayments.length > 0 ? totalRevenue / completedPayments.length : 0;

    // Monthly revenue calculation
    const monthlyRevenue = Array.from({ length: 6 }, (_, i) => {
      const date = new Date();
      date.setMonth(date.getMonth() - i);
      const monthPayments = allPayments.filter(p => {
        const paymentDate = new Date(p.payment_date);
        return paymentDate.getMonth() === date.getMonth() && 
               paymentDate.getFullYear() === date.getFullYear() &&
               p.payment_status === 'completed';
      });
      const revenue = monthPayments.reduce((sum, p) => sum + p.amount, 0);
      return {
        month: date.toLocaleDateString('en-US', { month: 'short' }),
        revenue,
        count: monthPayments.length
      };
    }).reverse();

    // Payment methods breakdown
    const paymentMethods = allPayments.reduce((acc: Record<string, number>, p) => {
      const method = p.payment_method?.toLowerCase() || 'unknown';
      acc[method] = (acc[method] || 0) + 1;
      return acc;
    }, {});

    // Top customers by spending
    const customerSpending = allPayments
      .filter(p => p.payment_status === 'completed')
      .reduce((acc: Record<number, number>, p) => {
        if (p.user_id) {
          acc[p.user_id] = (acc[p.user_id] || 0) + p.amount;
        }
        return acc;
      }, {});

    const topCustomerId = Object.entries(customerSpending)
      .sort(([,a], [,b]) => b - a)[0]?.[0];
    
    const topCustomer = topCustomerId ? usersLookup[parseInt(topCustomerId)] : null;

    return {
      totalRevenue,
      averageRevenue,
      completedPayments: completedPayments.length,
      pendingPayments: pendingPayments.length,
      failedPayments: failedPayments.length,
      totalTransactions: allPayments.length,
      monthlyRevenue,
      paymentMethods,
      topCustomer: topCustomer ? `${topCustomer.first_name} ${topCustomer.last_name}` : 'N/A',
      topCustomerAmount: topCustomerId ? customerSpending[parseInt(topCustomerId)] : 0
    };
  }, [allPayments, usersLookup]);

  // Filter payments
  const filteredPayments = useMemo(() => {
    return allPayments.filter(payment => {
      const searchLower = searchTerm.toLowerCase();
      const matchesSearch = 
        payment.payment_id.toString().includes(searchTerm) ||
        payment.transaction_id?.toLowerCase().includes(searchLower) ||
        (payment as any).user_name?.toLowerCase().includes(searchLower) ||
        (payment as any).user_email?.toLowerCase().includes(searchLower);
      
      const matchesStatus = statusFilter === 'all' || payment.payment_status === statusFilter;
      
      let matchesDateRange = true;
      if (dateRange.start || dateRange.end) {
        const paymentDate = new Date(payment.payment_date);
        if (dateRange.start) {
          const startDate = new Date(dateRange.start);
          if (paymentDate < startDate) matchesDateRange = false;
        }
        if (dateRange.end) {
          const endDate = new Date(dateRange.end);
          endDate.setHours(23, 59, 59, 999);
          if (paymentDate > endDate) matchesDateRange = false;
        }
      }
      
      return matchesSearch && matchesStatus && matchesDateRange;
    }).sort((a, b) => new Date(b.payment_date).getTime() - new Date(a.payment_date).getTime());
  }, [allPayments, searchTerm, statusFilter, dateRange]);

  const handleRefresh = async () => {
    window.location.reload();
  };

  const handleExport = async () => {
    if (filteredPayments.length === 0) {
      toast.error('No data to export');
      return;
    }

    setIsExporting(true);
    try {
      const exportData = {
        generatedAt: new Date().toISOString(),
        stats,
        payments: filteredPayments.map(payment => ({
          payment_id: payment.payment_id,
          user_id: payment.user_id,
          user_name: (payment as any).user_name || 'Unknown',
          user_email: (payment as any).user_email || 'N/A',
          amount: payment.amount,
          payment_method: payment.payment_method,
          payment_status: payment.payment_status,
          transaction_id: payment.transaction_id,
          payment_date: payment.payment_date,
          booking_id: payment.booking_id
        }))
      };

      const csvContent = [
        ['Payment ID', 'Customer Name', 'Email', 'Amount', 'Method', 'Status', 'Transaction ID', 'Payment Date', 'Booking ID'],
        ...exportData.payments.map(p => [
          p.payment_id,
          p.user_name,
          p.user_email,
          `KES ${p.amount.toLocaleString()}`,
          p.payment_method,
          p.payment_status,
          p.transaction_id || 'N/A',
          new Date(p.payment_date).toLocaleDateString(),
          p.booking_id || 'N/A'
        ])
      ].map(row => row.join(',')).join('\n');

      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      
      a.href = url;
      a.download = `admin-payments-${new Date().toISOString().split('T')[0]}.csv`;
      a.click();
      
      URL.revokeObjectURL(url);
      toast.success(`Exported ${exportData.payments.length} payments`);
    } catch (error) {
      toast.error('Failed to export payments');
    } finally {
      setIsExporting(false);
    }
  };

  const handleUpdatePaymentStatus = async (paymentId: string, status: string) => {
    try {
      await updatePaymentStatus({ 
        paymentId, 
        status: status as any,
        transaction_id: `ADMIN_${Date.now()}`
      }).unwrap();
      toast.success(`Payment ${paymentId} status updated to ${status}`);
      
      // Update local state
      setAllPayments(prev => prev.map(p => 
        p.payment_id === paymentId 
          ? { ...p, payment_status: status, updated_at: new Date().toISOString() }
          : p
      ));
    } catch (error: any) {
      toast.error(error?.data?.message || 'Failed to update payment status');
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-KE', {
      style: 'currency',
      currency: 'KES',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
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

  const getPaymentStatusBadge = (status: string) => {
    const config = {
      completed: { 
        color: 'bg-emerald-100 text-emerald-800 border-emerald-200', 
        icon: <CheckCircle size={14} /> 
      },
      pending: { 
        color: 'bg-amber-100 text-amber-800 border-amber-200', 
        icon: <Clock size={14} /> 
      },
      failed: { 
        color: 'bg-red-100 text-red-800 border-red-200', 
        icon: <XCircle size={14} /> 
      },
      refunded: { 
        color: 'bg-blue-100 text-blue-800 border-blue-200', 
        icon: <Receipt size={14} /> 
      },
      cancelled: { 
        color: 'bg-gray-100 text-gray-800 border-gray-200', 
        icon: <XCircle size={14} /> 
      }
    }[status] || { 
      color: 'bg-gray-100 text-gray-800 border-gray-200', 
      icon: <MoreVertical size={14} /> 
    };

    return (
      <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border ${config.color}`}>
        {config.icon}
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </span>
    );
  };

  const getPaymentMethodIcon = (method: string) => {
    switch(method?.toLowerCase()) {
      case 'credit_card': return <CreditCard size={16} className="text-blue-600" />;
      case 'mpesa': return <div className="w-4 h-4 bg-green-500 text-white rounded flex items-center justify-center text-xs font-bold">M</div>;
      case 'paypal': return <Banknote size={16} className="text-blue-500" />;
      case 'bank_transfer': return <Wallet size={16} className="text-green-600" />;
      case 'cash': return <DollarSign size={16} className="text-green-600" />;
      case 'paystack': return <div className="w-4 h-4 bg-orange-500 text-white rounded flex items-center justify-center text-xs font-bold">P</div>;
      default: return <CreditCard size={16} className="text-gray-600" />;
    }
  };

  const handleViewPayment = (payment: Payment) => {
    setSelectedPayment(payment);
    setSelectedUser(usersLookup[payment.user_id]);
  };

  const isLoading = loadingPayments || usersLoading || bookingsLoading || vehiclesLoading;
  const error = usersError || bookingsError || vehiclesError;

  if (error) {
    return (
      <div className="text-center bg-white rounded-2xl shadow-lg p-8 max-w-2xl mx-auto my-8">
        <div className="inline-flex items-center justify-center w-16 h-16 bg-red-100 rounded-full text-red-600 mb-4">
          <AlertCircle size={32} />
        </div>
        <h3 className="text-2xl font-bold text-red-700 mb-4">Error Loading Data</h3>
        <p className="text-gray-700 mb-6">Failed to load financial data. Please check your connection.</p>
        <button 
          onClick={handleRefresh}
          className="inline-flex items-center gap-3 px-6 py-3 bg-blue-600 text-white font-semibold rounded-xl hover:bg-blue-700 transition-colors"
        >
          <RefreshCw size={18} />
          Retry Loading
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-4 md:p-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6 mb-8">
        <div>
          <h1 className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-emerald-600 to-emerald-800 bg-clip-text text-transparent">
            Financial Management
          </h1>
          <p className="text-gray-600 mt-2">Track and manage all payment transactions</p>
        </div>
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 w-full lg:w-auto">
          <div className="relative w-full sm:w-64">
            <Search size={20} className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search payments..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-xl bg-white focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100 outline-none transition-all duration-200"
            />
          </div>
          <div className="flex items-center gap-3">
            <button 
              onClick={handleExport}
              disabled={isExporting || filteredPayments.length === 0}
              className="inline-flex items-center gap-3 px-6 py-3 bg-gradient-to-r from-emerald-600 to-emerald-700 text-white font-semibold rounded-xl hover:from-emerald-700 hover:to-emerald-800 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isExporting ? (
                <>
                  <Loader2 size={18} className="animate-spin" />
                  Exporting...
                </>
              ) : (
                <>
                  <Download size={18} />
                  Export CSV
                </>
              )}
            </button>
            <button 
              onClick={handleRefresh}
              disabled={isLoading}
              className="inline-flex items-center gap-3 px-6 py-3 bg-gradient-to-r from-blue-600 to-blue-700 text-white font-semibold rounded-xl hover:from-blue-700 hover:to-blue-800 transition-all duration-200 disabled:opacity-50"
            >
              <RefreshCw size={18} className={isLoading ? 'animate-spin' : ''} />
              {isLoading ? 'Loading...' : 'Refresh'}
            </button>
          </div>
        </div>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {/* Total Revenue */}
        <div className="bg-white rounded-2xl shadow-xl p-6 border-l-8 border-emerald-500 transform hover:-translate-y-1 transition-transform duration-300">
          <div className="flex items-center justify-between mb-6">
            <div className="p-4 bg-emerald-100 rounded-2xl">
              <DollarSign size={28} className="text-emerald-600" />
            </div>
            <div className="flex items-center gap-2 text-sm font-semibold text-emerald-600">
              <ArrowUpRight size={18} />
              {stats.completedPayments > 0 ? 'Active' : 'No Data'}
            </div>
          </div>
          <h3 className="text-3xl font-bold text-gray-900 mb-2">{formatCurrency(stats.totalRevenue)}</h3>
          <p className="text-gray-600 font-medium">Total Revenue</p>
          <div className="mt-4 text-sm text-emerald-600 font-medium">
            From {stats.completedPayments} completed payments
          </div>
        </div>

        {/* Completed Payments */}
        <div className="bg-white rounded-2xl shadow-xl p-6 border-l-8 border-green-500 transform hover:-translate-y-1 transition-transform duration-300">
          <div className="flex items-center justify-between mb-6">
            <div className="p-4 bg-green-100 rounded-2xl">
              <CheckCircle size={28} className="text-green-600" />
            </div>
          </div>
          <h3 className="text-3xl font-bold text-gray-900 mb-2">{stats.completedPayments}</h3>
          <p className="text-gray-600 font-medium">Completed Payments</p>
          <div className="mt-4 text-sm text-green-600 font-medium">
            Successfully processed
          </div>
        </div>

        {/* Pending Payments */}
        <div className="bg-white rounded-2xl shadow-xl p-6 border-l-8 border-amber-500 transform hover:-translate-y-1 transition-transform duration-300">
          <div className="flex items-center justify-between mb-6">
            <div className="p-4 bg-amber-100 rounded-2xl">
              <Clock size={28} className="text-amber-600" />
            </div>
          </div>
          <h3 className="text-3xl font-bold text-gray-900 mb-2">{stats.pendingPayments}</h3>
          <p className="text-gray-600 font-medium">Pending Payments</p>
          <div className="mt-4 text-sm text-amber-600 font-medium">
            Awaiting processing
          </div>
        </div>

        {/* Total Transactions */}
        <div className="bg-white rounded-2xl shadow-xl p-6 border-l-8 border-blue-500 transform hover:-translate-y-1 transition-transform duration-300">
          <div className="flex items-center justify-between mb-6">
            <div className="p-4 bg-blue-100 rounded-2xl">
              <Receipt size={28} className="text-blue-600" />
            </div>
          </div>
          <h3 className="text-3xl font-bold text-gray-900 mb-2">{stats.totalTransactions}</h3>
          <p className="text-gray-600 font-medium">Total Transactions</p>
          <div className="mt-4 text-sm text-blue-600 font-medium">
            All payment records
          </div>
        </div>
      </div>

      {/* Charts & Filters Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        {/* Revenue Chart */}
        <div className="lg:col-span-2 bg-white rounded-2xl shadow-xl p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-xl font-bold text-gray-900">Revenue Overview</h3>
              <p className="text-gray-600">Last 6 months revenue trend</p>
            </div>
            <div className="p-3 bg-emerald-100 rounded-xl">
              <BarChart3 size={24} className="text-emerald-600" />
            </div>
          </div>
          {stats.monthlyRevenue.length > 0 ? (
            <div className="space-y-4">
              {stats.monthlyRevenue.map((item, index) => (
                <div key={index} className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-gray-700 w-12">{item.month}</span>
                  <div className="flex-1 mx-4">
                    <div className="relative h-4 bg-gray-200 rounded-full overflow-hidden">
                      <div 
                        className="absolute top-0 left-0 h-full bg-gradient-to-r from-emerald-400 to-emerald-600 rounded-full"
                        style={{ width: `${(item.revenue / (Math.max(...stats.monthlyRevenue.map(m => m.revenue)) || 1)) * 100}%` }}
                      ></div>
                    </div>
                  </div>
                  <div className="text-right min-w-[120px]">
                    <div className="text-base font-bold text-gray-900">{formatCurrency(item.revenue)}</div>
                    <div className="text-xs text-gray-500">{item.count} payments</div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-gray-500">
              No revenue data available
            </div>
          )}
        </div>

        {/* Filters Panel */}
        <div className="bg-white rounded-2xl shadow-xl p-6">
          <h3 className="text-xl font-bold text-gray-900 mb-6">Filters</h3>
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Status Filter
              </label>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-xl bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-100 outline-none"
              >
                <option value="all">All Status</option>
                <option value="completed">Completed</option>
                <option value="pending">Pending</option>
                <option value="failed">Failed</option>
                <option value="refunded">Refunded</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Date Range
              </label>
              <div className="space-y-3">
                <input
                  type="date"
                  value={dateRange.start}
                  onChange={(e) => setDateRange(prev => ({ ...prev, start: e.target.value }))}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-100 outline-none"
                  placeholder="Start date"
                />
                <input
                  type="date"
                  value={dateRange.end}
                  onChange={(e) => setDateRange(prev => ({ ...prev, end: e.target.value }))}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-100 outline-none"
                  placeholder="End date"
                  min={dateRange.start}
                />
              </div>
            </div>

            <div className="pt-4 border-t border-gray-200">
              <button
                onClick={() => {
                  setSearchTerm('');
                  setStatusFilter('all');
                  setDateRange({ start: '', end: '' });
                }}
                className="w-full px-4 py-3 bg-gray-600 text-white font-semibold rounded-xl hover:bg-gray-700 transition-colors"
              >
                Clear All Filters
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Payments Table */}
      <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
        <div className="p-6 border-b border-gray-200 bg-gradient-to-r from-gray-50 to-white">
          <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
            <div>
              <h3 className="text-xl font-bold text-gray-900">All Payments</h3>
              <p className="text-gray-600 text-sm">
                {filteredPayments.length} payment{filteredPayments.length !== 1 ? 's' : ''} found
              </p>
            </div>
            <div className="text-sm text-gray-600">
              Showing {Math.min(filteredPayments.length, 10)} of {filteredPayments.length}
            </div>
          </div>
        </div>

        {isLoading ? (
          <div className="p-12 text-center">
            <div className="w-12 h-12 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-gray-600">Loading payment data...</p>
          </div>
        ) : filteredPayments.length === 0 ? (
          <div className="text-center py-16 px-4">
            <div className="inline-flex items-center justify-center w-20 h-20 bg-gray-100 rounded-full text-gray-400 mb-6">
              <Receipt size={32} />
            </div>
            <h4 className="text-2xl font-bold text-gray-900 mb-3">No Payments Found</h4>
            <p className="text-gray-600 max-w-md mx-auto mb-6">
              {searchTerm || statusFilter !== 'all' || dateRange.start || dateRange.end
                ? 'Try adjusting your search terms or filters'
                : 'No payment records available'}
            </p>
            <button 
              onClick={() => {
                setSearchTerm('');
                setStatusFilter('all');
                setDateRange({ start: '', end: '' });
              }}
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition-colors"
            >
              Clear Filters
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1000px]">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Payment Details</th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Customer</th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Amount</th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Date</th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Status</th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {filteredPayments.slice(0, 10).map((payment) => (
                  <tr key={payment.payment_id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-4">
                        <div className="p-3 bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl">
                          {getPaymentMethodIcon(payment.payment_method)}
                        </div>
                        <div>
                          <div className="font-bold text-gray-900">#{payment.payment_id}</div>
                          {payment.transaction_id && (
                            <div className="text-sm text-gray-500 font-mono mt-1">{payment.transaction_id}</div>
                          )}
                          <div className="text-sm text-gray-600 mt-1 capitalize">
                            {payment.payment_method?.replace('_', ' ')}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      {usersLookup[payment.user_id] ? (
                        <div>
                          <div className="font-semibold text-gray-900">
                            {usersLookup[payment.user_id].first_name} {usersLookup[payment.user_id].last_name}
                          </div>
                          <div className="text-sm text-gray-600 mt-1">{usersLookup[payment.user_id].email}</div>
                          <div className="text-xs text-gray-500 mt-1">ID: #{payment.user_id}</div>
                        </div>
                      ) : (
                        <div className="text-gray-500 italic">Customer not found</div>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-xl font-bold text-emerald-700">{formatCurrency(payment.amount)}</div>
                      {payment.booking_id && (
                        <div className="text-sm text-gray-600 mt-1">
                          Booking: #{payment.booking_id}
                        </div>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <div className="font-medium text-gray-900">{formatDate(payment.payment_date)}</div>
                      <div className="text-sm text-gray-500 mt-1">
                        {new Date(payment.payment_date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="transform scale-110">
                        {getPaymentStatusBadge(payment.payment_status)}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleViewPayment(payment)}
                          className="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-blue-600 to-blue-700 text-white font-medium rounded-lg hover:from-blue-700 hover:to-blue-800 transition-all shadow-sm hover:shadow"
                        >
                          <Eye size={14} />
                          View
                        </button>
                        {/* REMOVED THE COMPLETE BUTTON */}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {filteredPayments.length > 0 && filteredPayments.length > 10 && (
          <div className="flex justify-center items-center p-6 border-t border-gray-200">
            <button className="px-5 py-2.5 border border-gray-300 text-gray-700 font-medium rounded-lg hover:bg-gray-50 transition-colors">
              Load More Payments
            </button>
          </div>
        )}
      </div>

      {/* Payment Details Modal */}
      {selectedPayment && (
        <PaymentDetailsModal
          payment={selectedPayment}
          user={selectedUser || undefined}
          onClose={() => {
            setSelectedPayment(null);
            setSelectedUser(null);
          }}
          onUpdateStatus={handleUpdatePaymentStatus}
        />
      )}
    </div>
  );
};

export default FinancialManagement;