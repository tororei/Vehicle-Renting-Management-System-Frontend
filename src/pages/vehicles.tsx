import React, { useState, useMemo, useEffect } from 'react';
import { 
  Car, 
  ChevronLeft, 
  ChevronRight, 
  Check, 
  X, 
  Grid, 
  List,
  Search,
  Filter,
  SlidersHorizontal,
  Calendar,
  Users,
  Fuel,
  Settings,
  BadgePercent
} from 'lucide-react';
import { 
  useGetAllVehiclesQuery,
  useGetManufacturersQuery,
  useGetFuelTypesQuery,
  useGetTransmissionsQuery,
  useSearchVehiclesQuery,
  useCreateBookingMutation,
  useSendOTPMutation,
  useVerifyOTPMutation,
  useResendOTPMutation
} from '../Features/api/VehiclesApi';
import { useSelector } from 'react-redux';
import type { RootState } from '../Store/store';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

// Type Definitions
interface VehicleSpecification {
  manufacturer: string;
  model: string;
  year: number;
  fuel_type: string;
  engine_capacity: number;
  transmission: string;
  seating_capacity: number;
  color: string;
  features: string;
}

interface Vehicle {
  vehicle_id: string;
  rental_rate: number;
  availability: 'available' | 'unavailable';
  image1: string;
  image2: string;
  image3: string;
  vehicle_specification: VehicleSpecification;
}

interface User {
  user_id: number;
  first_name: string;
  last_name: string;
  email: string;
  contact_phone?: string;
  role?: string;
}

interface BookingData {
  user_id: number;
  vehicle_id: number;
  location_id: number;
  booking_date: string;
  return_date: string;
  total_amount: number;
  booking_status: string;
}

interface OTPResponse {
  success: boolean;
  message: string;
  otp?: string;
}

interface VerifyOTPResponse {
  success: boolean;
  message: string;
  bookingVerified?: boolean;
}

// Image Carousel Component
interface ImageCarouselProps {
  images: string[];
  alt: string;
  size?: 'grid' | 'list';
}

