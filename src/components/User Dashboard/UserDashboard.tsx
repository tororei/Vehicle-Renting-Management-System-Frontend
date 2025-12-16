// src/Components/UserDashboard/UserDashboard.tsx - COMPLETE FIXED VERSION
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { Toaster, toast } from 'sonner';
import { clearCredentials } from '../../Features/slices/AuthSlice';
import type { RootState, User, Vehicle, Booking } from '../../Types/Types';
import DashboardHeader from './DashboardHeader';
import DashboardSidebar from './DashboardSidebar';
import OverviewTab from './tabs/OverviewTab';
import BookingsTab from './tabs/BookingsTab';
import ProfileTab from './tabs/ProfileTab';
import PaymentsTab from './tabs/PaymentsTab';
import SettingsTab from './tabs/SettingsTab';
import PaystackPaymentModal from '../Payments/PaymentModal';
import { useCreateBookingMutation } from '../../Features/api/VehiclesApi';

// Define BookingResponse interface
interface BookingResponse {
  success: boolean;
  message: string;
  data: Booking;
}

interface PendingBooking extends Omit<Booking, 'created_at' | 'updated_at'> {
  otpVerified?: boolean;
  otpVerifiedAt?: string;
  booking_reference?: string;
  vehicle_details?: Vehicle['vehicle_specification'];
  vehicle?: Vehicle;
  manufacturer?: string;
  model?: string;
}

