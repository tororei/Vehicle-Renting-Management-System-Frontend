// Features/api/UserApi.ts
import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import { type BookingsResponse, type ApiResponse, type Booking } from '../../Types/Types';

export const userApi = createApi({
  reducerPath: 'userApi',
  baseQuery: fetchBaseQuery({
    baseUrl: 'http://localhost:3000/api',
    prepareHeaders: (headers, { getState }) => {
      const token = (getState() as any).auth.token;
      if (token) {
        headers.set('authorization', `Bearer ${token}`);
      }
      return headers;
    },
  }),
  tagTypes: ['Bookings', 'User'],
  endpoints: (builder) => ({
    // Get user bookings - matches backend route /api/bookings/user/:user_id
    getUserBookings: builder.query<BookingsResponse, string>({
      query: (userId) => `/bookings/user/${userId}`,
      providesTags: ['Bookings'],
    }),
    
    // Cancel booking - matches backend route /api/bookings/:booking_id/cancel
    cancelBooking: builder.mutation<ApiResponse<null>, string>({
      query: (bookingId) => ({
        url: `/bookings/${bookingId}/cancel`,
        method: 'PATCH',
      }),
      invalidatesTags: ['Bookings'],
    }),

    // Get booking details
    getBookingById: builder.query<ApiResponse<Booking>, string>({
      query: (bookingId) => `/bookings/${bookingId}`,
      providesTags: ['Bookings'],
    }),

    // Update booking
    updateBooking: builder.mutation<ApiResponse<Booking>, { bookingId: string; bookingData: any }>({
      query: ({ bookingId, bookingData }) => ({
        url: `/bookings/${bookingId}`,
        method: 'PUT',
        body: bookingData,
      }),
      invalidatesTags: ['Bookings'],
    }),

    // Create new booking
    createBooking: builder.mutation<ApiResponse<Booking>, any>({
      query: (bookingData) => ({
        url: '/bookings',
        method: 'POST',
        body: bookingData,
      }),
      invalidatesTags: ['Bookings'],
    }),
  }),
});

export const {
  useGetUserBookingsQuery,
  useCancelBookingMutation,
  useGetBookingByIdQuery,
  useUpdateBookingMutation,
  useCreateBookingMutation,
} = userApi;