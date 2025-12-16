// VehiclesApi.ts
import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

// Type definitions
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

interface BookingResponse {
  message: string;
  booking_id: number;
  status: string;
  next_step?: string;
}

export const vehicleApi = createApi({
  reducerPath: 'vehicleApi',
  baseQuery: fetchBaseQuery({
    baseUrl: 'http://localhost:3000/api',
    prepareHeaders: (headers) => {
      const token = localStorage.getItem('token');
      if (token) {
        headers.set('Authorization', `Bearer ${token}`);
      }
      return headers;
    },
  }),
  tagTypes: ['Vehicle', 'Booking', 'OTP'],
  endpoints: (builder) => ({
    // -------------------- VEHICLES --------------------

    // Get all vehicles
    getAllVehicles: builder.query<any[], void>({
      query: () => '/vehicles',
      transformResponse: (response: any) => {
        console.log('=== RAW API RESPONSE ===', response); // Debug log
        
        let vehiclesArray: any[] = [];
        if (response && typeof response === 'object') {
          if ('data' in response && Array.isArray(response.data)) {
            vehiclesArray = response.data;
          } else if (Array.isArray(response)) {
            vehiclesArray = response;
          }
        }

        console.log('Vehicles array after processing:', vehiclesArray); // Debug log

        return vehiclesArray.map(item => {
          // Log each item to see what fields exist
          console.log('Processing vehicle item:', {
            id: item.vehicle_id,
            rental_rate: item.rental_rate,
            amount: item.amount,
            allFields: Object.keys(item)
          });
          
          return {
            vehicle_id: item.vehicle_id,
            vehicle_spec_id: item.vehicle_spec_id,
            // Use rental_rate from database, not amount
            rental_rate: parseFloat(item.rental_rate) || 0, // Changed from item.amount to item.rental_rate
            availability: item.availability || 'available',
            created_at: item.created_at,
            updated_at: item.updated_at,
            image1: item.image1 || null,
            image2: item.image2 || null,
            image3: item.image3 || null,
            vehicle_specification: {
              vehicleSpec_id: item.vehicle_spec_id,
              manufacturer: item.manufacturer || 'Unknown',
              model: item.model || 'Unknown Model',
              year: item.year || new Date().getFullYear(),
              fuel_type: item.fuel_type || 'Petrol',
              engine_capacity: parseFloat(item.engine_capacity) || 0,
              transmission: item.transmission || 'Automatic',
              seating_capacity: item.seating_capacity || 5,
              color: item.color || 'Unknown',
              features: item.features || ''
            }
          };
        });
      },
      providesTags: (result) =>
        result
          ? [
              ...result.map(({ vehicle_id }) => ({ type: 'Vehicle' as const, id: vehicle_id })),
              { type: 'Vehicle', id: 'LIST' },
            ]
          : [{ type: 'Vehicle', id: 'LIST' }],
    }),

    // Search vehicles
    searchVehicles: builder.query<any[], any>({
      query: (params) => ({
        url: '/vehicles/search',
        params: {
          ...params,
          ...(params.search && { search: params.search }),
          ...(params.category && { category: params.category }),
          ...(params.minPrice && { minPrice: params.minPrice }),
          ...(params.maxPrice && { maxPrice: params.maxPrice }),
        },
      }),
      transformResponse: (response: any) => {
        let vehiclesArray: any[] = [];
        if (response && typeof response === 'object') {
          if ('data' in response && Array.isArray(response.data)) {
            vehiclesArray = response.data;
          } else if (Array.isArray(response)) {
            vehiclesArray = response;
          }
        }
        return vehiclesArray.map(item => ({
          vehicle_id: item.vehicle_id,
          vehicle_spec_id: item.vehicle_spec_id,
          // Use rental_rate from database, not amount
          rental_rate: parseFloat(item.rental_rate) || 0, // Changed from item.amount to item.rental_rate
          availability: item.availability || 'available',
          created_at: item.created_at,
          updated_at: item.updated_at,
          image1: item.image1 || null,
          image2: item.image2 || null,
          image3: item.image3 || null,
          vehicle_specification: {
            vehicleSpec_id: item.vehicle_spec_id,
            manufacturer: item.manufacturer || 'Unknown',
            model: item.model || 'Unknown Model',
            year: item.year || new Date().getFullYear(),
            fuel_type: item.fuel_type || 'Petrol',
            engine_capacity: parseFloat(item.engine_capacity) || 0,
            transmission: item.transmission || 'Automatic',
            seating_capacity: item.seating_capacity || 5,
            color: item.color || 'Unknown',
            features: item.features || ''
          }
        }));
      },
      providesTags: (result) =>
        result
          ? [
              ...result.map(({ vehicle_id }) => ({ type: 'Vehicle' as const, id: vehicle_id })),
              { type: 'Vehicle', id: 'LIST' },
            ]
          : [{ type: 'Vehicle', id: 'LIST' }],
    }),

    // Create a new vehicle
    createVehicle: builder.mutation<any, any>({
      query: (vehicleData) => ({
        url: '/vehicles',
        method: 'POST',
        body: vehicleData,
      }),
      invalidatesTags: [{ type: 'Vehicle', id: 'LIST' }],
    }),

    // Update a vehicle
    updateVehicle: builder.mutation<any, { vehicle_id: number; data: any }>({
      query: ({ vehicle_id, data }) => ({
        url: `/vehicles/${vehicle_id}`,
        method: 'PUT',
        body: data,
      }),
      invalidatesTags: ( { vehicle_id }) => [
        { type: 'Vehicle', id: vehicle_id },
        { type: 'Vehicle', id: 'LIST' },
      ],
    }),

    // Update vehicle availability only
    updateVehicleAvailability: builder.mutation<any, { vehicle_id: number; availability: string }>({
      query: ({ vehicle_id, availability }) => ({
        url: `/vehicles/${vehicle_id}/availability`,
        method: 'PATCH',
        body: { availability },
      }),
      invalidatesTags: ( { vehicle_id }) => [
        { type: 'Vehicle', id: vehicle_id },
        { type: 'Vehicle', id: 'LIST' },
      ],
    }),

    // Update vehicle rental rate only
    updateVehicleRentalRate: builder.mutation<any, { vehicle_id: number; amount: number }>({
      query: ({ vehicle_id, amount }) => ({
        url: `/vehicles/${vehicle_id}/rental-rate`,
        method: 'PATCH',
        body: { amount },
      }),
      invalidatesTags: (result, error, { vehicle_id }) => [
        { type: 'Vehicle', id: vehicle_id },
        { type: 'Vehicle', id: 'LIST' },
      ],
    }),

    // Delete a vehicle
    deleteVehicle: builder.mutation<any, number>({
      query: (vehicle_id) => ({
        url: `/vehicles/${vehicle_id}`,
        method: 'DELETE',
      }),
      invalidatesTags: [{ type: 'Vehicle', id: 'LIST' }],
    }),

    // -------------------- VEHICLE METADATA --------------------
    getFuelTypes: builder.query<string[], void>({
      query: () => '/vehicles',
      transformResponse: (response: any) => {
        let vehiclesArray: any[] = [];
        if (response && typeof response === 'object') {
          if ('data' in response && Array.isArray(response.data)) {
            vehiclesArray = response.data;
          } else if (Array.isArray(response)) {
            vehiclesArray = response;
          }
        }
        const fuelTypes = Array.from(
          new Set(vehiclesArray.map(vehicle => vehicle.fuel_type).filter(Boolean))
        );
        return fuelTypes.length > 0 ? fuelTypes : ['Petrol', 'Diesel', 'Electric', 'Hybrid'];
      },
    }),

    getManufacturers: builder.query<string[], void>({
      query: () => '/vehicles',
      transformResponse: (response: any) => {
        let vehiclesArray: any[] = [];
        if (response && typeof response === 'object') {
          if ('data' in response && Array.isArray(response.data)) {
            vehiclesArray = response.data;
          } else if (Array.isArray(response)) {
            vehiclesArray = response;
          }
        }
        const manufacturers = Array.from(
          new Set(vehiclesArray.map(vehicle => vehicle.manufacturer).filter(Boolean))
        );
        return manufacturers.length > 0 ? manufacturers : ['Toyota', 'Honda', 'Ford', 'BMW', 'Mercedes'];
      },
    }),

    getTransmissions: builder.query<string[], void>({
      query: () => '/vehicles',
      transformResponse: (response: any) => {
        let vehiclesArray: any[] = [];
        if (response && typeof response === 'object') {
          if ('data' in response && Array.isArray(response.data)) {
            vehiclesArray = response.data;
          } else if (Array.isArray(response)) {
            vehiclesArray = response;
          }
        }
        const transmissions = Array.from(
          new Set(vehiclesArray.map(vehicle => vehicle.transmission).filter(Boolean))
        );
        return transmissions.length > 0 ? transmissions : ['Automatic', 'Manual', 'CVT'];
      },
    }),

    // -------------------- BOOKINGS --------------------
    createBooking: builder.mutation<BookingResponse, any>({
      query: (bookingData) => ({
        url: '/bookings',
        method: 'POST',
        body: bookingData,
      }),
      invalidatesTags: [{ type: 'Booking', id: 'LIST' }],
    }),

    getUserBookings: builder.query<any[], void>({
      query: () => '/bookings/user',
      providesTags: (result) =>
        result
          ? [
              ...result.map(({ booking_id }) => ({ type: 'Booking' as const, id: booking_id })),
              { type: 'Booking', id: 'LIST' },
            ]
          : [{ type: 'Booking', id: 'LIST' }],
    }),

    updateBookingStatus: builder.mutation<any, { bookingId: number; status: string }>({
      query: ({ bookingId, status }) => ({
        url: `/bookings/${bookingId}/status`,
        method: 'PATCH',
        body: { status },
      }),
      invalidatesTags: (result, error, { bookingId }) => [
        { type: 'Booking', id: bookingId },
        { type: 'Booking', id: 'LIST' },
      ],
    }),

    // -------------------- OTP --------------------
    sendOTP: builder.mutation<OTPResponse, { email: string }>({
      query: (data) => ({
        url: '/auth/send-otp',
        method: 'POST',
        body: { email: data.email },
      }),
      invalidatesTags: ['OTP'],
    }),

    verifyOTP: builder.mutation<VerifyOTPResponse, { email: string; otp: string }>({
      query: (data) => ({
        url: '/auth/verify-otp',
        method: 'POST',
        body: { email: data.email, otp: data.otp },
      }),
      invalidatesTags: ['OTP'],
    }),

    verifyOTPAlternative: builder.mutation<VerifyOTPResponse, { email: string; otp_code: string }>({
      query: (data) => ({
        url: '/bookings/verify-otp',
        method: 'POST',
        body: { email: data.email, otp_code: data.otp_code },
      }),
      invalidatesTags: ['OTP'],
    }),

    resendOTP: builder.mutation<OTPResponse, { email: string }>({
      query: (data) => ({
        url: '/auth/resend-otp',
        method: 'POST',
        body: { email: data.email },
      }),
      invalidatesTags: ['OTP'],
    }),
  }),
});

export const {
  useGetAllVehiclesQuery,
  useSearchVehiclesQuery,
  useLazySearchVehiclesQuery,
  useGetFuelTypesQuery,
  useGetManufacturersQuery,
  useGetTransmissionsQuery,

  // ✅ Vehicle Mutations
  useCreateVehicleMutation,
  useUpdateVehicleMutation,
  useUpdateVehicleAvailabilityMutation,
  useUpdateVehicleRentalRateMutation,
  useDeleteVehicleMutation,

  // Booking
  useCreateBookingMutation,
  useGetUserBookingsQuery,
  useUpdateBookingStatusMutation,

  // OTP
  useSendOTPMutation,
  useVerifyOTPMutation,
  useVerifyOTPAlternativeMutation,
  useResendOTPMutation,
} = vehicleApi;