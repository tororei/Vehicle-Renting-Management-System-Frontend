// src/Features/api/AdminApi.ts
import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

// Define the RootState type based on your store structure
interface RootState {
  auth: {
    token: string | null;
    user: {
      name?: string;
      email?: string;
      role?: string;
    } | null;
  };
}

// User interfaces matching your backend
export interface User {
  user_id: number;
  first_name: string;
  last_name: string;
  email: string;
  contact_phone?: string;
  role: 'admin' | 'user';
  status: 'active' | 'inactive' | 'suspended' | 'pending';
  created_at?: string;
  updated_at?: string;
}

export interface UpdateUserRequest {
  user_id: number;
  first_name?: string;
  last_name?: string;
  email?: string;
  contact_phone?: string;
  role?: 'admin' | 'user';
  status?: 'active' | 'inactive' | 'suspended' | 'pending';
}

// Vehicle interfaces matching your database schema
export interface Vehicle {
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
  daily_rate?: number;
  status: 'available' | 'rented' | 'maintenance' | 'unavailable';
  image_url?: string;
  created_at?: string;
  updated_at?: string;
}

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
  daily_rate?: number;
  status: 'available' | 'rented' | 'maintenance' | 'unavailable';
  image_url?: string;
}

export interface UpdateVehicleRequest extends CreateVehicleRequest {
  vehicle_id: number;
}

// Booking interfaces matching your backend
export interface Booking {
  booking_id: number;
  user_id: number;
  vehicle_id: number;
  booking_date: string;
  return_date: string;
  total_amount: number;
  booking_status: 'pending' | 'confirmed' | 'active' | 'completed' | 'cancelled';
  created_at?: string;
  updated_at?: string;
}

export interface UpdateBookingRequest {
  booking_id: number;
  booking_status?: 'pending' | 'confirmed' | 'active' | 'completed' | 'cancelled';
  total_amount?: number;
}

// ===== PAYMENT INTERFACES =====
export interface Payment {
  payment_id: number;
  booking_id: number;
  user_id: number;
  amount: number;
  payment_method: 'credit_card' | 'paypal' | 'bank_transfer' | 'cash' | 'other';
  payment_status: 'pending' | 'completed' | 'failed' | 'refunded' | 'cancelled';
  transaction_id?: string;
  payment_date: string;
  created_at?: string;
  updated_at?: string;
  notes?: string;
}

export interface CreatePaymentRequest {
  booking_id: number;
  user_id: number;
  amount: number;
  payment_method: 'credit_card' | 'paypal' | 'bank_transfer' | 'cash' | 'other';
  payment_status?: 'pending' | 'completed' | 'failed' | 'refunded' | 'cancelled';
  transaction_id?: string;
  payment_date?: string;
  notes?: string;
}

export interface UpdatePaymentRequest {
  payment_id: number;
  amount?: number;
  payment_method?: 'credit_card' | 'paypal' | 'bank_transfer' | 'cash' | 'other';
  payment_status?: 'pending' | 'completed' | 'failed' | 'refunded' | 'cancelled';
  transaction_id?: string;
  notes?: string;
}

export interface PaymentStats {
  total_revenue: number;
  average_payment: number;
  pending_payments: number;
  completed_payments: number;
  failed_payments: number;
  monthly_revenue: Array<{ month: string; revenue: number }>;
  payment_methods: Array<{ method: string; count: number; amount: number }>;
}