const ImageCarousel: React.FC<ImageCarouselProps> = ({ images, alt, size = 'grid' }) => {
  const [currentIndex, setCurrentIndex] = useState(0);

  const nextImage = (e: React.MouseEvent) => {
    e.stopPropagation();
    setCurrentIndex((prevIndex) => 
      prevIndex === images.length - 1 ? 0 : prevIndex + 1
    );
  };

  const prevImage = (e: React.MouseEvent) => {
    e.stopPropagation();
    setCurrentIndex((prevIndex) => 
      prevIndex === 0 ? images.length - 1 : prevIndex - 1
    );
  };

  const goToImage = (index: number) => {
    setCurrentIndex(index);
  };

  const validImages = images.filter(img => 
    img && 
    img !== 'NULL' && 
    img !== 'null' && 
    img.trim() !== '' &&
    img.startsWith('http')
  );

  const handleImageError = (e: React.SyntheticEvent<HTMLImageElement, Event>) => {
    const target = e.target as HTMLImageElement;
    target.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjE1MCIgdmlld0JveD0iMCAwIDIwMCAxNTAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxyZWN0IHdpZHRoPSIyMDAiIGhlaWdodD0iMTUwIiBmaWxsPSIjRjNGNEY2Ii8+CjxwYXRoIGQ9Ik03NSA1MEgxMjVNMTI1IDUwSDEyNS41TTc1IDc1SDEyNU03NSA5MEgxMjVNNTAgNjJDNTAgNTUuMzcyOSA1NS4zNzI5IDUwIDYyIDUwQzY4LjYyNzEgNTAgNzQgNTUuMzcyOSA3NCA2MkM3NCA2OC42MjcxIDY4LjYyNzEgNzQgNjIgNzRDNTUuMzcyOSA3NCA1MCA2OC42MjcxIDUwIDYyWiIgc3Ryb2tlPSIjOEU5MEEwIiBzdHJva2Utd2lkdGg9IjIiLz4KPC9zdmc+';
  };

  if (validImages.length === 0) {
    return (
      <div className={`${size === 'grid' ? 'h-[170px]' : 'h-[160px] w-[250px]'} bg-gradient-to-br from-slate-50 to-slate-100 flex flex-col items-center justify-center text-slate-500 text-4xl rounded-lg`}>
        <div className="flex flex-col items-center justify-center h-full">
          🚗
          <span className="text-sm font-medium mt-2">No Image Available</span>
        </div>
      </div>
    );
  }

  return (
    <div className={`${size === 'grid' ? 'h-[170px]' : 'h-[160px] w-[250px] flex-shrink-0 rounded-lg overflow-hidden'} relative overflow-hidden bg-slate-50`}>
      <div className="relative h-full w-full">
        <img 
          src={validImages[currentIndex]} 
          alt={`${alt} - Image ${currentIndex + 1}`}
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
          onError={handleImageError}
          loading="lazy"
        />
        
        {validImages.length > 1 && (
          <>
            <button 
              className="absolute left-2 top-1/2 transform -translate-y-1/2 bg-white/95 text-slate-700 border-none w-7 h-7 rounded-full flex items-center justify-center cursor-pointer transition-all duration-300 hover:bg-white hover:scale-110 z-20 shadow-md"
              onClick={prevImage}
              aria-label="Previous image"
            >
              <ChevronLeft size={16} />
            </button>
            
            <button 
              className="absolute right-2 top-1/2 transform -translate-y-1/2 bg-white/95 text-slate-700 border-none w-7 h-7 rounded-full flex items-center justify-center cursor-pointer transition-all duration-300 hover:bg-white hover:scale-110 z-20 shadow-md"
              onClick={nextImage}
              aria-label="Next image"
            >
              <ChevronRight size={16} />
            </button>

            <div className="absolute bottom-2 left-1/2 transform -translate-x-1/2 flex gap-1 z-20">
              {validImages.map((_, index) => (
                <button
                  key={index}
                  className={`w-1.5 h-1.5 rounded-full border-none cursor-pointer transition-all duration-300 ${index === currentIndex ? 'bg-white scale-125' : 'bg-white/60'}`}
                  onClick={() => goToImage(index)}
                  aria-label={`Go to image ${index + 1}`}
                />
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
};

// OTP Verification Component
interface OTPVerificationProps {
  isOpen: boolean;
  onClose: () => void;
  onVerify: (otp: string) => void;
  isLoading: boolean;
  customerEmail: string;
  onResendOTP: () => void;
  isResending: boolean;
}

const OTPVerification: React.FC<OTPVerificationProps> = ({
  isOpen,
  onClose,
  onVerify,
  isLoading,
  customerEmail,
  onResendOTP,
  isResending
}) => {
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [timer, setTimer] = useState(60);
  const [canResend, setCanResend] = useState(false);
  const [autoVerified, setAutoVerified] = useState(false);

  useEffect(() => {
    if (timer > 0 && !canResend) {
      const countdown = setTimeout(() => setTimer(timer - 1), 1000);
      return () => clearTimeout(countdown);
    } else if (timer === 0 && !canResend) {
      setCanResend(true);
    }
  }, [timer, canResend]);

  useEffect(() => {
    const otpString = otp.join('');
    if (otpString.length === 6 && !autoVerified && !isLoading) {
      setAutoVerified(true);
      onVerify(otpString);
    }
  }, [otp, autoVerified, isLoading, onVerify]);

  const handleOtpChange = (index: number, value: string) => {
    if (value.length <= 1 && /^\d*$/.test(value)) {
      const newOtp = [...otp];
      newOtp[index] = value;
      setOtp(newOtp);

      if (value && index < 5) {
        const nextInput = document.getElementById(`otp-${index + 1}`);
        if (nextInput) nextInput.focus();
      }
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      const prevInput = document.getElementById(`otp-${index - 1}`);
      if (prevInput) prevInput.focus();
    }
  };

  const handleResendOTP = () => {
    onResendOTP();
    setTimer(60);
    setCanResend(false);
    setOtp(['', '', '', '', '', '']);
    setAutoVerified(false);
    const firstInput = document.getElementById('otp-0');
    if (firstInput) firstInput.focus();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-sm flex items-center justify-center z-[10000] p-4">
      <div className="bg-white rounded-2xl w-full max-w-[450px] max-h-[90vh] overflow-y-auto shadow-2xl shadow-black/20">
        <div className="flex justify-between items-center p-6 border-b-2 border-slate-100 bg-gradient-to-r from-blue-500 to-blue-700 text-white rounded-t-2xl">
          <h2 className="text-xl font-bold m-0">Verify Your Email</h2>
          <button 
            className="bg-white/20 text-white border-none w-9 h-9 rounded-full cursor-pointer transition-all duration-300 hover:bg-white/30 flex items-center justify-center"
            onClick={onClose}
          >
            <X size={20} />
          </button>
        </div>

        <div className="p-6">
          <div className="mb-8 text-center">
            <Check size={48} className="text-emerald-500 mx-auto mb-4" />
            <h3 className="text-2xl font-bold text-slate-800 mb-3">Check your email</h3>
            <p className="text-slate-600 mb-2">We've sent a 6-digit verification code to:</p>
            <p className="text-lg font-bold text-blue-500 bg-blue-50 p-3 rounded-lg inline-block my-3">
              {customerEmail}
            </p>
            <p className="text-slate-700 text-sm font-medium mt-4">Enter the 6-digit code below (auto-verifies)</p>
          </div>

          <div className="flex gap-3 justify-center my-6">
            {otp.map((digit, index) => (
              <input
                key={index}
                id={`otp-${index}`}
                type="text"
                maxLength={1}
                value={digit}
                onChange={(e) => handleOtpChange(index, e.target.value)}
                onKeyDown={(e) => handleKeyDown(index, e)}
                className="w-12 h-14 border-2 border-slate-200 rounded-xl text-center text-2xl font-bold transition-all duration-300 bg-white text-slate-800 focus:outline-none focus:border-blue-500 focus:shadow-[0_0_0_3px_rgba(59,130,246,0.1)]"
                placeholder="0"
                disabled={isLoading}
              />
            ))}
          </div>

          {isLoading && (
            <div className="my-4 text-center text-slate-600">
              <div className="inline-block w-5 h-5 border-2 border-slate-200 border-t-blue-500 rounded-full animate-spin mr-2 align-middle"></div>
              <span className="align-middle">Verifying OTP...</span>
            </div>
          )}

          <div className="mt-6 text-slate-600 text-center">
            <p>
              Didn't receive the code?{' '}
              {canResend ? (
                <button
                  onClick={handleResendOTP}
                  disabled={isResending}
                  className="bg-none border-none text-blue-500 underline cursor-pointer text-sm font-semibold hover:text-blue-700 disabled:text-slate-400 disabled:cursor-not-allowed"
                >
                  {isResending ? 'Sending...' : 'Resend Code'}
                </button>
              ) : (
                <span className="text-red-500 font-bold ml-1">
                  Resend in {timer}s
                </span>
              )}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

// Booking Modal Component
interface BookingModalProps {
  vehicle: Vehicle | null;
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (bookingData: {
    booking_date: string;
    return_date: string;
    total_amount: number;
    location_id: number;
  }) => void;
  isLoading: boolean;
  user: User | null;
}

const BookingModal: React.FC<BookingModalProps> = ({ 
  vehicle, 
  isOpen, 
  onClose, 
  onConfirm, 
  isLoading,
  user 
}) => {
  const today = new Date();
  const defaultDropoff = new Date();
  defaultDropoff.setDate(today.getDate() + 6);

  const [bookingFormData, setBookingFormData] = useState({
    booking_date: today.toISOString().split('T')[0],
    return_date: defaultDropoff.toISOString().split('T')[0],
    location_id: 1
  });

  const locations = [
    { id: 1, name: 'Nairobi CBD' },
    { id: 2, name: 'Jomo Kenyatta Airport' },
    { id: 3, name: 'Mombasa Branch' },
    { id: 4, name: 'Kisumu Office' }
  ];

  const spec = vehicle?.vehicle_specification || {
    manufacturer: 'Unknown',
    model: 'Unknown Model',
    year: new Date().getFullYear(),
    fuel_type: 'Unknown',
    engine_capacity: 0,
    transmission: 'Unknown',
    seating_capacity: 5,
    color: 'Unknown',
    features: 'Standard features'
  };

  // USD to KES conversion function
  const usdToKes = (usdAmount: number): number => {
    if (!usdAmount || usdAmount <= 0) return 0;
    const exchangeRate = 150;
    return Math.round(usdAmount * exchangeRate);
  };

  const priceKES = vehicle ? usdToKes(vehicle.rental_rate) : 0;

  const calculateTotal = () => {
    const pickupDate = new Date(bookingFormData.booking_date);
    const returnDate = new Date(bookingFormData.return_date);
    const totalDays = Math.ceil((returnDate.getTime() - pickupDate.getTime()) / (1000 * 60 * 60 * 24));
    return priceKES * totalDays;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!vehicle || !user) {
      toast.error('Please log in to book a vehicle');
      return;
    }

    const formatDateForBackend = (dateString: string) => {
      const date = new Date(dateString);
      return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')} 10:00:00`;
    };

    const bookingData = {
      booking_date: formatDateForBackend(bookingFormData.booking_date),
      return_date: formatDateForBackend(bookingFormData.return_date),
      total_amount: calculateTotal(),
      location_id: bookingFormData.location_id
    };
    
    onConfirm(bookingData);
  };

  const handleInputChange = (field: string, value: string | number) => {
    setBookingFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-KE', {
      style: 'currency',
      currency: 'KES',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-sm flex items-center justify-center z-[10000] p-4">
      <div className="bg-white rounded-2xl w-full max-w-[700px] max-h-[90vh] overflow-y-auto shadow-2xl shadow-black/20">
        <div className="flex justify-between items-center p-6 border-b-2 border-slate-100 bg-gradient-to-r from-blue-500 to-blue-700 text-white rounded-t-2xl">
          <h2 className="text-xl font-bold m-0">Book {spec.manufacturer} {spec.model}</h2>
          <button 
            className="bg-white/20 text-white border-none w-9 h-9 rounded-full cursor-pointer transition-all duration-300 hover:bg-white/30 flex items-center justify-center"
            onClick={onClose}
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6">
          <div className="mb-6 p-6 bg-gradient-to-br from-slate-50 to-slate-100 rounded-xl border border-slate-200">
            <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
              <span className="w-1.5 h-1.5 bg-blue-500 rounded-full"></span>
              Rental Details
            </h3>
            
            <div className="mb-4">
              <label className="text-sm font-semibold text-slate-700 mb-2 flex items-center gap-1">
                <span className="text-blue-500">•</span> Pickup Location
              </label>
              <select
                value={bookingFormData.location_id}
                onChange={(e) => handleInputChange('location_id', parseInt(e.target.value))}
                required
                className="w-full p-3 border-2 border-slate-200 rounded-lg bg-white text-slate-800 font-medium transition-all duration-300 focus:outline-none focus:border-blue-500 focus:shadow-[0_0_0_3px_rgba(59,130,246,0.1)]"
              >
                {locations.map(location => (
                  <option key={location.id} value={location.id}>
                    {location.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-4 mb-4">
              <div>
                <label className="text-sm font-semibold text-slate-700 mb-2 block">Booking Date</label>
                <input
                  type="date"
                  value={bookingFormData.booking_date}
                  onChange={(e) => handleInputChange('booking_date', e.target.value)}
                  required
                  min={today.toISOString().split('T')[0]}
                  className="w-full p-3 border-2 border-slate-200 rounded-lg bg-white text-slate-800 font-medium transition-all duration-300 focus:outline-none focus:border-blue-500 focus:shadow-[0_0_0_3px_rgba(59,130,246,0.1)]"
                />
              </div>
              <div>
                <label className="text-sm font-semibold text-slate-700 mb-2 block">Return Date</label>
                <input
                  type="date"
                  value={bookingFormData.return_date}
                  onChange={(e) => handleInputChange('return_date', e.target.value)}
                  required
                  min={bookingFormData.booking_date}
                  className="w-full p-3 border-2 border-slate-200 rounded-lg bg-white text-slate-800 font-medium transition-all duration-300 focus:outline-none focus:border-blue-500 focus:shadow-[0_0_0_3px_rgba(59,130,246,0.1)]"
                />
              </div>
            </div>
          </div>

          <div className="mb-6 p-6 bg-gradient-to-r from-blue-500 to-blue-700 rounded-xl text-white">
            <h3 className="text-lg font-bold text-white mb-4">Price Summary</h3>
            <div className="flex flex-col gap-3">
              <div className="flex justify-between items-center py-2 border-b border-white/20">
                <span>Daily Rate</span>
                <span>{formatCurrency(priceKES)} / day</span>
              </div>
              <div className="flex justify-between items-center py-2 border-b border-white/20">
                <span>Rental Period</span>
                <span>
                  {Math.ceil(
                    (new Date(bookingFormData.return_date).getTime() - 
                     new Date(bookingFormData.booking_date).getTime()) / 
                    (1000 * 60 * 60 * 24)
                  )} days
                </span>
              </div>
              <div className="flex justify-between items-center py-4 border-t border-white/30 font-bold text-xl">
                <span>Total Amount</span>
                <span>{formatCurrency(calculateTotal())}</span>
              </div>
            </div>
          </div>

          <div className="flex gap-4 mt-6">
            <button 
              type="button" 
              className="flex-1 py-4 px-6 bg-white text-blue-500 border-2 border-blue-500 rounded-lg font-bold cursor-pointer transition-all duration-300 hover:bg-blue-500 hover:text-white"
              onClick={onClose}
            >
              Cancel
            </button>
            <button 
              type="submit" 
              className="flex-1 py-4 px-6 bg-gradient-to-r from-emerald-500 to-emerald-700 text-white rounded-lg font-bold cursor-pointer transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-emerald-500/40 disabled:bg-slate-400 disabled:cursor-not-allowed disabled:hover:transform-none"
              disabled={isLoading}
            >
              {isLoading ? 'Processing...' : 'Proceed to Verification'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// Main Vehicles Component
const Vehicles = () => {
  const [sortBy, setSortBy] = useState('price_low_high');
  const [filters, setFilters] = useState({
    manufacturer: '',
    fuel_type: '',
    transmission: '',
    seating_capacity: '',
    minPrice: '',
    maxPrice: ''
  });
  const [selectedVehicle, setSelectedVehicle] = useState<Vehicle | null>(null);
  const [isBookingModalOpen, setIsBookingModalOpen] = useState(false);
  const [isOTPModalOpen, setIsOTPModalOpen] = useState(false);
  const [pendingBookingData, setPendingBookingData] = useState<BookingData | null>(null);
  const [isVerifyingOTP, setIsVerifyingOTP] = useState(false);
  const [isResendingOTP, setIsResendingOTP] = useState(false);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [showFilters, setShowFilters] = useState(false);

  const user = useSelector((state: RootState) => state.auth.user);

  // RTK Query hooks
  const { 
    data: allVehicles = [], 
    isLoading: allVehiclesLoading, 
    error: allVehiclesError,
    isSuccess: allVehiclesSuccess
  } = useGetAllVehiclesQuery();

  const { data: manufacturers = [] } = useGetManufacturersQuery();
  const { data: fuelTypes = [] } = useGetFuelTypesQuery();
  const { data: transmissions = [] } = useGetTransmissionsQuery();
  
  const [createBooking, { isLoading: isBookingLoading }] = useCreateBookingMutation();
  const [sendOTP, { isLoading: isSendingOTP }] = useSendOTPMutation();
  const [verifyOTP, { isLoading: isVerifyingOTPBackend }] = useVerifyOTPMutation();
  const [resendOTP, { isLoading: isResendingOTPBackend }] = useResendOTPMutation();

  // USD to KES conversion function
  const usdToKes = (usdAmount: number): number => {
    if (!usdAmount || usdAmount <= 0) return 0;
    const exchangeRate = 150;
    return Math.round(usdAmount * exchangeRate);
  };

  const searchParams = useMemo(() => ({
    manufacturer: filters.manufacturer || undefined,
    fuel_type: filters.fuel_type || undefined,
    transmission: filters.transmission || undefined,
    minPrice: filters.minPrice ? parseFloat(filters.minPrice) : undefined,
    maxPrice: filters.maxPrice ? parseFloat(filters.maxPrice) : undefined,
    seating_capacity: filters.seating_capacity ? parseInt(filters.seating_capacity) : undefined,
  }), [filters]);

  const hasActiveFilters = Object.values(searchParams).some(param => param !== undefined);

  const { 
    data: searchedVehicles = [], 
    isLoading: searchLoading,
    isFetching: searchFetching
  } = useSearchVehiclesQuery(searchParams, {
    skip: !hasActiveFilters
  });

  // Handle booking confirmation
  const handleBookingConfirm = async (formData: {
    booking_date: string;
    return_date: string;
    total_amount: number;
    location_id: number;
  }) => {
    try {
      if (!user || !selectedVehicle) {
        toast.error('Please log in to book a vehicle');
        return;
      }

      const userId = user.user_id;
      if (!userId) {
        toast.error('User ID not found. Please log in again.');
        return;
      }

      console.log('Sending OTP to:', user.email);
      
      const otpResponse = await sendOTP({ 
        email: user.email 
      }).unwrap() as OTPResponse;
      
      console.log('OTP sent successfully:', otpResponse);
      
      if (otpResponse.otp) {
        console.log('DEBUG OTP:', otpResponse.otp);
        toast.info(`DEV: OTP for ${user.email}: ${otpResponse.otp}`);
      }
      
      const completeBookingData: BookingData = {
        user_id: userId,
        vehicle_id: parseInt(selectedVehicle.vehicle_id),
        location_id: formData.location_id,
        booking_date: formData.booking_date,
        return_date: formData.return_date,
        total_amount: formData.total_amount,
        booking_status: 'pending_payment'
      };

      setPendingBookingData(completeBookingData);
      setIsBookingModalOpen(false);
      setIsOTPModalOpen(true);
      
      toast.success('Verification code sent to your email!');
      
    } catch (error: any) {
      console.error('Failed to send OTP:', error);
      const errorMessage = error?.data?.message || 'Failed to send verification code. Please try again.';
      toast.error(`❌ ${errorMessage}`);
    }
  };

  // OTP verification handler
  const handleOTPVerify = async (otp: string) => {
    try {
      setIsVerifyingOTP(true);
      
      if (!pendingBookingData || !user || !selectedVehicle) {
        throw new Error('No pending booking data found or user not logged in');
      }

      console.log('🔐 Starting OTP verification process...', { 
        email: user.email, 
        otp: otp,
        otpLength: otp.length,
        user_id: user.user_id
      });
      
      let verificationResult;
      let lastError = null;

      const attempts = [
        {
          name: 'Primary - otp parameter',
          params: { email: user.email, otp: otp.trim() }
        },
        {
          name: 'Alternative - otp_code parameter', 
          params: { email: user.email, otp_code: otp.trim() }
        },
        {
          name: 'With user_id',
          params: { email: user.email, otp: otp.trim(), user_id: user.user_id }
        },
        {
          name: 'Simple email + code',
          params: { email: user.email, code: otp.trim() }
        },
        {
          name: 'User ID + OTP only',
          params: { user_id: user.user_id, otp: otp.trim() }
        }
      ];

      for (const attempt of attempts) {
        try {
          console.log(`🔄 Attempting ${attempt.name}:`, attempt.params);
          
          verificationResult = await verifyOTP(attempt.params).unwrap();
          console.log(`✅ ${attempt.name} SUCCESS:`, verificationResult);
          
          break;
          
        } catch (error: any) {
          lastError = error;
          console.log(`❌ ${attempt.name} FAILED:`, {
            status: error?.status,
            data: error?.data,
            message: error?.message
          });
          
          await new Promise(resolve => setTimeout(resolve, 100));
        }
      }

      if (!verificationResult && lastError) {
        console.error('💥 ALL OTP verification attempts failed. Last error:', lastError);
        
        if (lastError?.data) {
          console.error('📋 Error details:', lastError.data);
        }
        
        throw new Error(lastError?.data?.message || 'All verification attempts failed. Please check the OTP and try again.');
      }

      console.log('✅ OTP verification completed successfully');
      console.log('📋 Final verification response:', verificationResult);

      if (verificationResult.success) {
        console.log('🎉 OTP verified! Preparing booking data...');
        
        const pendingBooking = {
          ...pendingBookingData,
          vehicle: selectedVehicle,
          user: user,
          otpVerified: true,
          otpVerifiedAt: new Date().toISOString(),
          booking_reference: `BOOK-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
          vehicle_details: selectedVehicle.vehicle_specification,
        };

        try {
          localStorage.setItem('pendingBooking', JSON.stringify(pendingBooking));
          sessionStorage.setItem('pendingBooking', JSON.stringify(pendingBooking));
          console.log('💾 Pending booking stored successfully:', pendingBooking);
        } catch (storageError) {
          console.error('❌ Storage error:', storageError);
          toast.warning('⚠️ Could not save booking data locally. Please complete payment immediately.');
        }

        setIsOTPModalOpen(false);
        setPendingBookingData(null);
        setSelectedVehicle(null);
        
        toast.success('✅ Email verified! Redirecting to complete payment...');
        
        setTimeout(() => {
          window.location.href = '/dashboard';
        }, 2000);
        
      } else {
        throw new Error(verificationResult.message || 'OTP verification failed');
      }
      
    } catch (error: any) {
      console.error('❌ OTP verification failed:', error);
      
      const errorMessage = error?.data?.message || error?.message || 'Invalid verification code. Please try again.';
      toast.error(`❌ ${errorMessage}`);
      
      setTimeout(() => {
        const otpInputs = document.querySelectorAll('.otp-input');
        if (otpInputs.length > 0) {
          (otpInputs[0] as HTMLInputElement).focus();
        }
      }, 1000);
    } finally {
      setIsVerifyingOTP(false);
    }
  };

  // Handle resend OTP
  const handleResendOTP = async () => {
    try {
      setIsResendingOTP(true);
      
      if (!user) {
        throw new Error('User not logged in');
      }

      console.log('Resending OTP to:', user.email);
      
      const resendResponse = await resendOTP({ 
        email: user.email 
      }).unwrap() as OTPResponse;
      
      console.log('OTP resent successfully:', resendResponse);
      
      if (resendResponse.otp) {
        toast.info(`DEV: New OTP for ${user.email}: ${resendResponse.otp}`);
      }
      
      toast.success('📧 New verification code sent to your email!');
    } catch (error: any) {
      console.error('Failed to resend OTP:', error);
      const errorMessage = error?.data?.message || 'Failed to resend verification code. Please try again.';
      toast.error(`❌ ${errorMessage}`);
    } finally {
      setIsResendingOTP(false);
    }
  };

  // Format currency
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-KE', {
      style: 'currency',
      currency: 'KES',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount);
  };

  // Helper functions
  const getVehicleCategory = (vehicle: Vehicle) => {
    const spec = vehicle.vehicle_specification;
    if (!spec) return 'STANDARD';
    
    if (spec.engine_capacity <= 1.5) return 'COMPACT';
    if (spec.engine_capacity <= 2.0) return 'TOURING';
    if (spec.engine_capacity <= 3.0) return 'PREMIUM';
    return 'LUXURY';
  };

  const getVehicleDealInfo = (vehicle: Vehicle) => {
    const baseRateKES = usdToKes(vehicle.rental_rate);
    if (baseRateKES > 15000) return { savings: 2000, dealType: 'WEEKLY SPECIAL' };
    if (baseRateKES > 12000) return { savings: 1200, dealType: 'DAILY DEAL' };
    if (baseRateKES > 9000) return { savings: 750, dealType: 'DAILY DEAL' };
    return { savings: 0, dealType: 'STANDARD' };
  };

  const isLoading = allVehiclesLoading || searchLoading;
  const isFetching = searchFetching;
  const vehiclesToDisplay = hasActiveFilters ? searchedVehicles : allVehicles;

  const sortedVehicles = useMemo(() => {
    if (!vehiclesToDisplay.length) return [];
    
    return [...vehiclesToDisplay].sort((a, b) => {
      switch (sortBy) {
        case 'price_low_high':
          return a.rental_rate - b.rental_rate;
        case 'price_high_low':
          return b.rental_rate - a.rental_rate;
        case 'year_new_old':
          return (b.vehicle_specification?.year || 0) - (a.vehicle_specification?.year || 0);
        case 'year_old_new':
          return (a.vehicle_specification?.year || 0) - (b.vehicle_specification?.year || 0);
        default:
          return 0;
      }
    });
  }, [vehiclesToDisplay, sortBy]);

  const handleFilterChange = (filterType: string, value: string) => {
    setFilters(prev => ({
      ...prev,
      [filterType]: value
    }));
  };

  const clearFilters = () => {
    setFilters({
      manufacturer: '',
      fuel_type: '',
      transmission: '',
      seating_capacity: '',
      minPrice: '',
      maxPrice: ''
    });
    setShowFilters(false);
  };

  const handleBookNow = (vehicle: Vehicle) => {
    if (!user) {
      toast.error('Please log in to book a vehicle');
      return;
    }
    setSelectedVehicle(vehicle);
    setIsBookingModalOpen(true);
  };

  const handleViewModeChange = (mode: 'grid' | 'list') => {
    setViewMode(mode);
  };

  // Vehicle Card Component for Grid View
  const VehicleGridItem = ({ vehicle }: { vehicle: Vehicle }) => {
    const category = getVehicleCategory(vehicle);
    const dealInfo = getVehicleDealInfo(vehicle);
    const spec = vehicle.vehicle_specification;
    const priceKES = usdToKes(vehicle.rental_rate);
    const carImages = [
      vehicle.image1,
      vehicle.image2, 
      vehicle.image3
    ].filter(img => img && img !== 'NULL' && img !== 'null' && img.trim() !== '');

    return (
      <div className="bg-white rounded-2xl overflow-hidden transition-all duration-300 shadow-md hover:shadow-xl hover:-translate-y-1 border border-slate-100 flex flex-col h-full">
        {dealInfo.savings > 0 && (
          <div className="absolute top-4 left-4 bg-gradient-to-r from-red-500 to-red-600 text-white py-1.5 px-3 rounded-full text-xs font-bold z-10 shadow-lg shadow-red-500/30">
            {dealInfo.dealType}
          </div>
        )}

        <ImageCarousel 
          images={carImages}
          alt={`${spec.manufacturer} ${spec.model}`}
          size="grid"
        />

        <div className="p-3 flex justify-between items-start gap-2 flex-shrink-0">
          <div className="flex flex-col gap-0.5 flex-1">
            <span className="text-xs text-emerald-600 font-bold uppercase tracking-wider">{category}</span>
            <span className="text-sm font-bold text-slate-800 leading-tight line-clamp-2">
              {spec.manufacturer} {spec.model}
            </span>
          </div>
          <div className={`py-1 px-2 rounded-lg text-xs font-bold uppercase whitespace-nowrap flex-shrink-0 ${vehicle.availability === 'available' ? 'bg-gradient-to-r from-emerald-500 to-emerald-700 text-white' : 'bg-gradient-to-r from-red-500 to-red-700 text-white'}`}>
            {vehicle.availability}
          </div>
        </div>

        {/* Specifications Grid - 3x2 layout */}
        <div className="p-2 bg-gradient-to-br from-slate-50 to-slate-100 mx-3 rounded-lg border border-slate-200 flex-shrink-0">
          <div className="grid grid-cols-3 grid-rows-2 gap-0.5 w-full">
            <div className="flex flex-col items-center justify-center p-0.5 bg-white rounded border-l-2 border-blue-500 shadow-sm min-h-[28px] text-center">
              <span className="text-[10px] text-slate-500 uppercase font-semibold tracking-tight leading-tight">Year</span>
              <span className="text-xs text-slate-800 font-bold leading-tight">{spec.year}</span>
            </div>
            <div className="flex flex-col items-center justify-center p-0.5 bg-white rounded border-l-2 border-blue-500 shadow-sm min-h-[28px] text-center">
              <span className="text-[10px] text-slate-500 uppercase font-semibold tracking-tight leading-tight">Fuel</span>
              <span className="text-xs text-slate-800 font-bold leading-tight">{spec.fuel_type}</span>
            </div>
            <div className="flex flex-col items-center justify-center p-0.5 bg-white rounded border-l-2 border-blue-500 shadow-sm min-h-[28px] text-center">
              <span className="text-[10px] text-slate-500 uppercase font-semibold tracking-tight leading-tight">Engine</span>
              <span className="text-xs text-slate-800 font-bold leading-tight">{spec.engine_capacity}L</span>
            </div>
            <div className="flex flex-col items-center justify-center p-0.5 bg-white rounded border-l-2 border-blue-500 shadow-sm min-h-[28px] text-center">
              <span className="text-[10px] text-slate-500 uppercase font-semibold tracking-tight leading-tight">Trans</span>
              <span className="text-xs text-slate-800 font-bold leading-tight">{spec.transmission}</span>
            </div>
            <div className="flex flex-col items-center justify-center p-0.5 bg-white rounded border-l-2 border-blue-500 shadow-sm min-h-[28px] text-center">
              <span className="text-[10px] text-slate-500 uppercase font-semibold tracking-tight leading-tight">Seats</span>
              <span className="text-xs text-slate-800 font-bold leading-tight">{spec.seating_capacity}</span>
            </div>
            <div className="flex flex-col items-center justify-center p-0.5 bg-white rounded border-l-2 border-blue-500 shadow-sm min-h-[28px] text-center">
              <span className="text-[10px] text-slate-500 uppercase font-semibold tracking-tight leading-tight">Color</span>
              <span className="text-xs text-slate-800 font-bold leading-tight">{spec.color}</span>
            </div>
          </div>
        </div>

        <div className="p-3 bg-white border-t border-slate-100 mt-auto flex-shrink-0">
          {dealInfo.savings > 0 && (
            <div className="bg-gradient-to-r from-emerald-500 to-emerald-700 text-white py-1 px-2 rounded text-xs font-semibold mb-2 text-center shadow-md shadow-emerald-500/30">
              Save {formatCurrency(dealInfo.savings)}/day
            </div>
          )}
          
          <div className="flex items-center gap-2 mb-2 flex-wrap">
            <div className="flex items-baseline gap-1 flex-1">
              <span className="text-base font-extrabold text-slate-800">{formatCurrency(priceKES)}</span>
              <span className="text-xs text-slate-500">/ day</span>
            </div>
            <div className="text-slate-700 font-semibold text-xs bg-blue-50 py-1 px-2 rounded border border-blue-100 text-center flex-shrink-0">
              {formatCurrency(priceKES * 6)} for 6 days
            </div>
          </div>

          <div className="px-3 pb-3">
            <button 
              className={`w-full py-2.5 bg-gradient-to-r from-blue-500 to-blue-700 text-white rounded-lg text-sm font-bold uppercase tracking-wider cursor-pointer transition-all duration-300 ${vehicle.availability !== 'available' ? 'bg-slate-500 cursor-not-allowed' : 'hover:-translate-y-0.5 hover:shadow-lg hover:shadow-blue-500/40'}`}
              onClick={() => handleBookNow(vehicle)}
              disabled={vehicle.availability !== 'available'}
            >
              {vehicle.availability === 'available' ? 'BOOK NOW' : 'UNAVAILABLE'}
            </button>
          </div>
        </div>
      </div>
    );
  };

  // Vehicle Card Component for List View
  const VehicleListItem = ({ vehicle }: { vehicle: Vehicle }) => {
    const category = getVehicleCategory(vehicle);
    const dealInfo = getVehicleDealInfo(vehicle);
    const spec = vehicle.vehicle_specification;
    const priceKES = usdToKes(vehicle.rental_rate);
    const carImages = [
      vehicle.image1,
      vehicle.image2, 
      vehicle.image3
    ].filter(img => img && img !== 'NULL' && img !== 'null' && img.trim() !== '');

    return (
      <div className="bg-white rounded-2xl overflow-hidden transition-all duration-300 shadow-md hover:shadow-xl hover:-translate-y-0.5 border border-slate-100">
        {dealInfo.savings > 0 && (
          <div className="absolute top-4 left-4 bg-gradient-to-r from-red-500 to-red-600 text-white py-1.5 px-3 rounded-full text-xs font-bold z-10 shadow-lg shadow-red-500/30">
            {dealInfo.dealType}
          </div>
        )}

        <div className="flex gap-4 p-4 items-start">
          <ImageCarousel 
            images={carImages}
            alt={`${spec.manufacturer} ${spec.model}`}
            size="list"
          />

          <div className="flex-1 flex flex-col gap-2">
            <div className="flex justify-between items-start gap-2">
              <div className="flex flex-col gap-0.5 flex-1">
                <span className="text-xs text-emerald-600 font-bold uppercase tracking-wider">{category}</span>
                <span className="text-lg font-bold text-slate-800">
                  {spec.manufacturer} {spec.model} ({spec.year})
                </span>
              </div>
              <div className={`py-1 px-2 rounded-lg text-xs font-bold uppercase whitespace-nowrap flex-shrink-0 ${vehicle.availability === 'available' ? 'bg-gradient-to-r from-emerald-500 to-emerald-700 text-white' : 'bg-gradient-to-r from-red-500 to-red-700 text-white'}`}>
                {vehicle.availability}
              </div>
            </div>

            {/* Specifications Grid - 3x2 layout for list view */}
            <div className="p-3 bg-gradient-to-br from-slate-50 to-slate-100 rounded-lg border border-slate-200">
              <div className="grid grid-cols-3 grid-rows-2 gap-1 w-full">
                <div className="flex flex-col items-center justify-center p-1 bg-white rounded border-l-2 border-blue-500 shadow-sm min-h-[32px] text-center">
                  <span className="text-xs text-slate-500 uppercase font-semibold tracking-tight leading-tight">Fuel</span>
                  <span className="text-sm text-slate-800 font-bold leading-tight">{spec.fuel_type}</span>
                </div>
                <div className="flex flex-col items-center justify-center p-1 bg-white rounded border-l-2 border-blue-500 shadow-sm min-h-[32px] text-center">
                  <span className="text-xs text-slate-500 uppercase font-semibold tracking-tight leading-tight">Engine</span>
                  <span className="text-sm text-slate-800 font-bold leading-tight">{spec.engine_capacity}L</span>
                </div>
                <div className="flex flex-col items-center justify-center p-1 bg-white rounded border-l-2 border-blue-500 shadow-sm min-h-[32px] text-center">
                  <span className="text-xs text-slate-500 uppercase font-semibold tracking-tight leading-tight">Transmission</span>
                  <span className="text-sm text-slate-800 font-bold leading-tight">{spec.transmission}</span>
                </div>
                <div className="flex flex-col items-center justify-center p-1 bg-white rounded border-l-2 border-blue-500 shadow-sm min-h-[32px] text-center">
                  <span className="text-xs text-slate-500 uppercase font-semibold tracking-tight leading-tight">Seats</span>
                  <span className="text-sm text-slate-800 font-bold leading-tight">{spec.seating_capacity}</span>
                </div>
                <div className="flex flex-col items-center justify-center p-1 bg-white rounded border-l-2 border-blue-500 shadow-sm min-h-[32px] text-center">
                  <span className="text-xs text-slate-500 uppercase font-semibold tracking-tight leading-tight">Color</span>
                  <span className="text-sm text-slate-800 font-bold leading-tight">{spec.color}</span>
                </div>
                <div className="flex flex-col items-center justify-center p-1 bg-white rounded border-l-2 border-blue-500 shadow-sm min-h-[32px] text-center">
                  <span className="text-xs text-slate-500 uppercase font-semibold tracking-tight leading-tight">Features</span>
                  <span className="text-sm text-slate-800 font-bold leading-tight">{spec.features || 'Standard'}</span>
                </div>
              </div>
            </div>

            <div className="p-3 bg-gradient-to-br from-slate-50 to-slate-100 rounded-lg border border-slate-200 mt-2">
              <span className="text-sm font-bold text-slate-800 mr-2">Features:</span>
              <span className="text-sm text-slate-600 leading-tight">
                {spec.features || 'Air Conditioning, Bluetooth, Navigation'}
              </span>
            </div>
          </div>

          <div className="flex flex-col gap-2 min-w-[180px] items-end">
            <div className="w-full">
              {dealInfo.savings > 0 && (
                <div className="bg-gradient-to-r from-emerald-500 to-emerald-700 text-white py-1 px-2 rounded text-xs font-semibold mb-2 text-center shadow-md shadow-emerald-500/30">
                  Save {formatCurrency(dealInfo.savings)}/day
                </div>
              )}
              
              <div className="flex flex-col gap-2 mb-3">
                <div className="flex items-baseline gap-1 justify-end">
                  <span className="text-xl font-extrabold text-slate-800">{formatCurrency(priceKES)}</span>
                  <span className="text-sm text-slate-500">/ day</span>
                </div>
                <div className="text-slate-700 font-semibold text-sm bg-blue-50 py-1 px-2 rounded border border-blue-100 text-center">
                  {formatCurrency(priceKES * 6)} for 6 days
                </div>
              </div>

              <button 
                className={`w-full py-3 bg-gradient-to-r from-blue-500 to-blue-700 text-white rounded-lg text-sm font-bold uppercase tracking-wider cursor-pointer transition-all duration-300 ${vehicle.availability !== 'available' ? 'bg-slate-500 cursor-not-allowed' : 'hover:-translate-y-0.5 hover:shadow-lg hover:shadow-blue-500/40'}`}
                onClick={() => handleBookNow(vehicle)}
                disabled={vehicle.availability !== 'available'}
              >
                {vehicle.availability === 'available' ? 'BOOK NOW' : 'UNAVAILABLE'}
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  };

  // Custom CSS for scrollbars and animations
  const CustomCSS = () => (
    <style>
      {`
        .filters-grid::-webkit-scrollbar {
          height: 6px;
        }
        .filters-grid::-webkit-scrollbar-track {
          background: #f1f5f9;
          border-radius: 3px;
        }
        .filters-grid::-webkit-scrollbar-thumb {
          background: #cbd5e1;
          border-radius: 3px;
        }
        .filters-grid::-webkit-scrollbar-thumb:hover {
          background: #94a3b8;
        }
        
        ::-webkit-scrollbar {
          width: 8px;
        }
        ::-webkit-scrollbar-track {
          background: #f1f5f9;
          border-radius: 10px;
        }
        ::-webkit-scrollbar-thumb {
          background: linear-gradient(135deg, #3b82f6, #1d4ed8);
          border-radius: 10px;
        }
        ::-webkit-scrollbar-thumb:hover {
          background: linear-gradient(135deg, #2563eb, #1e40af);
        }
        
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
        
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        
        @keyframes modalSlideIn {
          from {
            opacity: 0;
            transform: translateY(-40px) scale(0.95);
          }
          to {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }
        
        .modal-overlay {
          animation: fadeIn 0.3s ease-out;
        }
        
        .booking-modal, .otp-modal {
          animation: modalSlideIn 0.4s ease-out;
        }
      `}
    </style>
  );

  return (
    <>
      <CustomCSS />
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-slate-100 to-slate-200 text-slate-800 p-4 md:p-6">
        <ToastContainer
          position="top-right"
          autoClose={5000}
          hideProgressBar={false}
          newestOnTop={false}
          closeOnClick
          rtl={false}
          pauseOnFocusLoss
          draggable
          pauseOnHover
          theme="light"
        />

        {/* Compact Header with Controls */}
        <div className="mb-6 space-y-4">
          {/* Title Section */}
          <div className="text-left">
            <h1 className="text-2xl md:text-3xl font-bold bg-gradient-to-r from-slate-800 to-slate-600 bg-clip-text text-transparent">
              Available Vehicles
            </h1>
            <p className="text-sm md:text-base text-slate-600 mt-1">
              Browse and book from our premium collection
            </p>
          </div>

          {/* Controls Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-3 rounded-xl shadow-md border border-slate-100">
            {/* View Mode Toggle */}
            <div className="flex gap-2 bg-slate-50 p-1 rounded-lg border border-slate-200">
              <button
                className={`px-3 py-1.5 border-none rounded-md cursor-pointer transition-all duration-200 flex items-center gap-2 text-sm ${viewMode === 'grid' ? 'bg-gradient-to-r from-blue-500 to-blue-700 text-white shadow-md shadow-blue-500/30' : 'bg-transparent text-slate-500 hover:bg-slate-200 hover:text-slate-700'}`}
                onClick={() => handleViewModeChange('grid')}
              >
                <Grid size={14} />
                Grid
              </button>
              <button
                className={`px-3 py-1.5 border-none rounded-md cursor-pointer transition-all duration-200 flex items-center gap-2 text-sm ${viewMode === 'list' ? 'bg-gradient-to-r from-blue-500 to-blue-700 text-white shadow-md shadow-blue-500/30' : 'bg-transparent text-slate-500 hover:bg-slate-200 hover:text-slate-700'}`}
                onClick={() => handleViewModeChange('list')}
              >
                <List size={14} />
                List
              </button>
            </div>

            {/* Results Count */}
            {!isLoading && sortedVehicles.length > 0 && (
              <div className="text-sm font-medium text-slate-700 bg-blue-50 px-3 py-1.5 rounded-lg border border-blue-100">
                {sortedVehicles.length} vehicle{sortedVehicles.length !== 1 ? 's' : ''}
                {hasActiveFilters && ' found'}
              </div>
            )}

            {/* Sort and Filter Controls */}
            <div className="flex items-center gap-3">
              {/* Sort Dropdown */}
              <div className="relative">
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="pl-8 pr-3 py-1.5 border border-slate-200 rounded-lg bg-white text-sm font-medium text-slate-800 cursor-pointer transition-all duration-200 focus:outline-none focus:border-blue-500 focus:shadow-[0_0_0_3px_rgba(59,130,246,0.1)] appearance-none"
                >
                  <option value="price_low_high">Price: Low to High</option>
                  <option value="price_high_low">Price: High to Low</option>
                  <option value="year_new_old">Year: Newest First</option>
                  <option value="year_old_new">Year: Oldest First</option>
                </select>
                <span className="absolute left-2.5 top-1/2 transform -translate-y-1/2 text-slate-400">
                  <SlidersHorizontal size={14} />
                </span>
              </div>

              {/* Filter Toggle Button */}
              <button
                onClick={() => setShowFilters(!showFilters)}
                className={`px-3 py-1.5 border rounded-lg font-medium text-sm flex items-center gap-2 transition-all duration-200 ${showFilters 
                  ? 'bg-blue-500 text-white border-blue-500' 
                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                }`}
              >
                <Filter size={14} />
                Filters
                {hasActiveFilters && (
                  <span className="w-2 h-2 bg-red-500 rounded-full"></span>
                )}
              </button>

              {/* Clear Filters Button */}
              {hasActiveFilters && (
                <button
                  onClick={clearFilters}
                  className="px-3 py-1.5 bg-slate-100 text-slate-700 rounded-lg font-medium text-sm hover:bg-slate-200 transition-colors border border-slate-200"
                >
                  Clear
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Collapsible Filters Section */}
        {showFilters && (
          <div className="bg-white rounded-xl p-4 mb-6 shadow-md border border-slate-100">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-base font-bold text-slate-800 flex items-center gap-2">
                <Filter size={16} />
                Filter Options
              </h3>
              <button
                onClick={() => setShowFilters(false)}
                className="text-sm text-slate-500 hover:text-slate-700"
              >
                <X size={16} />
              </button>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
              {/* Manufacturer Filter */}
              <div className="flex flex-col gap-1">
                <label className="text-xs font-medium text-slate-700 flex items-center gap-1">
                  <span className="text-blue-500">•</span> Manufacturer
                </label>
                <select
                  value={filters.manufacturer}
                  onChange={(e) => handleFilterChange('manufacturer', e.target.value)}
                  className="p-2 border border-slate-200 rounded-lg text-sm text-slate-800 font-medium transition-all duration-200 focus:outline-none focus:border-blue-500 focus:shadow-[0_0_0_2px_rgba(59,130,246,0.1)] hover:border-slate-300 bg-white"
                >
                  <option value="">All</option>
                  {manufacturers.map((manufacturer: string) => (
                    <option key={manufacturer} value={manufacturer}>
                      {manufacturer}
                    </option>
                  ))}
                </select>
              </div>

              {/* Fuel Type Filter */}
              <div className="flex flex-col gap-1">
                <label className="text-xs font-medium text-slate-700 flex items-center gap-1">
                  <Fuel size={12} />
                  Fuel Type
                </label>
                <select
                  value={filters.fuel_type}
                  onChange={(e) => handleFilterChange('fuel_type', e.target.value)}
                  className="p-2 border border-slate-200 rounded-lg text-sm text-slate-800 font-medium transition-all duration-200 focus:outline-none focus:border-blue-500 focus:shadow-[0_0_0_2px_rgba(59,130,246,0.1)] hover:border-slate-300 bg-white"
                >
                  <option value="">All</option>
                  {fuelTypes.map((fuelType: string) => (
                    <option key={fuelType} value={fuelType}>
                      {fuelType}
                    </option>
                  ))}
                </select>
              </div>

              {/* Transmission Filter */}
              <div className="flex flex-col gap-1">
                <label className="text-xs font-medium text-slate-700 flex items-center gap-1">
                  <Settings size={12} />
                  Transmission
                </label>
                <select
                  value={filters.transmission}
                  onChange={(e) => handleFilterChange('transmission', e.target.value)}
                  className="p-2 border border-slate-200 rounded-lg text-sm text-slate-800 font-medium transition-all duration-200 focus:outline-none focus:border-blue-500 focus:shadow-[0_0_0_2px_rgba(59,130,246,0.1)] hover:border-slate-300 bg-white"
                >
                  <option value="">All</option>
                  {transmissions.map((transmission: string) => (
                    <option key={transmission} value={transmission}>
                      {transmission}
                    </option>
                  ))}
                </select>
              </div>

              {/* Seating Capacity Filter */}
              <div className="flex flex-col gap-1">
                <label className="text-xs font-medium text-slate-700 flex items-center gap-1">
                  <Users size={12} />
                  Seats
                </label>
                <select
                  value={filters.seating_capacity}
                  onChange={(e) => handleFilterChange('seating_capacity', e.target.value)}
                  className="p-2 border border-slate-200 rounded-lg text-sm text-slate-800 font-medium transition-all duration-200 focus:outline-none focus:border-blue-500 focus:shadow-[0_0_0_2px_rgba(59,130,246,0.1)] hover:border-slate-300 bg-white"
                >
                  <option value="">Any</option>
                  <option value="2">2 Seats</option>
                  <option value="4">4 Seats</option>
                  <option value="5">5 Seats</option>
                  <option value="7">7 Seats</option>
                  <option value="8">8+ Seats</option>
                </select>
              </div>

              {/* Min Price Filter */}
              <div className="flex flex-col gap-1">
                <label className="text-xs font-medium text-slate-700">Min Price (KES)</label>
                <input
                  type="number"
                  placeholder="Min"
                  value={filters.minPrice}
                  onChange={(e) => handleFilterChange('minPrice', e.target.value)}
                  className="p-2 border border-slate-200 rounded-lg text-sm text-slate-800 font-medium text-center transition-all duration-200 focus:outline-none focus:border-blue-500 focus:shadow-[0_0_0_2px_rgba(59,130,246,0.1)]"
                />
              </div>

              {/* Max Price Filter */}
              <div className="flex flex-col gap-1">
                <label className="text-xs font-medium text-slate-700">Max Price (KES)</label>
                <input
                  type="number"
                  placeholder="Max"
                  value={filters.maxPrice}
                  onChange={(e) => handleFilterChange('maxPrice', e.target.value)}
                  className="p-2 border border-slate-200 rounded-lg text-sm text-slate-800 font-medium text-center transition-all duration-200 focus:outline-none focus:border-blue-500 focus:shadow-[0_0_0_2px_rgba(59,130,246,0.1)]"
                />
              </div>
            </div>
          </div>
        )}

        {/* Loading States */}
        {isLoading && (
          <div className="flex flex-col items-center justify-center p-12 bg-white rounded-xl shadow-md mb-6">
            <div className="w-10 h-10 border-3 border-slate-200 border-t-blue-500 rounded-full animate-spin mb-4"></div>
            <p className="text-slate-600 font-medium">Loading vehicles...</p>
          </div>
        )}

        {isFetching && (
          <div className="bg-amber-100 text-amber-800 p-3 rounded-lg font-medium mb-4 border border-amber-300 text-center text-sm">
            <p>Updating results...</p>
          </div>
        )}

        {/* Error State */}
        {allVehiclesError && (
          <div className="bg-red-50 text-red-600 p-6 rounded-xl text-center mb-6 border border-red-200">
            <p className="font-medium">Error loading vehicles. Please try again later.</p>
          </div>
        )}

        {/* Vehicles Display */}
        {!isLoading && sortedVehicles.length > 0 && (
          <div className={`mb-8 w-full ${viewMode === 'grid' ? 'grid' : 'flex flex-col'}`}>
            {viewMode === 'grid' ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-8 w-full">
                {sortedVehicles.map((vehicle: Vehicle) => (
                  <VehicleGridItem key={vehicle.vehicle_id} vehicle={vehicle} />
                ))}
              </div>
            ) : (
              <div className="flex flex-col gap-4 mb-8">
                {sortedVehicles.map((vehicle: Vehicle) => (
                  <VehicleListItem key={vehicle.vehicle_id} vehicle={vehicle} />
                ))}
              </div>
            )}
          </div>
        )}

        {/* No Results State */}
        {!isLoading && sortedVehicles.length === 0 && (
          <div className="text-center p-8 bg-white rounded-xl shadow-md mb-8 text-slate-600">
            <Car size={48} className="mx-auto mb-4 text-slate-400" />
            <h3 className="text-lg font-bold text-slate-800 mb-2">No vehicles found</h3>
            <p className="mb-4 text-sm">Try adjusting your filters or search criteria</p>
            <button 
              className="py-2 px-4 bg-gradient-to-r from-slate-600 to-slate-700 text-white rounded-lg font-medium text-sm cursor-pointer transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md hover:shadow-slate-500/30"
              onClick={clearFilters}
            >
              Clear All Filters
            </button>
          </div>
        )}

        {/* Modals */}
        <BookingModal
          vehicle={selectedVehicle}
          isOpen={isBookingModalOpen}
          onClose={() => setIsBookingModalOpen(false)}
          onConfirm={handleBookingConfirm}
          isLoading={isBookingLoading || isSendingOTP}
          user={user}
        />

        <OTPVerification
          isOpen={isOTPModalOpen}
          onClose={() => {
            setIsOTPModalOpen(false);
            setPendingBookingData(null);
          }}
          onVerify={handleOTPVerify}
          isLoading={isVerifyingOTP || isVerifyingOTPBackend}
          customerEmail={user?.email || ''}
          onResendOTP={handleResendOTP}
          isResending={isResendingOTP || isResendingOTPBackend}
        />
      </div>
    </>
  );
};

export default Vehicles;