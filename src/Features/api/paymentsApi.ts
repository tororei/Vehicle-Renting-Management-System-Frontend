// Features/api/PaymentsApi.ts
import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

export interface Payment {
  payment_id: string;
  booking_id: string;
  amount: number;
  payment_status: 'completed' | 'pending' | 'failed' | 'refunded';
  payment_date: string;
  payment_method: 'credit_card' | 'mpesa' | 'bank_transfer' | 'cash' | 'paystack';
  transaction_id: string;
  created_at: string;
  updated_at: string;
}

// Response interfaces
interface ApiResponse<T> {
  success: boolean;
  message: string;
  data?: T;
}

interface PaystackInitializeData {
  reference: string;
  status: string;
  display_text: string;
  amount_kes: number;
  currency: string;
  payment_method: string;
  provider: string;
  phone: string;
  requires_otp?: boolean;
  paystack_data?: any;
}

interface PaystackVerifyData {
  reference: string;
  status: string;
  amount_paid: number;
  amount_kes: number;
  currency: string;
  paid_at: string;
  payment_method: string;
  provider: string;
  phone: string;
  gateway_response: string;
}

// Request interfaces
interface PaystackInitializeRequest {
  booking_id: string;
  amount: number;
  email?: string;
  phone: string;
  bank_code?: string;
}

interface PaystackVerifyRequest {
  reference: string;
}

interface CreatePaymentRequest {
  booking_id: string;
  amount: number;
  payment_method: 'credit_card' | 'mpesa' | 'bank_transfer' | 'cash' | 'paystack';
  payment_status: 'completed' | 'pending' | 'failed' | 'refunded';
  transaction_id: string;
  payment_date?: string;
}

export const paymentsApi = createApi({
  reducerPath: 'paymentsApi',
  baseQuery: fetchBaseQuery({
    baseUrl: 'http://localhost:3000/api',
    prepareHeaders: (headers) => {
      const token = localStorage.getItem('authToken');
      if (token) {
        headers.set('Authorization', `Bearer ${token}`);
      }
      headers.set('Content-Type', 'application/json');
      return headers;
    },
  }),
  tagTypes: ['Payments'],
  endpoints: (builder) => ({
    // Initialize Paystack payment (M-PESA or Card)
    initializePaystackPayment: builder.mutation<ApiResponse<PaystackInitializeData>, PaystackInitializeRequest>({
      query: (paymentData) => ({
        url: '/payments',
        method: 'POST',
        body: {
          action: 'initialize_paystack', // ✅ Make sure this is included
          booking_id: paymentData.booking_id.toString(),
          amount: paymentData.amount,
          email: paymentData.email,
          phone: paymentData.phone,
          bank_code: paymentData.bank_code || 'mpesa',
          payment_method: 'mpesa' // ✅ Add this
        },
      }),
    }),
    
    // Verify Paystack payment
    verifyPaystackPayment: builder.mutation<ApiResponse<PaystackVerifyData>, PaystackVerifyRequest>({
      query: (referenceData) => ({
        url: '/payments/verify',
        method: 'POST',
        body: referenceData,
      }),
    }),
    
    // Create regular payment (for cash payments)
    createPayment: builder.mutation<ApiResponse<Payment>, CreatePaymentRequest>({
      query: (body) => ({
        url: '/payments',
        method: 'POST',
        body: {
          ...body,
          currency: 'KES',
        },
      }),
      invalidatesTags: ['Payments'],
    }),

    // Get payments by user ID
    getPaymentsByUserId: builder.query<Payment[], string>({
      query: (userId) => `/payments/user/${userId}`,
      transformResponse: (response: ApiResponse<Payment[]>) => {
        return response.data || [];
      },
      providesTags: (result) =>
        result
          ? [
              ...result.map(({ payment_id }) => ({ 
                type: 'Payments' as const, 
                id: payment_id 
              })),
              { type: 'Payments', id: 'LIST' },
            ]
          : [{ type: 'Payments', id: 'LIST' }],
    }),

    // Update payment status
    updatePaymentStatus: builder.mutation<ApiResponse<Payment>, { 
      paymentId: string; 
      status: Payment['payment_status'];
      transaction_id?: string;
    }>({
      query: ({ paymentId, status, transaction_id }) => ({
        url: `/payments/${paymentId}/status`,
        method: 'PATCH',
        body: { 
          payment_status: status,
          transaction_id 
        },
      }),
      invalidatesTags: (result, error, { paymentId }) => [
        { type: 'Payments', id: paymentId },
        { type: 'Payments', id: 'LIST' },
      ],
    }),
  }),
});

export const {
  useInitializePaystackPaymentMutation,
  useVerifyPaystackPaymentMutation,
  useCreatePaymentMutation,
  useGetPaymentsByUserIdQuery,
  useUpdatePaymentStatusMutation,
} = paymentsApi;