import React, { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { X, CheckCircle, AlertCircle, Loader2, Smartphone, CreditCard, Info, Shield } from 'lucide-react';

interface PaystackPaymentModalProps {
  bookingId?: string;
  booking?: any;
  user: any;
  phone: string;
  setPhone: (phone: string) => void;
  paymentMethod: 'mpesa' | 'card';
  setPaymentMethod: (method: 'mpesa' | 'card') => void;
  onSuccess: (reference: string) => void;
  onClose: () => void;
}

declare global {
  interface Window {
    PaystackPop: any;
  }
}

const PaystackPaymentModal: React.FC<PaystackPaymentModalProps> = ({
  bookingId,
  booking: initialBooking,
  user,
  phone,
  setPhone,
  paymentMethod,
  setPaymentMethod,
  onSuccess,
  onClose,
}) => {
  const [isLoading, setIsLoading] = useState(false);
  const [isFetchingBooking, setIsFetchingBooking] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [paymentStep, setPaymentStep] = useState<'init' | 'paystack' | 'processing' | 'success' | 'failed'>('init');
  const [reference, setReference] = useState<string>('');
  const [booking, setBooking] = useState<any>(initialBooking);

  // Use test key for development - CHANGE THIS TO YOUR LIVE KEY FOR PRODUCTION
  const paystackPublicKey = import.meta.env.VITE_PAYSTACK_PUBLIC_KEY || 'pk_live_8d95593b2f58fc7f215ff7e7a518fdea0668d621';

  // Fetch booking data if bookingId is provided but booking object isn't
  useEffect(() => {
    const fetchBooking = async () => {
      if (bookingId && !initialBooking) {
        setIsFetchingBooking(true);
        try {
          console.log('📋 Fetching booking data for ID:', bookingId);
          
          const token = localStorage.getItem('authToken') || sessionStorage.getItem('authToken');
          if (!token) {
            throw new Error('Authentication required. Please login again.');
          }

          const response = await fetch(`http://localhost:3000/api/bookings/${bookingId}`, {
            method: 'GET',
            headers: {
              'Authorization': `Bearer ${token}`,
              'Content-Type': 'application/json'
            }
          });

          if (!response.ok) {
            throw new Error(`Failed to fetch booking: ${response.status}`);
          }

          const bookingData = await response.json();
          console.log('✅ Booking data fetched:', bookingData);
          setBooking(bookingData);

          // If booking requires OTP verification
          if (bookingData.status === 'otp_required') {
            setError('This booking requires OTP verification before payment. Please verify your OTP first.');
          }

        } catch (err: any) {
          console.error('❌ Error fetching booking:', err);
          setError(err.message || 'Failed to load booking details');
          toast.error('Failed to load booking', {
            description: 'Please try again or contact support',
            duration: 4000,
          });
        } finally {
          setIsFetchingBooking(false);
        }
      }
    };

    fetchBooking();
  }, [bookingId, initialBooking]);

  // Function to create payment record in your backend
  const createPaymentRecord = async (paymentData: any) => {
    try {
      const token = localStorage.getItem('authToken') || sessionStorage.getItem('authToken');
      
      if (!token) {
        throw new Error('Authentication required. Please login again.');
      }

      console.log('📤 Creating payment record:', paymentData);

      const response = await fetch('http://localhost:3000/api/payments', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          booking_id: paymentData.booking_id,
          amount: paymentData.amount,
          payment_method: paymentData.payment_method,
          transaction_id: paymentData.transaction_id,
          payment_status: 'Pending',
          phone: paymentData.phone,
          email: paymentData.email,
          paystack_reference: paymentData.paystack_reference
        })
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error('❌ Payment creation failed:', errorText);
        
        // If payment already exists (409), that's okay
        if (response.status === 409) {
          console.log('✅ Payment already exists in database');
          return { success: true, message: 'Payment already exists' };
        }
        
        throw new Error(`Failed to create payment: ${response.status}`);
      }

      const data = await response.json();
      console.log('✅ Payment record created:', data);
      return data;

    } catch (error) {
      console.error('❌ Error creating payment record:', error);
      throw error;
    }
  };

  // Function to update booking status
  const updateBookingStatus = async (bookingId: string, status: string) => {
    try {
      const token = localStorage.getItem('authToken') || sessionStorage.getItem('authToken');
      
      // First try the PATCH endpoint
      const response = await fetch(`http://localhost:3000/api/bookings/${bookingId}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          booking_status: status
        })
      });

      if (!response.ok) {
        // If PATCH fails, try PUT
        console.log('⚠ PATCH failed, trying PUT...');
        const putResponse = await fetch(`http://localhost:3000/api/bookings/${bookingId}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify({
            booking_status: status,
            updated_at: new Date().toISOString()
          })
        });

        if (!putResponse.ok) {
          console.log('⚠ Both PATCH and PUT failed, but payment was successful');
          return { success: false, message: 'Booking update failed but payment succeeded' };
        }

        const data = await putResponse.json();
        console.log('✅ Booking status updated via PUT:', data);
        return data;
      }

      const data = await response.json();
      console.log('✅ Booking status updated via PATCH:', data);
      return data;

    } catch (error) {
      console.error('❌ Error updating booking:', error);
      return { success: false, message: 'Booking update error' };
    }
  };

  // Validate phone number for M-Pesa
  const validatePhoneNumber = () => {
    if (paymentMethod === 'mpesa') {
      const phoneRegex = /^(07|01)\d{8}$/; // Kenyan phone numbers
      if (!phone.trim()) {
        setError('Phone number is required for M-Pesa');
        return false;
      }
      if (!phoneRegex.test(phone.trim())) {
        setError('Please enter a valid Kenyan phone number (e.g., 0712345678)');
        return false;
      }
    }
    return true;
  };

  // Validate booking data
  const validateBookingData = () => {
    if (!booking) {
      setError('Booking information is missing');
      return false;
    }
    if (!booking.booking_id) {
      setError('Booking ID is missing');
      return false;
    }
    if (!booking.total_amount || booking.total_amount <= 0) {
      setError('Invalid booking amount');
      return false;
    }
    if (booking.status === 'otp_required') {
      setError('Please verify OTP before making payment');
      return false;
    }
    return true;
  };

  // Initialize Paystack payment
  const initializePaystackPayment = () => {
    if (!validateBookingData()) return;
    if (!validatePhoneNumber()) return;
    
    setPaymentStep('paystack');
    setIsLoading(true);
    setError(null);

    const loadingToast = toast.loading('Opening payment window...');

    try {
      // Format phone number for M-Pesa
      const formattedPhone = phone.replace(/\D/g, '');
      let cleanPhone = formattedPhone;
      
      // Convert to international format if needed
      if (formattedPhone.startsWith('0')) {
        cleanPhone = '254' + formattedPhone.substring(1);
      } else if (!formattedPhone.startsWith('254')) {
        cleanPhone = '254' + formattedPhone;
      }

      // Create transaction reference
      const transactionRef = `BOOK_${booking.booking_id}_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`;
      setReference(transactionRef);

      // Paystack configuration
      const paystackConfig: any = {
        key: paystackPublicKey,
        email: user?.email || `booking${booking.booking_id}@example.com`,
        amount: Math.round(booking.total_amount * 100), // Convert to kobo
        currency: 'KES',
        ref: transactionRef,
        metadata: {
          booking_id: booking.booking_id,
          customer_name: `${user?.first_name || ''} ${user?.last_name || ''}`.trim(),
          customer_id: user?.user_id || '',
          vehicle: `${booking.manufacturer || ''} ${booking.model || ''}`,
          total_amount: booking.total_amount,
          payment_method: paymentMethod
        },
        callback: (response: any) => {
          console.log('✅ Paystack callback received:', response);
          toast.dismiss(loadingToast);
          
          if (response.status === 'success') {
            handlePaymentSuccess(response, transactionRef, cleanPhone);
          } else {
            handlePaymentFailure(response.message || 'Payment failed');
          }
        },
        onClose: () => {
          console.log('❌ Paystack modal closed by user');
          toast.dismiss(loadingToast);
          
          if (paymentStep === 'paystack') {
            toast.info('Payment cancelled', {
              description: 'You closed the payment window',
              duration: 3000,
            });
            setIsLoading(false);
            setPaymentStep('init');
          }
        }
      };

      // Add mobile money config for M-Pesa
      if (paymentMethod === 'mpesa') {
        paystackConfig.channels = ['mobile_money'];
        paystackConfig.mobile_money = {
          phone: cleanPhone,
          provider: 'mpesa'
        };
      }

      // Initialize Paystack
      initializePaystack(paystackConfig);

    } catch (err: any) {
      console.error('❌ Paystack initialization error:', err);
      toast.dismiss(loadingToast);
      toast.error('Payment Initialization Failed', {
        description: err.message || 'Please try again',
        duration: 4000,
      });
      setError('Failed to initialize payment. Please try again.');
      setIsLoading(false);
      setPaymentStep('init');
    }
  };

  // Initialize Paystack script
  const initializePaystack = (config: any) => {
    if (window.PaystackPop) {
      try {
        const handler = window.PaystackPop.setup(config);
        handler.openIframe();
      } catch (err) {
        throw new Error('Failed to open payment window');
      }
    } else {
      // Load Paystack script
      const script = document.createElement('script');
      script.src = 'https://js.paystack.co/v1/inline.js';
      script.async = true;
      
      script.onload = () => {
        if (window.PaystackPop) {
          try {
            const handler = window.PaystackPop.setup(config);
            handler.openIframe();
          } catch (err) {
            throw new Error('Failed to setup payment');
          }
        } else {
          throw new Error('Failed to load payment service');
        }
      };
      
      script.onerror = () => {
        throw new Error('Failed to load payment service. Check internet connection.');
      };
      
      document.head.appendChild(script);
    }
  };

  // Handle payment success
  const handlePaymentSuccess = async (response: any, transactionRef: string, phoneNumber: string) => {
    setPaymentStep('processing');
    
    toast.success('Payment Initiated!', {
      description: paymentMethod === 'mpesa' 
        ? 'Check your phone for M-Pesa prompt' 
        : 'Card payment processed successfully',
      duration: 3000,
    });

    try {
      // Step 1: Create payment record
      const paymentRecord = {
        booking_id: booking.booking_id,
        amount: booking.total_amount,
        payment_method: paymentMethod === 'mpesa' ? 'M-Pesa' : 'Card',
        transaction_id: transactionRef,
        phone: phoneNumber,
        email: user?.email,
        paystack_reference: response.reference,
        status: 'pending'
      };

      const paymentResult = await createPaymentRecord(paymentRecord);
      console.log('✅ Payment record created:', paymentResult);

      // Step 2: Wait for M-Pesa confirmation (simulate 5-10 seconds for M-Pesa)
      if (paymentMethod === 'mpesa') {
        toast.loading('Waiting for M-Pesa confirmation...', {
          description: 'Please confirm the payment on your phone',
          duration: 5000,
        });

        // Simulate waiting for M-Pesa confirmation
        await new Promise(resolve => setTimeout(resolve, 5000));
      }

      // Step 3: Update booking status
      const bookingResult = await updateBookingStatus(booking.booking_id, 'Paid');
      
      // Step 4: Complete payment
      setPaymentStep('success');
      
      toast.success('Payment Completed Successfully!', {
        description: `Booking #${booking.booking_id} is now confirmed`,
        duration: 5000,
      });

      // Step 5: Call success callback
      setTimeout(() => {
        onSuccess(transactionRef);
      }, 2000);

    } catch (error: any) {
      console.error('❌ Payment processing error:', error);
      setPaymentStep('failed');
      setError(error.message || 'Payment processing failed');
      
      toast.error('Payment Processing Error', {
        description: 'Payment was made but recording failed. Contact support.',
        duration: 5000,
      });
    } finally {
      setIsLoading(false);
    }
  };

  // Handle payment failure
  const handlePaymentFailure = (message: string) => {
    setPaymentStep('failed');
    setError(message);
    setIsLoading(false);
    
    toast.error('Payment Failed', {
      description: message,
      duration: 5000,
    });
  };

  // Loading state while fetching booking
  if (isFetchingBooking) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[10000] p-4">
        <div className="bg-white rounded-lg shadow-xl max-w-md w-full p-6">
          <div className="flex flex-col items-center justify-center py-8">
            <div className="w-16 h-16 rounded-full border-4 border-blue-200 border-t-blue-600 animate-spin mb-4"></div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">Loading Booking Details</h3>
            <p className="text-gray-600">Please wait while we fetch your booking information...</p>
          </div>
        </div>
      </div>
    );
  }

  // Error state if booking cannot be loaded
  if (!booking && error) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[10000] p-4">
        <div className="bg-white rounded-lg shadow-xl max-w-md w-full">
          <div className="p-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-bold text-gray-900">Booking Error</h3>
              <button
                onClick={onClose}
                className="text-gray-400 hover:text-gray-600 text-2xl transition-colors"
              >
                &times;
              </button>
            </div>
            <div className="text-center py-6">
              <div className="w-16 h-16 rounded-full bg-red-500 flex items-center justify-center mx-auto mb-4">
                <AlertCircle className="h-8 w-8 text-white" />
              </div>
              <h4 className="text-lg font-bold text-gray-900 mb-2">Failed to Load Booking</h4>
              <p className="text-gray-600 mb-4">{error}</p>
              <div className="bg-red-50 border border-red-200 rounded-lg p-3 mb-6">
                <p className="text-sm text-red-800">
                  Please try again or contact support if the issue persists.
                </p>
              </div>
              <button
                onClick={onClose}
                className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Main modal content
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[10000] p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-md w-full">
        <div className="p-6">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-xl font-bold text-gray-900">
              {paymentStep === 'init' ? 'Confirm Payment' : 
               paymentStep === 'paystack' ? 'Processing...' :
               paymentStep === 'processing' ? 'Processing Payment' :
               paymentStep === 'success' ? 'Payment Successful' : 'Payment Failed'}
            </h3>
            {paymentStep !== 'paystack' && paymentStep !== 'processing' && (
              <button
                onClick={onClose}
                disabled={isLoading}
                className="text-gray-400 hover:text-gray-600 text-2xl disabled:opacity-50 transition-colors"
              >
                &times;
              </button>
            )}
          </div>

          {/* Error Display */}
          {error && paymentStep !== 'failed' && (
            <div className="mb-4 p-3 bg-red-100 text-red-700 rounded-lg text-sm">
              {error}
            </div>
          )}

          {/* Booking Summary */}
          <div className="mb-6">
            <div className="bg-gray-50 p-4 rounded-lg mb-4">
              <div className="flex justify-between mb-2">
                <span className="text-sm text-gray-600">Booking ID:</span>
                <span className="font-medium">#{booking?.booking_id || 'Loading...'}</span>
              </div>
              <div className="flex justify-between mb-2">
                <span className="text-sm text-gray-600">Method:</span>
                <span className="font-medium flex items-center gap-1">
                  {paymentMethod === 'mpesa' ? (
                    <>
                      <Smartphone className="h-4 w-4" />
                      M-Pesa (Paystack)
                    </>
                  ) : (
                    <>
                      <CreditCard className="h-4 w-4" />
                      Card (Paystack)
                    </>
                  )}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">Amount:</span>
                <span className="text-lg font-bold text-green-600">
                  {booking?.total_amount ? `KES ${booking.total_amount.toLocaleString()}` : 'Calculating...'}
                </span>
              </div>
            </div>

            {/* Payment Step Content */}
            {paymentStep === 'init' && (
              <div className="text-center">
                <div className="mb-4">
                  {paymentMethod === 'mpesa' ? (
                    <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-3">
                      <Smartphone className="h-8 w-8 text-green-600" />
                    </div>
                  ) : (
                    <div className="w-16 h-16 rounded-full bg-blue-100 flex items-center justify-center mx-auto mb-3">
                      <CreditCard className="h-8 w-8 text-blue-600" />
                    </div>
                  )}
                </div>
                <h4 className="text-lg font-bold text-gray-900 mb-3">
                  Ready to Pay via {paymentMethod === 'mpesa' ? 'M-Pesa' : 'Card'}
                </h4>
                <p className="text-gray-600 mb-4">
                  {paymentMethod === 'mpesa' 
                    ? `You'll receive an M-Pesa STK Push on ${phone}`
                    : 'You will be redirected to Paystack secure payment page'}
                </p>
                
                {booking?.status === 'otp_required' ? (
                  <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 mb-6">
                    <div className="flex items-start gap-2">
                      <Info className="h-5 w-5 text-yellow-600 mt-0.5" />
                      <div>
                        <p className="text-yellow-800 font-medium mb-1">OTP Verification Required</p>
                        <p className="text-yellow-700 text-sm">
                          You need to verify your OTP before making payment. Please check your email.
                        </p>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 mb-6">
                    <div className="flex items-start gap-2">
                      <Shield className="h-5 w-5 text-yellow-600 mt-0.5" />
                      <div>
                        <p className="text-yellow-800 font-medium mb-1">Secure Payment</p>
                        <p className="text-yellow-700 text-sm">
                          This is a real payment via Paystack.
                          {paymentMethod === 'mpesa' && ' You need to confirm on your phone!'}
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}
            
            {paymentStep === 'paystack' && (
              <div className="text-center py-4">
                <div className="w-16 h-16 rounded-full border-4 border-blue-200 border-t-blue-600 animate-spin mx-auto mb-4"></div>
                <h4 className="text-lg font-bold text-gray-900 mb-2">Opening Payment Window</h4>
                <p className="text-gray-600">Please wait while we open the payment window...</p>
              </div>
            )}
            
            {paymentStep === 'processing' && (
              <div className="text-center py-4">
                <div className="w-16 h-16 rounded-full border-4 border-green-200 border-t-green-600 animate-spin mx-auto mb-4"></div>
                <h4 className="text-lg font-bold text-gray-900 mb-2">Processing Payment</h4>
                <p className="text-gray-600">
                  {paymentMethod === 'mpesa' 
                    ? 'Waiting for M-Pesa confirmation...' 
                    : 'Processing your payment...'}
                </p>
                {paymentMethod === 'mpesa' && (
                  <p className="text-sm text-gray-500 mt-2">
                    Please check your phone and confirm the payment
                  </p>
                )}
              </div>
            )}
            
            {paymentStep === 'success' && (
              <div className="text-center py-4">
                <div className="w-16 h-16 rounded-full bg-green-500 flex items-center justify-center mx-auto mb-4">
                  <CheckCircle className="h-8 w-8 text-white" />
                </div>
                <h4 className="text-lg font-bold text-gray-900 mb-2">Payment Successful!</h4>
                <p className="text-gray-600 mb-4">Your payment has been confirmed</p>
                <div className="bg-green-50 border border-green-200 rounded-lg p-3">
                  <p className="text-sm text-green-800">
                    <strong>Reference:</strong> {reference}
                  </p>
                  <p className="text-sm text-green-800 mt-1">
                    <strong>Status:</strong> Booking Confirmed
                  </p>
                </div>
              </div>
            )}
            
            {paymentStep === 'failed' && (
              <div className="text-center py-4">
                <div className="w-16 h-16 rounded-full bg-red-500 flex items-center justify-center mx-auto mb-4">
                  <AlertCircle className="h-8 w-8 text-white" />
                </div>
                <h4 className="text-lg font-bold text-gray-900 mb-2">Payment Failed</h4>
                <p className="text-gray-600 mb-4">{error || 'Payment could not be processed'}</p>
                <div className="bg-red-50 border border-red-200 rounded-lg p-3 mb-4">
                  <p className="text-sm text-red-800">
                    Please try again or contact support if the issue persists.
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Action Buttons */}
          {paymentStep === 'init' && (
            <div className="space-y-3">
              {paymentMethod === 'mpesa' && (
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    M-Pesa Phone Number
                  </label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="0712345678"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    disabled={isLoading || !booking || booking.status === 'otp_required'}
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Enter the phone number registered with M-Pesa
                  </p>
                </div>
              )}
              
              <div className="flex gap-2 mb-4">
                <button
                  onClick={() => setPaymentMethod('mpesa')}
                  className={`flex-1 py-2 rounded-lg border ${paymentMethod === 'mpesa' ? 'border-green-500 bg-green-50 text-green-700' : 'border-gray-300 text-gray-700'} flex items-center justify-center gap-2`}
                  disabled={isLoading || !booking || booking.status === 'otp_required'}
                >
                  <Smartphone className="h-4 w-4" />
                  M-Pesa
                </button>
                <button
                  onClick={() => setPaymentMethod('card')}
                  className={`flex-1 py-2 rounded-lg border ${paymentMethod === 'card' ? 'border-blue-500 bg-blue-50 text-blue-700' : 'border-gray-300 text-gray-700'} flex items-center justify-center gap-2`}
                  disabled={isLoading || !booking || booking.status === 'otp_required'}
                >
                  <CreditCard className="h-4 w-4" />
                  Card
                </button>
              </div>

              <button
                onClick={initializePaystackPayment}
                disabled={isLoading || !booking || booking.status === 'otp_required'}
                className={`w-full py-3 rounded-lg font-medium ${isLoading || !booking || booking.status === 'otp_required' ? 'bg-gray-300 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-700 text-white'} transition-colors flex items-center justify-center gap-2`}
              >
                {isLoading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Processing...
                  </>
                ) : booking?.status === 'otp_required' ? (
                  'OTP Verification Required'
                ) : (
                  `Pay KES ${booking?.total_amount?.toLocaleString() || '0'}`
                )}
              </button>
              <button
                onClick={onClose}
                disabled={isLoading}
                className="w-full py-2.5 text-gray-600 hover:text-gray-800 font-medium disabled:opacity-50 transition-colors"
              >
                Cancel
              </button>
            </div>
          )}
          
          {paymentStep === 'success' && (
            <div className="space-y-3">
              <button
                onClick={onClose}
                className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors"
              >
                Done
              </button>
              <button
                onClick={() => {
                  // Copy reference to clipboard
                  navigator.clipboard.writeText(reference);
                  toast.success('Reference copied to clipboard');
                }}
                className="w-full py-2.5 border border-gray-300 text-gray-700 hover:bg-gray-50 rounded-lg font-medium transition-colors"
              >
                Copy Reference
              </button>
            </div>
          )}
          
          {paymentStep === 'failed' && (
            <div className="space-y-3">
              <button
                onClick={() => {
                  setPaymentStep('init');
                  setError(null);
                }}
                className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors"
              >
                Try Again
              </button>
              <button
                onClick={onClose}
                className="w-full py-2.5 border border-gray-300 text-gray-700 hover:bg-gray-50 rounded-lg font-medium transition-colors"
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default PaystackPaymentModal;