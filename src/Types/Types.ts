// types/index.ts
// User related interfaces
export interface User {
  user_id: number;
  first_name: string;
  last_name: string;
  email: string;
  contact_phone?: string;
  user_type?: string;
  role?: string;
  created_at?: string;
  updated_at?: string;
  is_active?: boolean;
  last_login?: boolean;
}

// Vehicle related interfaces
export interface VehicleSpecification {
  vehicleSpec_id: number;
  manufacturer: string;
  model: string;
  year: number;
  fuel_type: string;
  engine_capacity: number;
  transmission: string;
  seating_capacity: number;
  color: string;
  features: string;
  exterior_image: string;
  interior_image: string;
  additional_image: string;
}

export interface Vehicle {
  vehicle_id: number;
  vehicle_spec_id: number;
  rental_rate: number;
  availability: 'available' | 'unavailable' | 'maintenance' | 'rented';
  created_at: string;
  updated_at: string;
  rating?: number;
  review_count?: number;

  
  // Direct fields
  manufacturer: string;
  model: string;
  year: number;
  fuel_type: string;
  engine_capacity: number;
  transmission: string;
  seating_capacity: number;
  color: string;
  features: string;
  
  // Images
  image1?: string;
  image2?: string;
  image3?: string;
  
  // Optional nested specification
  vehicle_specification?: VehicleSpecification;
  data?: string;
}

// Vehicle Management Types
export interface CreateVehicleRequest {
  manufacturer: string;
  model: string;
  year: number;
  fuel_type: string;
  engine_capacity: number;
  transmission: string;
  seating_capacity: number;
  color: string;
  features: string;
  rental_rate: number;
  availability: 'available' | 'unavailable' | 'maintenance' | 'rented';
  image1?: string;
  image2?: string;
  image3?: string;
}

export interface UpdateVehicleRequest {
  vehicle_id: number;
  manufacturer: string;
  model: string;
  year: number;
  fuel_type: string;
  engine_capacity: number;
  transmission: string;
  seating_capacity: number;
  color: string;
  features: string;
  rental_rate: number;
  availability: 'available' | 'unavailable' | 'maintenance' | 'rented';
  image1?: string;
  image2?: string;
  image3?: string;
}

export interface UpdateVehicleAvailabilityRequest {
  vehicle_id: number;
  availability: 'available' | 'unavailable' | 'maintenance' | 'rented';
}

export interface SearchVehiclesParams {
  search?: string;
  category?: string;
  minPrice?: number;
  maxPrice?: number;
  rating?: number;
  manufacturer?: string;
  fuel_type?: string;
  transmission?: string;
  seating_capacity?: number;
}

// Booking related interfaces
export interface Location {
  location_id: number;
  name: string;
  address: string;
  phone: string;
}

export interface Booking {
  booking_id: number;
  vehicle_id: number;
  user_id: number;
  location_id: number;
  booking_date: string;
  return_date: string;
  total_amount: number;
  booking_status: 'pending' | 'confirmed' | 'active' | 'completed' | 'cancelled';
  payment_status: 'pending' | 'paid' | 'failed' | 'refunded';
  created_at: string;
  updated_at?: string;
  vehicle?: Vehicle;
  location?: Location;
}

export interface UserStats {
  totalBookings: number;
  activeBookings: number;
  totalSpent: number;
  loyaltyPoints: number;
}

// API Response interfaces
export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data?: T;
}

export interface BookingsResponse {
  success: boolean;
  message: string;
  data: Booking;
  
}

export interface VehiclesResponse {
  vehicles: Vehicle[];
}

// Redux State interface
export interface RootState {
  auth: {
    user: User | null;
    token: string | null;
  };
}

// OTP Verification interfaces
export interface OTPResponse {
  success: boolean;
  message: string;
  otp?: string;
}

export interface VerifyOTPResponse {
  success: boolean;
  message: string;
  bookingVerified?: boolean;
}

// Payment interfaces
export interface PaymentData {
  phoneNumber: string;
  amount: number;
  bookingId: number;
  description: string;
}

export interface PaymentResponse {
  success: boolean;
  message: string;
  data?: {
    CheckoutRequestID: string;
    ResponseCode: string;
    ResponseDescription: string;
    MerchantRequestID: string;
  };
}

// Image Carousel Props
export interface ImageCarouselProps {
  images: string[];
  alt: string;
  size?: 'grid' | 'list';
}

// Booking Modal Props
export interface BookingModalProps {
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

// OTP Verification Props
export interface OTPVerificationProps {
  isOpen: boolean;
  onClose: () => void;
  onVerify: (otp: string) => void;
  isLoading: boolean;
  customerEmail: string;
  onResendOTP: () => void;
  isResending: boolean;
}

// Filter State interface
export interface FilterState {
  manufacturer: string;
  fuel_type: string;
  transmission: string;
  seating_capacity: string;
  minPrice: string;
  maxPrice: string;
  search?: string;
  category?: string;
  rating?: string;
}