const UserDashboard: React.FC = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const user = useSelector((state: RootState) => state.auth.user);
  const [activeTab, setActiveTab] = useState<'overview' | 'bookings' | 'profile' | 'payments' | 'settings'>('overview');
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  
  const [pendingBooking, setPendingBooking] = useState<PendingBooking | null>(null);
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [showPaymentBanner, setShowPaymentBanner] = useState(false);
  const [isCreatingBooking, setIsCreatingBooking] = useState(false);
  const [paymentError, setPaymentError] = useState<string | null>(null);
  
  // Payment modal state
  const [phone, setPhone] = useState<string>('');
  const [paymentMethod, setPaymentMethod] = useState<'mpesa' | 'card'>('mpesa');
  
  const [createBooking, { isLoading: isBookingLoading }] = useCreateBookingMutation();

  // Debug: Track modal state
  useEffect(() => {
    console.log('🔍 UserDashboard state:', {
      isPaymentModalOpen,
      pendingBookingId: pendingBooking?.booking_id,
      hasPendingBooking: !!pendingBooking,
      paymentError
    });
  }, [isPaymentModalOpen, pendingBooking?.booking_id, paymentError]);

  // Initialize phone from user if available
  useEffect(() => {
    if (user?.phone_number) {
      setPhone(user.phone_number);
    } else if (user?.phone) {
      setPhone(user.phone);
    }
  }, [user]);

  useEffect(() => {
    if (!user) {
      navigate('/login');
      toast.error('Please log in to access dashboard');
      return;
    }

    const loadPendingBooking = () => {
      const storedBooking = localStorage.getItem('pendingBooking');
      const sessionBooking = sessionStorage.getItem('pendingBooking');
      
      if (storedBooking) {
        try {
          const bookingData: PendingBooking = JSON.parse(storedBooking);
          setPendingBooking(bookingData);
          
          // Only show banner if booking exists but payment is pending
          if (bookingData.booking_id && 
              bookingData.booking_status !== 'confirmed' && 
              bookingData.booking_status !== 'completed' &&
              bookingData.booking_status !== 'paid') {
            setShowPaymentBanner(true);
          }
        } catch (error) {
          console.error('Error parsing stored booking:', error);
        }
      } else if (sessionBooking) {
        try {
          const bookingData: PendingBooking = JSON.parse(sessionBooking);
          setPendingBooking(bookingData);
          
          if (bookingData.booking_id && 
              bookingData.booking_status !== 'confirmed' && 
              bookingData.booking_status !== 'completed' &&
              bookingData.booking_status !== 'paid') {
            setShowPaymentBanner(true);
          }
        } catch (error) {
          console.error('Error parsing session booking:', error);
        }
      }
    };

    loadPendingBooking();
  }, [user, navigate]);

  const handleToggleSidebar = () => {
    setIsSidebarCollapsed(!isSidebarCollapsed);
  };

  const handleLogout = (): void => {
    localStorage.removeItem('pendingBooking');
    sessionStorage.removeItem('pendingBooking');
    dispatch(clearCredentials());
    navigate('/login');
    toast.success('Logged out successfully');
  };

  // CREATE BOOKING FUNCTION
  const createBookingRecord = async (): Promise<number | null> => {
    try {
      if (!pendingBooking) {
        throw new Error('No pending booking data');
      }

      setIsCreatingBooking(true);

      // Prepare booking data for database
      const bookingData = {
        user_id: pendingBooking.user_id,
        vehicle_id: pendingBooking.vehicle_id,
        location_id: pendingBooking.location_id || 1,
        booking_date: pendingBooking.booking_date,
        return_date: pendingBooking.return_date,
        total_amount: pendingBooking.total_amount,
        booking_status: 'pending_payment'
      };

      console.log('📝 Creating booking with data:', bookingData);

      const loadingToast = toast.loading('Creating booking...');
      
      try {
        const response = await createBooking(bookingData).unwrap();
        toast.dismiss(loadingToast);
        
        console.log('📦 Booking API response:', response);
        
        // Extract booking ID from response
        let bookingId: number | null = null;
        
        if (response && typeof response === 'object') {
          // Check different possible response structures
          if (response.booking_id) {
            bookingId = response.booking_id;
          } else if (response.data?.booking_id) {
            bookingId = response.data.booking_id;
          } else if (response.booking?.booking_id) {
            bookingId = response.booking.booking_id;
          } else if (response.message && response.message.includes('success')) {
            // Generate a temporary ID
            bookingId = Date.now();
          }
        }
        
        if (!bookingId) {
          console.error('❌ Could not find booking_id in response:', response);
          toast.error('Booking created but no booking ID received. Using temporary ID.');
          bookingId = Date.now(); // Fallback temporary ID
        }
        
        console.log('✅ Booking ID:', bookingId);
        
        // Create formatted booking object for the payment modal
        const updatedPendingBooking: PendingBooking = {
          ...pendingBooking,
          booking_id: bookingId,
          booking_status: 'pending_payment',
          total_amount: pendingBooking.total_amount || 0,
          // Ensure all required fields for payment modal
          manufacturer: pendingBooking.vehicle_details?.manufacturer || 
                       pendingBooking.vehicle?.vehicle_specification?.manufacturer || 
                       pendingBooking.manufacturer || 
                       '',
          model: pendingBooking.vehicle_details?.model || 
                 pendingBooking.vehicle?.vehicle_specification?.model || 
                 pendingBooking.model || 
                 ''
        };
        
        setPendingBooking(updatedPendingBooking);
        
        // Save to storage
        localStorage.setItem('pendingBooking', JSON.stringify(updatedPendingBooking));
        
        toast.success(`Booking #${bookingId} created successfully!`);
        
        return bookingId;
        
      } catch (error: any) {
        toast.dismiss(loadingToast);
        throw error;
      }
      
    } catch (error: any) {
      console.error('❌ Failed to create booking:', error);
      
      let errorMessage = 'Failed to create booking';
      
      if (error?.data?.message) {
        errorMessage = error.data.message;
      } else if (error?.message) {
        errorMessage = error.message;
      }
      
      toast.error(`❌ ${errorMessage}`, { duration: 5000 });
      return null;
    } finally {
      setIsCreatingBooking(false);
    }
  };

  // Prepare booking data for payment modal
  const getPaymentModalBookingData = () => {
    if (!pendingBooking) return null;
    
    return {
      booking_id: pendingBooking.booking_id || 0,
      total_amount: pendingBooking.total_amount || 0,
      manufacturer: pendingBooking.vehicle_details?.manufacturer || 
                   pendingBooking.vehicle?.vehicle_specification?.manufacturer || 
                   pendingBooking.manufacturer || 
                   'Vehicle',
      model: pendingBooking.vehicle_details?.model || 
             pendingBooking.vehicle?.vehicle_specification?.model || 
             pendingBooking.model || 
             'Model',
      // Add any other required fields
      ...pendingBooking
    };
  };

  // MAIN PAYMENT HANDLER - FIXED AND WORKING
  const handleOpenPaymentModal = async () => {
    console.log('🟡 === PAYMENT BUTTON CLICKED ===');
    console.log('1. pendingBooking exists:', !!pendingBooking);
    console.log('2. pendingBooking.booking_id:', pendingBooking?.booking_id);
    console.log('3. isCreatingBooking:', isCreatingBooking);
    
    try {
      // Clear any previous errors
      setPaymentError(null);
      
      // Check if we have pending booking data
      if (!pendingBooking) {
        toast.error('No booking data found. Please create a booking first.');
        return;
      }

      // Prevent multiple clicks
      if (isCreatingBooking) {
        console.log('⏳ Already processing, please wait...');
        return;
      }

      // Check if booking already has an ID
      if (pendingBooking.booking_id) {
        console.log('✅ Booking already exists with ID:', pendingBooking.booking_id);
        console.log('🟡 Opening payment modal...');
        setIsPaymentModalOpen(true);
        return;
      }

      console.log('🟡 Creating new booking before payment...');
      
      // Create booking first
      const bookingId = await createBookingRecord();
      
      if (!bookingId) {
        throw new Error('Failed to create booking');
      }
      
      console.log('✅ Booking created with ID:', bookingId);
      
      // Open payment modal after a short delay
      setTimeout(() => {
        console.log('🟡 Opening payment modal for booking:', bookingId);
        setIsPaymentModalOpen(true);
      }, 500);
      
    } catch (error: any) {
      console.error('❌ Error in handleOpenPaymentModal:', error);
      toast.error(error.message || 'Failed to process payment', { duration: 5000 });
    }
  };

  // Handle payment success
  const handlePaymentSuccess = async (reference: string) => {
    console.log('✅ Payment successful with reference:', reference);
    
    try {
      // Clean up the pending booking state
      setIsPaymentModalOpen(false);
      
      if (pendingBooking?.booking_id) {
        console.log('🧹 Cleaning up booking #', pendingBooking.booking_id);
        localStorage.removeItem('pendingBooking');
        sessionStorage.removeItem('pendingBooking');
        setPendingBooking(null);
        setShowPaymentBanner(false);
      }
      
      toast.success(`🎉 Payment successful! Reference: ${reference}`, {
        duration: 7000,
        description: 'Your booking is now confirmed. You will receive a confirmation email shortly.',
      });
      
      // Optionally mark booking as paid in your database
      try {
        const token = localStorage.getItem('authToken') || sessionStorage.getItem('authToken');
        if (token && pendingBooking?.booking_id) {
          await fetch(`http://localhost:3000/api/bookings/${pendingBooking.booking_id}/status`, {
            method: 'PATCH',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({
              booking_status: 'paid',
              payment_reference: reference
            })
          });
        }
      } catch (updateError) {
        console.warn('⚠ Could not update booking status, but payment was successful:', updateError);
      }
      
      // Refresh after delay
      setTimeout(() => {
        // You could add logic to refresh bookings here
        console.log('🔄 Refreshing bookings data...');
        window.location.reload();
      }, 3000);
      
    } catch (error: any) {
      console.error('❌ Error after payment completion:', error);
      toast.error(`❌ Error: ${error.message}`, {
        duration: 5000,
      });
    }
  };

  // Handle payment failure
  const handlePaymentFailure = (error: string) => {
    setPaymentError(error);
    console.error('❌ Payment failed:', error);
    
    toast.error('Payment Failed', {
      description: error,
      duration: 5000,
    });
  };

  // Close payment modal
  const handleClosePaymentModal = () => {
    console.log('🔴 Closing payment modal');
    setIsPaymentModalOpen(false);
    setPaymentError(null);
    
    // Show helpful message if payment failed
    if (paymentError && paymentError.includes('CORS') || paymentError?.includes('Gateway')) {
      toast.info('Payment System Issue', {
        description: 'There seems to be a temporary issue with the payment system. Please try card payment or contact support.',
        duration: 6000,
      });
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

  const getLocationName = (locationId: number) => {
    const locations: { [key: number]: string } = {
      1: 'Nairobi CBD',
      2: 'Jomo Kenyatta Airport',
      3: 'Mombasa Branch',
      4: 'Kisumu Office'
    };
    return locations[locationId] || 'Unknown Location';
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-KE', {
      weekday: 'short',
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const handleDismissBanner = () => {
    setShowPaymentBanner(false);
    toast.info('Payment reminder dismissed', {
      description: 'You can still complete payment from the Overview tab.',
      duration: 3000,
    });
  };

  // TEST PAYMENT FUNCTION (for development)
  const handleTestPayment = async () => {
    try {
      if (!pendingBooking?.booking_id) {
        toast.error('No booking found for test payment');
        return;
      }

      const loadingToast = toast.loading('Processing test payment...');
      
      // Simulate a successful payment
      setTimeout(() => {
        toast.dismiss(loadingToast);
        toast.success('Test Payment Successful', {
          description: 'This is a simulated payment for testing purposes.',
          duration: 4000,
        });
        
        // Simulate payment success
        handlePaymentSuccess(`TEST_REF_${Date.now()}`);
      }, 2000);
      
    } catch (error) {
      console.error('Test payment error:', error);
      toast.error('Test payment failed');
    }
  };

  if (!user) {
    return null;
  }

  const renderActiveTab = () => {
    switch (activeTab) {
      case 'overview':
        return <OverviewTab />;
      case 'bookings':
        return <BookingsTab />;
      case 'profile':
        return <ProfileTab />;
      case 'payments':
        return <PaymentsTab />;
      case 'settings':
        return <SettingsTab />;
      default:
        return <OverviewTab />;
    }
  };

  const bookingData = getPaymentModalBookingData();

  return (
    <div className="min-h-screen bg-gray-50">
      <Toaster position="top-right" richColors />
      
      {/* Dashboard Header */}
      <DashboardHeader onLogout={handleLogout} />
      
      {/* Main Dashboard Layout */}
      <div className="flex pt-16">
        {/* Sidebar */}
        <DashboardSidebar
          activeTab={activeTab}
          onTabChange={setActiveTab}
          isCollapsed={isSidebarCollapsed}
          onToggleCollapse={handleToggleSidebar}
          pendingPayment={!!pendingBooking}
        />
        
        {/* Main Content Area */}
        <main className={`
          flex-1 min-h-[calc(100vh-64px)] overflow-y-auto
          ${isSidebarCollapsed ? 'lg:ml-20' : 'lg:ml-30'}
          bg-white
        `}>
          {/* Payment Banner - Only show if booking exists but not paid */}
          {showPaymentBanner && pendingBooking && (
            <div className="bg-gradient-to-r from-yellow-500 to-orange-500 text-white">
              <div className="px-6 py-4">
                <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <div className="text-2xl bg-white/20 p-2 rounded-full">💰</div>
                    <div>
                      <h3 className="font-bold text-lg">Complete Your Payment</h3>
                      <p className="text-sm opacity-90">
                        {pendingBooking.booking_id ? `Booking #${pendingBooking.booking_id}` : 'Your booking'} for{' '}
                        <strong>{pendingBooking.vehicle_details?.manufacturer} {pendingBooking.vehicle_details?.model}</strong>{' '}
                        is pending payment of {formatCurrency(pendingBooking.total_amount)}
                      </p>
                    </div>
                  </div>
                  <div className="flex gap-3">
                    <button 
                      onClick={handleOpenPaymentModal}
                      disabled={isCreatingBooking || !pendingBooking}
                      className={`px-5 py-2.5 text-sm font-semibold rounded-lg transition-all duration-200 ${
                        (isCreatingBooking || !pendingBooking)
                          ? 'bg-gray-300 text-gray-600 cursor-not-allowed' 
                          : 'bg-white text-orange-600 hover:bg-gray-100 hover:shadow-lg'
                      }`}
                    >
                      {isCreatingBooking ? (
                        <span className="flex items-center gap-2">
                          <svg className="animate-spin h-4 w-4 text-orange-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                          </svg>
                          Processing...
                        </span>
                      ) : 'Pay Now'}
                    </button>
                    <button 
                      className="px-4 py-2.5 bg-white/20 text-white text-sm font-semibold rounded-lg hover:bg-white/30 hover:shadow-lg transition-all duration-200"
                      onClick={handleDismissBanner}
                    >
                      Dismiss
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Tab Content Area */}
          <div className="p-6">
            {/* Enhanced Overview Tab with Payment Card */}
            {activeTab === 'overview' && pendingBooking && (
              <div className="mb-8 bg-gradient-to-br from-blue-50 to-indigo-50 border border-blue-200 rounded-xl p-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-6 gap-4">
                  <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-3">
                    <span className="text-3xl bg-white p-2 rounded-full">🔄</span>
                    Complete Booking
                  </h2>
                  <div className="flex gap-3">
                    <span className="px-4 py-2 bg-red-100 text-red-800 text-sm font-semibold rounded-full w-fit">
                      {pendingBooking.booking_id ? 'Payment Required' : 'Booking Not Created'}
                    </span>
                    {/* Development only: Test payment button */}
                    {import.meta.env.DEV && (
                      <button
                        onClick={handleTestPayment}
                        className="px-4 py-2 bg-green-500 text-white text-sm font-semibold rounded-full hover:bg-green-600"
                      >
                        Test Payment
                      </button>
                    )}
                  </div>
                </div>
                
                {paymentError && (
                  <div className="mb-6 bg-red-50 border border-red-200 rounded-xl p-4">
                    <div className="flex items-center gap-3">
                      <div className="text-red-500 text-xl">⚠️</div>
                      <div>
                        <h4 className="font-bold text-red-700">Payment Error</h4>
                        <p className="text-red-600 text-sm mt-1">{paymentError}</p>
                        <p className="text-red-600 text-sm mt-2">
                          <strong>Tip:</strong> Try using Card payment instead of M-Pesa, or contact support.
                        </p>
                      </div>
                    </div>
                  </div>
                )}
                
                <div className="space-y-6">
                  {/* Booking Status Card */}
                  <div className="bg-white border border-blue-300 rounded-xl p-5 shadow-sm">
                    <div className="flex flex-col sm:flex-row sm:items-start gap-4">
                      <div className="bg-blue-100 p-3 rounded-lg">
                        <span className="text-blue-600 text-2xl">📋</span>
                      </div>
                      <div className="flex-1">
                        <div className="flex flex-col sm:flex-row sm:items-center gap-3 mb-2">
                          <h3 className="font-bold text-blue-800 text-lg">
                            {pendingBooking.booking_id 
                              ? `Booking #${pendingBooking.booking_id} - Ready for Payment` 
                              : 'Booking Ready to Create'}
                          </h3>
                        </div>
                        <p className="text-blue-700 mb-4">
                          {pendingBooking.booking_id 
                            ? `Your booking has been created. Please complete payment to confirm your reservation.`
                            : 'Your booking details are saved. Click "Complete Payment Now" to create your booking and proceed to payment.'}
                        </p>
                        <div className="mt-4 flex flex-wrap gap-3">
                          <button 
                            onClick={handleOpenPaymentModal}
                            disabled={isCreatingBooking || !pendingBooking}
                            className={`px-6 py-3 font-semibold rounded-lg transition-all duration-200 ${
                              (isCreatingBooking || !pendingBooking)
                                ? 'bg-gray-300 text-gray-600 cursor-not-allowed'
                                : 'bg-blue-600 text-white hover:bg-blue-700 hover:shadow-lg'
                            }`}
                          >
                            {isCreatingBooking ? (
                              <span className="flex items-center gap-2">
                                <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                </svg>
                                Processing...
                              </span>
                            ) : pendingBooking.booking_id ? 'Proceed to Payment' : 'Create Booking & Pay'}
                          </button>
                          
                          <button
                            onClick={() => setPaymentMethod('card')}
                            className={`px-4 py-3 font-semibold rounded-lg transition-all duration-200 ${
                              paymentMethod === 'card' 
                                ? 'bg-purple-600 text-white border-2 border-purple-600'
                                : 'bg-white text-purple-600 border-2 border-purple-200 hover:bg-purple-50'
                            }`}
                          >
                            💳 Use Card
                          </button>
                          
                          <button
                            onClick={() => setPaymentMethod('mpesa')}
                            className={`px-4 py-3 font-semibold rounded-lg transition-all duration-200 ${
                              paymentMethod === 'mpesa' 
                                ? 'bg-green-600 text-white border-2 border-green-600'
                                : 'bg-white text-green-600 border-2 border-green-200 hover:bg-green-50'
                            }`}
                          >
                            📱 Use M-Pesa
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Vehicle Details Card */}
                  <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm">
                    <div className="flex flex-col sm:flex-row sm:items-start gap-4">
                      <div className="bg-gray-100 p-3 rounded-lg">
                        <span className="text-gray-600 text-2xl">🚗</span>
                      </div>
                      <div className="flex-1">
                        <h4 className="font-semibold text-gray-900 text-lg mb-2">Vehicle Details</h4>
                        <p className="font-semibold text-gray-800 text-lg">
                          {pendingBooking.vehicle_details?.manufacturer} {pendingBooking.vehicle_details?.model}
                        </p>
                        {pendingBooking.booking_reference && (
                          <p className="text-gray-600 text-sm mt-1">
                            Reference: <strong>{pendingBooking.booking_reference}</strong>
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                  
                  {/* Booking Details Grid */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {/* Pickup Date */}
                    <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm">
                      <div className="flex items-center gap-3 mb-3">
                        <div className="bg-blue-50 p-2 rounded-lg">
                          <span className="text-blue-600">📅</span>
                        </div>
                        <h4 className="font-semibold text-gray-900">Pickup Date</h4>
                      </div>
                      <p className="font-bold text-gray-900 text-xl">{formatDate(pendingBooking.booking_date)}</p>
                      <p className="text-gray-600 text-sm mt-1">Pickup time: 10:00 AM</p>
                    </div>

                    {/* Return Date */}
                    <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm">
                      <div className="flex items-center gap-3 mb-3">
                        <div className="bg-green-50 p-2 rounded-lg">
                          <span className="text-green-600">📅</span>
                        </div>
                        <h4 className="font-semibold text-gray-900">Return Date</h4>
                      </div>
                      <p className="font-bold text-gray-900 text-xl">{formatDate(pendingBooking.return_date)}</p>
                      <p className="text-gray-600 text-sm mt-1">Return time: 10:00 AM</p>
                    </div>

                    {/* Location */}
                    <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm">
                      <div className="flex items-center gap-3 mb-3">
                        <div className="bg-purple-50 p-2 rounded-lg">
                          <span className="text-purple-600">📍</span>
                        </div>
                        <h4 className="font-semibold text-gray-900">Location</h4>
                      </div>
                      <p className="font-bold text-gray-900 text-xl">{getLocationName(pendingBooking.location_id || 1)}</p>
                      <p className="text-gray-600 text-sm mt-1">Pickup & Return Location</p>
                    </div>
                  </div>
                  
                  {/* Main Payment Action Card */}
                  <div className="bg-gradient-to-r from-blue-50 to-purple-50 border border-blue-200 rounded-xl p-6">
                    <div className="flex flex-col lg:flex-row items-center justify-between gap-6">
                      <div>
                        <div className="text-gray-600 text-sm mb-2">Total Amount</div>
                        <div className="text-3xl font-bold text-gray-900">{formatCurrency(pendingBooking.total_amount)}</div>
                        <p className="text-gray-600 text-sm mt-2">Includes all taxes and insurance</p>
                      </div>
                      <div className="flex flex-col sm:flex-row gap-4">
                        <button 
                          onClick={handleOpenPaymentModal}
                          disabled={isCreatingBooking || !pendingBooking}
                          className={`px-8 py-3 text-lg font-semibold rounded-xl transition-all duration-200 shadow-lg hover:shadow-xl min-w-[200px] ${
                            (isCreatingBooking || !pendingBooking)
                              ? 'bg-gray-300 text-gray-600 cursor-not-allowed'
                              : 'bg-gradient-to-r from-blue-600 to-purple-600 text-white hover:from-blue-700 hover:to-purple-700 transform hover:-translate-y-0.5'
                          }`}
                        >
                          {isCreatingBooking ? (
                            <span className="flex items-center justify-center gap-3">
                              <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                              </svg>
                              Processing...
                            </span>
                          ) : (
                            <span className="flex items-center justify-center gap-3">
                              <span>💳</span>
                              {pendingBooking.booking_id ? 'Complete Payment Now' : 'Create Booking & Pay'}
                            </span>
                          )}
                        </button>
                        
                        <button 
                          onClick={handleDismissBanner}
                          className="px-6 py-3 text-lg font-semibold border-2 border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50 transition-all duration-200"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  </div>
                  
                  {/* Help Text */}
                  <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4">
                    <div className="flex items-start gap-3">
                      <div className="text-yellow-600 text-xl">💡</div>
                      <div>
                        <p className="text-yellow-700 font-medium mb-1">Important Payment Information</p>
                        <ul className="text-yellow-700 text-sm space-y-1">
                          <li>• For M-Pesa issues, try switching to Card payment</li>
                          <li>• Ensure you have sufficient funds in your M-Pesa account</li>
                          <li>• You'll receive a confirmation SMS after successful payment</li>
                          <li>• Contact support at support@rental.com or call 0700 000 000</li>
                        </ul>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
            
            {/* Render Active Tab Content */}
            <div className="mt-8">
              {renderActiveTab()}
            </div>
          </div>
        </main>
      </div>

      {/* PAYSTACK PAYMENT MODAL */}
      {isPaymentModalOpen && bookingData && user && (
        <PaystackPaymentModal
          booking={bookingData}
          user={user}
          phone={phone}
          setPhone={setPhone}
          paymentMethod={paymentMethod}
          setPaymentMethod={setPaymentMethod}
          onSuccess={handlePaymentSuccess}
          onClose={handleClosePaymentModal}
        />
      )}
    </div>
  );
};

export default UserDashboard;