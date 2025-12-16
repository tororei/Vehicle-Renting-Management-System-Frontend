import React, { useState, useEffect } from 'react';
import { 
  CreditCard, 
  CheckCircle,
  Download,
  Shield,
  AlertCircle,
  RefreshCw,
  FileText,
  Clock,
  XCircle,
  FileDown
} from 'lucide-react';
import { useSelector } from 'react-redux';
import { toast } from 'sonner';
import type { RootState } from '../../../Types/Types';
import { 
  useGetPaymentsByUserIdQuery,
  type Payment as ApiPayment
} from '../../../Features/api/paymentsApi';

interface BookingInfo {
  booking_id: string;
  booking_date: string;
  return_date: string;
  total_amount?: number;
  booking_status?: string;
  vehicle?: {
    vehicle_specification?: {
      manufacturer: string;
      model: string;
      year?: number;
      images?: {
        image1?: string;
        image2?: string;
        image3?: string;
      };
    };
  };
}

interface Payment extends ApiPayment {
  booking?: BookingInfo;
  transaction_reference?: string;
  currency?: string;
}

const PaymentsTab: React.FC = () => {
  const user = useSelector((state: RootState) => state.auth.user);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [lastRefreshTime, setLastRefreshTime] = useState<Date | null>(null);
  const [downloadingReceipts, setDownloadingReceipts] = useState<Record<string, boolean>>({});
  
  const userId = user?.user_id?.toString() || '';
  
  const { 
    data: payments = [], 
    isLoading, 
    error: fetchError,
    refetch 
  } = useGetPaymentsByUserIdQuery(userId, {
    skip: !userId,
    refetchOnMountOrArgChange: true,
    pollingInterval: 60000,
  });

  const handleRefresh = async () => {
    setIsRefreshing(true);
    try {
      await refetch();
      setLastRefreshTime(new Date());
      toast.success('Payment data refreshed');
    } catch (error) {
      console.error('Error refreshing payments:', error);
      toast.error('Failed to refresh payment data');
    } finally {
      setIsRefreshing(false);
    }
  };

  const generateWordDocumentReceipt = (payment: Payment) => {
    const receiptHTML = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="UTF-8">
        <title>TORGIDS Receipt - ${payment.payment_id}</title>
        <link href="https://cdn.jsdelivr.net/npm/tailwindcss@2.2.19/dist/tailwind.min.css" rel="stylesheet">
        <style>
          @media print {
            body { 
              -webkit-print-color-adjust: exact !important;
              print-color-adjust: exact !important;
            }
            .break-before { page-break-before: always; }
            .break-after { page-break-after: always; }
            .break-inside { page-break-inside: avoid; }
          }
        </style>
      </head>
      <body class="font-sans bg-white">
        <div class="container mx-auto p-8 max-w-4xl">
          <!-- Header -->
          <div class="text-center border-b-2 border-double border-purple-600 pb-6 mb-8">
            <h1 class="text-3xl font-bold text-purple-700 mb-2">TORGIDS CAR RENTAL</h1>
            <h2 class="text-xl font-bold text-gray-800 mb-4">OFFICIAL PAYMENT RECEIPT</h2>
            <div class="flex justify-center space-x-8 text-sm">
              <div>
                <span class="font-bold">Receipt ID:</span>
                <span class="ml-2">${payment.payment_id}</span>
              </div>
              <div>
                <span class="font-bold">Date:</span>
                <span class="ml-2">${new Date().toLocaleDateString('en-KE')}</span>
              </div>
            </div>
          </div>

          <!-- Company Info -->
          <div class="grid grid-cols-2 gap-8 mb-8">
            <div>
              <h3 class="text-lg font-bold text-purple-600 mb-2">TORGIDS CAR RENTAL LTD</h3>
              <p class="text-sm text-gray-600">Nairobi, Kenya</p>
              <p class="text-sm text-gray-600">Email: receipts@torgids.com</p>
              <p class="text-sm text-gray-600">Phone: 0700 000 000</p>
              <p class="text-sm text-gray-600">Website: www.torgids.com</p>
            </div>
            <div class="text-right">
              <h3 class="text-lg font-bold text-purple-600 mb-2">RECEIPT</h3>
              <p class="text-sm text-gray-600">Receipt No: ${payment.payment_id}</p>
              <p class="text-sm text-gray-600">Issued: ${new Date().toLocaleString('en-KE')}</p>
            </div>
          </div>

          <!-- Customer Details -->
          <div class="mb-8">
            <h4 class="text-lg font-bold text-gray-700 mb-4 border-b pb-2">CUSTOMER INFORMATION</h4>
            <div class="grid grid-cols-2 gap-4">
              <div>
                <p><span class="font-medium">Name:</span> ${user?.first_name || ''} ${user?.last_name || ''}</p>
                <p><span class="font-medium">Email:</span> ${user?.email || ''}</p>
                <p><span class="font-medium">Customer ID:</span> ${user?.user_id || ''}</p>
              </div>
              <div>
                <p><span class="font-medium">Phone:</span> ${user?.contact_phone || 'N/A'}</p>
                <p><span class="font-medium">Address:</span> Nairobi, Kenya</p>
              </div>
            </div>
          </div>

          <!-- Payment Details -->
          <div class="mb-8">
            <h4 class="text-lg font-bold text-gray-700 mb-4 border-b pb-2">PAYMENT DETAILS</h4>
            <div class="overflow-x-auto">
              <table class="w-full border-collapse border border-gray-300">
                <thead>
                  <tr class="bg-gray-100">
                    <th class="border border-gray-300 p-3 text-left">Description</th>
                    <th class="border border-gray-300 p-3 text-left">Details</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td class="border border-gray-300 p-3 font-medium">Transaction ID</td>
                    <td class="border border-gray-300 p-3">${payment.transaction_id || payment.payment_id}</td>
                  </tr>
                  <tr class="bg-gray-50">
                    <td class="border border-gray-300 p-3 font-medium">Reference</td>
                    <td class="border border-gray-300 p-3">${payment.transaction_reference || 'N/A'}</td>
                  </tr>
                  <tr>
                    <td class="border border-gray-300 p-3 font-medium">Payment Method</td>
                    <td class="border border-gray-300 p-3">${getPaymentMethodLabel(payment.payment_method)}</td>
                  </tr>
                  <tr class="bg-gray-50">
                    <td class="border border-gray-300 p-3 font-medium">Status</td>
                    <td class="border border-gray-300 p-3">
                      <span class="px-3 py-1 rounded-full text-sm font-medium 
                        ${payment.payment_status.toLowerCase() === 'completed' ? 'bg-green-100 text-green-800 border border-green-200' : 
                          payment.payment_status.toLowerCase() === 'pending' ? 'bg-yellow-100 text-yellow-800 border border-yellow-200' : 
                          'bg-red-100 text-red-800 border border-red-200'}">
                        ${payment.payment_status}
                      </span>
                    </td>
                  </tr>
                  <tr>
                    <td class="border border-gray-300 p-3 font-medium">Payment Date</td>
                    <td class="border border-gray-300 p-3">${formatDate(payment.payment_date)}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <!-- Amount Section -->
          <div class="mb-8">
            <div class="flex justify-end">
              <div class="w-64">
                <div class="bg-purple-50 p-4 border border-purple-200 rounded-lg">
                  <div class="flex justify-between items-center mb-2">
                    <span class="font-medium">Amount Paid:</span>
                    <span class="text-lg font-bold">${formatCurrency(payment.amount, payment.currency || 'KES')}</span>
                  </div>
                  <div class="text-xs text-gray-600 text-center">
                    This amount includes all applicable taxes and fees
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Booking Details -->
          ${payment.booking_id ? `
          <div class="mb-8">
            <h4 class="text-lg font-bold text-gray-700 mb-4 border-b pb-2">BOOKING INFORMATION</h4>
            <div class="grid grid-cols-2 gap-4">
              ${payment.booking?.booking_date ? `
              <div>
                <p><span class="font-medium">Booking Date:</span> ${formatDate(payment.booking.booking_date).split(',')[0]}</p>
              </div>
              ` : ''}
              ${payment.booking?.vehicle?.vehicle_specification?.manufacturer ? `
              <div>
                <p><span class="font-medium">Vehicle:</span> ${payment.booking.vehicle.vehicle_specification.manufacturer} ${payment.booking.vehicle.vehicle_specification.model}</p>
              </div>
              ` : ''}
              <div>
                <p><span class="font-medium">Booking ID:</span> ${payment.booking_id}</p>
              </div>
            </div>
          </div>
          ` : ''}

          <!-- Footer -->
          <div class="mt-12 pt-8 border-t border-gray-300">
            <div class="text-center text-sm text-gray-600 space-y-2">
              <p>This is an official payment confirmation from TORGIDS Car Rental Ltd.</p>
              <p>Please retain this receipt for your records and for any inquiries.</p>
              <p>For customer support: support@torgids.com | 0700 000 000</p>
              <p class="text-xs mt-4">Generated on: ${new Date().toLocaleString('en-KE')}</p>
            </div>
          </div>

          <!-- Watermark -->
          <div class="fixed inset-0 flex items-center justify-center pointer-events-none -z-10 opacity-10">
            <div class="transform -rotate-45 text-9xl font-bold text-purple-300">PAID</div>
          </div>
        </div>
      </body>
      </html>
    `;
    
    return receiptHTML;
  };

  const handleDownloadReceipt = async (payment: Payment) => {
    try {
      setDownloadingReceipts(prev => ({ ...prev, [payment.payment_id]: true }));
      const token = localStorage.getItem('authToken');
      
      if (!token) {
        toast.error('Please login to download receipt');
        return;
      }

      toast.loading('Generating receipt...');

      // First try backend endpoint
      try {
        const response = await fetch(`http://localhost:3000/api/payments/${payment.payment_id}/receipt`, {
          headers: {
            'Authorization': `Bearer ${token}`,
          },
        });

        if (response.ok) {
          const contentType = response.headers.get('content-type');
          
          if (contentType && contentType.includes('application/pdf')) {
            const blob = await response.blob();
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `TORGIDS-Receipt-${payment.payment_id}.pdf`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            window.URL.revokeObjectURL(url);

            toast.success('Receipt downloaded!');
            return;
          }
        }
      } catch (error) {
        console.log('Backend receipt endpoint unavailable, generating Word document...');
      }

      // Generate Word document receipt
      const receiptHTML = generateWordDocumentReceipt(payment);
      
      // Create blob with HTML content
      const blob = new Blob([receiptHTML], { type: 'text/html' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      
      // Save as .doc file
      a.download = `TORGIDS-Receipt-${payment.payment_id}.doc`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);

      toast.success('Receipt downloaded as Word document!');
      
    } catch (error: any) {
      console.error('Error downloading receipt:', error);
      toast.error('Failed to generate receipt');
    } finally {
      toast.dismiss();
      setDownloadingReceipts(prev => ({ ...prev, [payment.payment_id]: false }));
    }
  };

  const handleExportStatement = async () => {
    try {
      const token = localStorage.getItem('authToken');
      if (!token || !user?.user_id) {
        toast.error('Please login to export statement');
        return;
      }

      toast.loading('Generating statement...');
      
      // Generate Word document statement
      const statementHTML = `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="UTF-8">
          <title>TORGIDS Payment Statement</title>
          <link href="https://cdn.jsdelivr.net/npm/tailwindcss@2.2.19/dist/tailwind.min.css" rel="stylesheet">
        </head>
        <body class="font-sans bg-white">
          <div class="container mx-auto p-8 max-w-4xl">
            <!-- Header -->
            <div class="text-center border-b-2 border-double border-purple-600 pb-6 mb-8">
              <h1 class="text-3xl font-bold text-purple-700 mb-2">TORGIDS CAR RENTAL</h1>
              <h2 class="text-xl font-bold text-gray-800 mb-4">PAYMENT STATEMENT</h2>
              <div class="text-sm text-gray-600">
                <p>Customer: ${user.first_name} ${user.last_name} | ID: ${user.user_id}</p>
                <p>Generated: ${new Date().toLocaleString('en-KE')}</p>
              </div>
            </div>

            <!-- Summary -->
            <div class="mb-8">
              <h3 class="text-lg font-bold text-gray-700 mb-4 border-b pb-2">SUMMARY</h3>
              <div class="grid grid-cols-3 gap-4">
                <div class="bg-gray-50 p-4 rounded-lg border border-gray-200">
                  <div class="text-sm text-gray-600">Total Payments</div>
                  <div class="text-2xl font-bold text-gray-900">${payments.length}</div>
                </div>
                <div class="bg-gray-50 p-4 rounded-lg border border-gray-200">
                  <div class="text-sm text-gray-600">Completed</div>
                  <div class="text-2xl font-bold text-green-600">${getCompletedPaymentsCount()}</div>
                </div>
                <div class="bg-gray-50 p-4 rounded-lg border border-gray-200">
                  <div class="text-sm text-gray-600">Total Amount</div>
                  <div class="text-2xl font-bold text-purple-600">${formatCurrency(getTotalAmount())}</div>
                </div>
              </div>
            </div>

            <!-- Transactions Table -->
            <div class="mb-8">
              <h3 class="text-lg font-bold text-gray-700 mb-4 border-b pb-2">TRANSACTION HISTORY</h3>
              <div class="overflow-x-auto">
                <table class="w-full border-collapse border border-gray-300">
                  <thead>
                    <tr class="bg-gray-100">
                      <th class="border border-gray-300 p-3 text-left">#</th>
                      <th class="border border-gray-300 p-3 text-left">Payment ID</th>
                      <th class="border border-gray-300 p-3 text-left">Date</th>
                      <th class="border border-gray-300 p-3 text-left">Amount</th>
                      <th class="border border-gray-300 p-3 text-left">Method</th>
                      <th class="border border-gray-300 p-3 text-left">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    ${payments.map((p, index) => `
                    <tr class="${index % 2 === 0 ? 'bg-white' : 'bg-gray-50'}">
                      <td class="border border-gray-300 p-3">${index + 1}</td>
                      <td class="border border-gray-300 p-3">${p.payment_id}</td>
                      <td class="border border-gray-300 p-3">${formatDate(p.payment_date)}</td>
                      <td class="border border-gray-300 p-3 font-medium">${formatCurrency(p.amount, p.currency || 'KES')}</td>
                      <td class="border border-gray-300 p-3">${getPaymentMethodLabel(p.payment_method)}</td>
                      <td class="border border-gray-300 p-3">
                        <span class="px-2 py-1 text-xs font-medium rounded
                          ${p.payment_status.toLowerCase() === 'completed' ? 'bg-green-100 text-green-800' : 
                            p.payment_status.toLowerCase() === 'pending' ? 'bg-yellow-100 text-yellow-800' : 
                            'bg-red-100 text-red-800'}">
                          ${p.payment_status}
                        </span>
                      </td>
                    </tr>
                    `).join('')}
                  </tbody>
                </table>
              </div>
            </div>

            <!-- Footer -->
            <div class="mt-12 pt-8 border-t border-gray-300 text-center text-sm text-gray-600">
              <p>This is an official statement from TORGIDS Car Rental Ltd.</p>
              <p>For inquiries: support@torgids.com | 0700 000 000</p>
            </div>
          </div>
        </body>
        </html>
      `;
      
      // Create and download Word document
      const blob = new Blob([statementHTML], { type: 'text/html' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `TORGIDS-Statement-${new Date().toISOString().split('T')[0]}.doc`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);

      toast.success('Statement downloaded as Word document!');
      
    } catch (error: any) {
      console.error('Error exporting statement:', error);
      toast.error('Failed to download statement');
    } finally {
      toast.dismiss();
    }
  };

  const formatCurrency = (amount: number, currency: string = 'KES'): string => {
    return new Intl.NumberFormat('en-KE', {
      style: 'currency',
      currency: currency,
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

  const formatTime = (date: Date): string => {
    return date.toLocaleTimeString('en-KE', {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getPaymentMethodIcon = (method: string) => {
    switch (method.toLowerCase()) {
      case 'credit_card':
      case 'card':
        return <CreditCard className="w-5 h-5 text-blue-500" />;
      case 'mpesa':
      case 'm-pesa':
        return <div className="w-5 h-5 bg-green-500 text-white rounded flex items-center justify-center text-xs font-bold">M</div>;
      case 'bank_transfer':
      case 'transfer':
        return <FileText className="w-5 h-5 text-purple-500" />;
      case 'paystack':
        return <div className="w-5 h-5 bg-orange-500 text-white rounded flex items-center justify-center text-xs font-bold">P</div>;
      default:
        return <CreditCard className="w-5 h-5 text-gray-500" />;
    }
  };

  const getPaymentMethodLabel = (method: string) => {
    switch (method.toLowerCase()) {
      case 'credit_card':
      case 'card': return 'Credit Card';
      case 'mpesa':
      case 'm-pesa': return 'M-Pesa';
      case 'bank_transfer':
      case 'transfer': return 'Bank Transfer';
      case 'cash': return 'Cash';
      case 'paystack': return 'Paystack';
      default: return method;
    }
  };

  const getPaymentStatusBadge = (status: string) => {
    const statusConfig = {
      completed: { 
        color: 'bg-green-100 text-green-800 border-green-200', 
        icon: <CheckCircle className="w-4 h-4" />, 
        label: 'Completed' 
      },
      pending: { 
        color: 'bg-yellow-100 text-yellow-800 border-yellow-200', 
        icon: <Clock className="w-4 h-4" />, 
        label: 'Pending' 
      },
      failed: { 
        color: 'bg-red-100 text-red-800 border-red-200', 
        icon: <XCircle className="w-4 h-4" />, 
        label: 'Failed' 
      },
    };

    const config = statusConfig[status.toLowerCase() as keyof typeof statusConfig] || statusConfig.pending;
    return (
      <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-medium border ${config.color}`}>
        {config.icon}
        {config.label}
      </span>
    );
  };

  const getTotalAmount = () => {
    return (payments as Payment[])
      .filter(p => p.payment_status.toLowerCase() === 'completed')
      .reduce((total, payment) => total + payment.amount, 0);
  };

  const getCompletedPaymentsCount = () => {
    return payments.filter(p => p.payment_status.toLowerCase() === 'completed').length;
  };

  const error = fetchError 
    ? (fetchError as any)?.data?.message || 
      (fetchError as any)?.error || 
      'Failed to load payment history' 
    : null;

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white flex items-center justify-center p-6">
        <div className="text-center max-w-md">
          <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <h3 className="text-2xl font-bold text-gray-900 mb-2">Unable to Load Payments</h3>
          <p className="text-gray-600 mb-6">{error}</p>
          <button
            onClick={handleRefresh}
            className="px-6 py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition-colors"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Payment History</h1>
            <p className="text-gray-600">View and download your payment receipts</p>
            {lastRefreshTime && (
              <p className="text-sm text-gray-500 mt-1">
                Updated: {formatTime(lastRefreshTime)}
              </p>
            )}
          </div>
          <div className="flex items-center gap-3 mt-4 sm:mt-0">
            <button
              onClick={handleRefresh}
              disabled={isLoading || isRefreshing}
              className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 text-gray-700 font-medium rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-60"
            >
              <RefreshCw className={`w-5 h-5 ${isRefreshing ? 'animate-spin' : ''}`} />
              {isRefreshing ? 'Refreshing...' : 'Refresh'}
            </button>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-200">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                <CreditCard className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <div className="text-sm text-gray-600">Total Amount</div>
                <div className="text-2xl font-bold text-gray-900">
                  {isLoading ? '...' : formatCurrency(getTotalAmount())}
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-200">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                <CheckCircle className="w-6 h-6 text-green-600" />
              </div>
              <div>
                <div className="text-sm text-gray-600">Completed Payments</div>
                <div className="text-2xl font-bold text-gray-900">
                  {isLoading ? '...' : getCompletedPaymentsCount()}
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-200">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                <FileDown className="w-6 h-6 text-purple-600" />
              </div>
              <div>
                <div className="text-sm text-gray-600">Total Transactions</div>
                <div className="text-2xl font-bold text-gray-900">
                  {isLoading ? '...' : payments.length}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Transactions Section */}
        <div className="bg-white rounded-2xl shadow-lg border border-gray-200 overflow-hidden">
          <div className="p-6 border-b border-gray-100 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-bold text-gray-900">Recent Transactions</h2>
              <p className="text-gray-600 text-sm mt-1">
                {payments.length} payment{payments.length !== 1 ? 's' : ''} found
              </p>
            </div>
            {payments.length > 0 && (
              <button
                onClick={handleExportStatement}
                className="flex items-center gap-2 px-4 py-2 bg-purple-600 text-white font-medium rounded-lg hover:bg-purple-700 transition-colors"
              >
                <FileDown className="w-5 h-5" />
                Export Statement
              </button>
            )}
          </div>

          {/* Loading State */}
          {isLoading ? (
            <div className="p-12 text-center">
              <div className="w-12 h-12 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin mx-auto mb-4"></div>
              <p className="text-gray-600">Loading payment history...</p>
            </div>
          ) : payments.length > 0 ? (
            <div className="divide-y divide-gray-100">
              {(payments as Payment[]).map((payment) => (
                <div key={payment.payment_id} className="p-6 hover:bg-gray-50 transition-colors">
                  <div className="flex flex-col lg:flex-row lg:items-start gap-4">
                    <div className="flex items-start gap-4 flex-1">
                      {getPaymentMethodIcon(payment.payment_method)}
                      <div className="flex-1">
                        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 mb-3">
                          <div>
                            <h3 className="font-semibold text-gray-900 text-lg">
                              {payment.booking?.vehicle?.vehicle_specification?.manufacturer || 'Vehicle'} {' '}
                              {payment.booking?.vehicle?.vehicle_specification?.model || 'Booking'}
                            </h3>
                            <div className="flex flex-wrap items-center gap-3 mt-2">
                              <span className="text-sm bg-gray-100 text-gray-700 px-3 py-1 rounded-full">
                                Booking #{payment.booking_id}
                              </span>
                              <span className="text-sm text-gray-600">
                                Ref: {payment.transaction_id || payment.transaction_reference || 'N/A'}
                              </span>
                              <span className="text-sm font-medium text-gray-700">
                                {getPaymentMethodLabel(payment.payment_method)}
                              </span>
                            </div>
                          </div>
                          <div className="flex flex-col items-end gap-2">
                            <span className="text-xl font-bold text-gray-900">
                              {formatCurrency(payment.amount, payment.currency || 'KES')}
                            </span>
                            {getPaymentStatusBadge(payment.payment_status)}
                          </div>
                        </div>
                        
                        <div className="flex flex-wrap items-center gap-4 text-sm text-gray-600 mb-4">
                          <span>Paid on {formatDate(payment.payment_date)}</span>
                          {payment.booking?.booking_date && (
                            <span>
                              Booking: {formatDate(payment.booking.booking_date).split(',')[0]}
                            </span>
                          )}
                        </div>

                        <div className="mt-4">
                          <button
                            onClick={() => handleDownloadReceipt(payment)}
                            disabled={downloadingReceipts[payment.payment_id]}
                            className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-blue-600 to-purple-600 text-white font-medium rounded-lg hover:from-blue-700 hover:to-purple-700 transition-all shadow-md hover:shadow-lg disabled:opacity-60"
                          >
                            {downloadingReceipts[payment.payment_id] ? (
                              <>
                                <RefreshCw className="w-4 h-4 animate-spin" />
                                Generating...
                              </>
                            ) : (
                              <>
                                <Download className="w-4 h-4" />
                                Download Receipt
                              </>
                            )}
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="p-12 text-center">
              <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <CreditCard className="w-8 h-8 text-gray-400" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">No payment history</h3>
              <p className="text-gray-600">Your completed payments will appear here</p>
            </div>
          )}
        </div>

        {/* Security Notice */}
        <div className="mt-8 bg-gradient-to-r from-blue-50 to-purple-50 border border-blue-200 rounded-2xl p-6">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
              <Shield className="w-6 h-6 text-blue-600" />
            </div>
            <div>
              <h3 className="font-semibold text-gray-900">Secure Payment Records</h3>
              <p className="text-sm text-gray-600">All receipts are generated securely with your transaction details</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PaymentsTab;