export const adminApiSlice = createApi({
  reducerPath: 'adminApi',
  baseQuery: fetchBaseQuery({
    baseUrl: 'http://localhost:3000/api',
    prepareHeaders: (headers, { getState }) => {
      const state = getState() as RootState;
      const token = state.auth.token;
      if (token) {
        headers.set('authorization', `Bearer ${token}`);
      }
      headers.set('Content-Type', 'application/json');
      return headers;
    },
  }),
  tagTypes: ['Users', 'Vehicles', 'Bookings', 'Payments'],
  endpoints: (builder) => ({
    // ===== USER MANAGEMENT =====
    getUsers: builder.query<User[], void>({
      query: () => '/users',
      providesTags: ['Users'],
    }),

    getUserById: builder.query<User, number>({
      query: (user_id) => `/users/${user_id}`,
      providesTags: ['Users'],
    }),

    createUser: builder.mutation<User, Omit<User, 'user_id' | 'created_at' | 'updated_at'>>({
      query: (userData) => ({
        url: '/users',
        method: 'POST',
        body: userData,
      }),
      invalidatesTags: ['Users'],
    }),

    updateUser: builder.mutation<User, UpdateUserRequest>({
      query: ({ user_id, ...updates }) => ({
        url: `/users/${user_id}`,
        method: 'PUT',
        body: updates,
      }),
      invalidatesTags: ['Users'],
    }),

    deleteUser: builder.mutation<void, number>({
      query: (user_id) => ({
        url: `/users/${user_id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Users'],
    }),

    // ===== VEHICLE MANAGEMENT =====
    getVehicles: builder.query<Vehicle[], void>({
      query: () => '/vehicles',
      providesTags: ['Vehicles'],
    }),

    getAvailableVehicles: builder.query<Vehicle[], void>({
      query: () => '/vehicles/available',
      providesTags: ['Vehicles'],
    }),

    getVehiclesByAvailability: builder.query<Vehicle[], string>({
      query: (availability) => `/vehicles/availability/${availability}`,
      providesTags: ['Vehicles'],
    }),

    getVehicleById: builder.query<Vehicle, number>({
      query: (vehicle_id) => `/vehicles/${vehicle_id}`,
      providesTags: ['Vehicles'],
    }),

    createVehicle: builder.mutation<Vehicle, CreateVehicleRequest>({
      query: (vehicleData) => ({
        url: '/vehicles',
        method: 'POST',
        body: vehicleData,
      }),
      invalidatesTags: ['Vehicles'],
    }),

    updateVehicle: builder.mutation<Vehicle, UpdateVehicleRequest>({
      query: ({ vehicle_id, ...vehicleData }) => ({
        url: `/vehicles/${vehicle_id}`,
        method: 'PUT',
        body: vehicleData,
      }),
      invalidatesTags: ['Vehicles'],
    }),

    updateVehicleAvailability: builder.mutation<Vehicle, { vehicle_id: number; status: string }>({
      query: ({ vehicle_id, status }) => ({
        url: `/vehicles/${vehicle_id}/availability`,
        method: 'PATCH',
        body: { status },
      }),
      invalidatesTags: ['Vehicles'],
    }),

    updateVehicleRentalRate: builder.mutation<Vehicle, { vehicle_id: number; daily_rate: number }>({
      query: ({ vehicle_id, daily_rate }) => ({
        url: `/vehicles/${vehicle_id}/rental-rate`,
        method: 'PATCH',
        body: { daily_rate },
      }),
      invalidatesTags: ['Vehicles'],
    }),

    deleteVehicle: builder.mutation<void, number>({
      query: (vehicle_id) => ({
        url: `/vehicles/${vehicle_id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Vehicles'],
    }),

    // BOOKING MANAGEMENT 
    getBookings: builder.query<Booking[], void>({
      query: () => '/bookings',
      providesTags: ['Bookings'],
    }),

    getBookingsByUserId: builder.query<Booking[], number>({
      query: (user_id) => `/bookings/user/${user_id}`,
      providesTags: ['Bookings'],
    }),

    getBookingsByStatus: builder.query<Booking[], string>({
      query: (booking_status) => `/bookings/status/${booking_status}`,
      providesTags: ['Bookings'],
    }),

    getBookingById: builder.query<Booking, number>({
      query: (booking_id) => `/bookings/${booking_id}`,
      providesTags: ['Bookings'],
    }),

    createBooking: builder.mutation<Booking, Omit<Booking, 'booking_id' | 'created_at' | 'updated_at'>>({
      query: (bookingData) => ({
        url: '/bookings',
        method: 'POST',
        body: bookingData,
      }),
      invalidatesTags: ['Bookings'],
    }),

    updateBooking: builder.mutation<Booking, UpdateBookingRequest>({
      query: ({ booking_id, ...updates }) => ({
        url: `/bookings/${booking_id}`,
        method: 'PUT',
        body: updates,
      }),
      invalidatesTags: ['Bookings'],
    }),

    updateBookingStatus: builder.mutation<Booking, { booking_id: number; booking_status: string }>({
      query: ({ booking_id, booking_status }) => ({
        url: `/bookings/${booking_id}/status`,
        method: 'PATCH',
        body: { booking_status },
      }),
      invalidatesTags: ['Bookings'],
    }),

    cancelBooking: builder.mutation<Booking, number>({
      query: (booking_id) => ({
        url: `/bookings/${booking_id}/cancel`,
        method: 'PATCH',
      }),
      invalidatesTags: ['Bookings'],
    }),

    deleteBooking: builder.mutation<void, number>({
      query: (booking_id) => ({
        url: `/bookings/${booking_id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Bookings'],
    }),

    // ===== PAYMENT MANAGEMENT =====
    getPayments: builder.query<Payment[], void>({
      query: () => '/payments',
      providesTags: ['Payments'],
    }),

    getPaymentStats: builder.query<PaymentStats, void>({
      query: () => '/payments/stats',
      providesTags: ['Payments'],
    }),

    getPaymentsByUserId: builder.query<Payment[], number>({
      query: (user_id) => `/payments/user/${user_id}`,
      providesTags: ['Payments'],
    }),

    getPaymentsByStatus: builder.query<Payment[], string>({
      query: (payment_status) => `/payments/status/${payment_status}`,
      providesTags: ['Payments'],
    }),

    getPaymentsByBookingId: builder.query<Payment[], number>({
      query: (booking_id) => `/payments/booking/${booking_id}`,
      providesTags: ['Payments'],
    }),

    getPaymentById: builder.query<Payment, number>({
      query: (payment_id) => `/payments/${payment_id}`,
      providesTags: ['Payments'],
    }),

    createPayment: builder.mutation<Payment, CreatePaymentRequest>({
      query: (paymentData) => ({
        url: '/payments',
        method: 'POST',
        body: paymentData,
      }),
      invalidatesTags: ['Payments', 'Bookings'],
    }),

    updatePayment: builder.mutation<Payment, UpdatePaymentRequest>({
      query: ({ payment_id, ...updates }) => ({
        url: `/payments/${payment_id}`,
        method: 'PUT',
        body: updates,
      }),
      invalidatesTags: ['Payments'],
    }),

    updatePaymentStatus: builder.mutation<Payment, { payment_id: number; payment_status: string }>({
      query: ({ payment_id, payment_status }) => ({
        url: `/payments/${payment_id}/status`,
        method: 'PATCH',
        body: { payment_status },
      }),
      invalidatesTags: ['Payments', 'Bookings'],
    }),

    processRefund: builder.mutation<Payment, { payment_id: number; refund_amount: number; reason?: string }>({
      query: ({ payment_id, refund_amount, reason }) => ({
        url: `/payments/${payment_id}/refund`,
        method: 'POST',
        body: { refund_amount, reason },
      }),
      invalidatesTags: ['Payments', 'Bookings'],
    }),

    deletePayment: builder.mutation<void, number>({
      query: (payment_id) => ({
        url: `/payments/${payment_id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Payments'],
    }),

    // ===== FINANCIAL REPORTS =====
    generateFinancialReport: builder.mutation<{ report_id: string; download_url: string }, { 
      start_date: string; 
      end_date: string;
      report_type: 'daily' | 'weekly' | 'monthly' | 'custom';
      include_details?: boolean;
    }>({
      query: (reportData) => ({
        url: '/reports/financial',
        method: 'POST',
        body: reportData,
      }),
    }),

    // ===== DASHBOARD STATISTICS =====
    getDashboardStats: builder.query<{
      total_users: number;
      total_vehicles: number;
      total_bookings: number;
      total_revenue: number;
      active_bookings: number;
      pending_payments: number;
      recent_bookings: Booking[];
      recent_payments: Payment[];
    }, void>({
      query: () => '/dashboard/stats',
      providesTags: ['Users', 'Vehicles', 'Bookings', 'Payments'],
    }),
  }),
});

// Export ALL hooks
export const {
  // User Management
  useGetUsersQuery,
  useGetUserByIdQuery,
  useCreateUserMutation,
  useUpdateUserMutation,
  useDeleteUserMutation,
  
  // Vehicle Management
  useGetVehiclesQuery,
  useGetAvailableVehiclesQuery,
  useGetVehiclesByAvailabilityQuery,
  useGetVehicleByIdQuery,
  useCreateVehicleMutation,
  useUpdateVehicleMutation,
  useUpdateVehicleAvailabilityMutation,
  useUpdateVehicleRentalRateMutation,
  useDeleteVehicleMutation,
  
  // Booking Management
  useGetBookingsQuery,
  useGetBookingsByUserIdQuery,
  useGetBookingsByStatusQuery,
  useGetBookingByIdQuery,
  useCreateBookingMutation,
  useUpdateBookingMutation,
  useUpdateBookingStatusMutation,
  useCancelBookingMutation,
  useDeleteBookingMutation,
  
  // Payment Management
  useGetPaymentsQuery,
  useGetPaymentStatsQuery,
  useGetPaymentsByUserIdQuery,
  useGetPaymentsByStatusQuery,
  useGetPaymentsByBookingIdQuery,
  useGetPaymentByIdQuery,
  useCreatePaymentMutation,
  useUpdatePaymentMutation,
  useUpdatePaymentStatusMutation,
  useProcessRefundMutation,
  useDeletePaymentMutation,
  
  // Financial Reports
  useGenerateFinancialReportMutation,
  
  // Dashboard Statistics
  useGetDashboardStatsQuery,
} = adminApiSlice;