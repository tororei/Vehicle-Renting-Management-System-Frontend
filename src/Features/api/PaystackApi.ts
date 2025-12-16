import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

interface PaystackInitializeRequest {
  email: string;
  amount: number;
  booking_id: string;
  metadata?: {
    booking_details: any;
    vehicle_details: any;
    user_details: any;
  };
}

interface PaystackInitializeResponse {
  success: boolean;
  message: string;
  data?: {
    authorization_url: string;
    access_code: string;
    reference: string;
  };
}

interface PaystackVerifyRequest {
  reference: string;
}

interface PaystackVerifyResponse {
  success: boolean;
  message: string;
  data?: {
    reference: string;
    status: 'success' | 'failed' | 'abandoned';
    amount: number;
    currency: string;
    paid_at: string;
    customer: {
      email: string;
      name: string;
    };
    metadata: any;
  };
}

interface CurrencyConversion {
  kes_to_ngn: number;
}

export const paystackApi = createApi({
  reducerPath: 'paystackApi',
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
  tagTypes: ['Paystack'],
  endpoints: (builder) => ({
    // Initialize Paystack payment
    initializePaystackPayment: builder.mutation<
      PaystackInitializeResponse, 
      PaystackInitializeRequest
    >({
      query: (paymentData) => ({
        url: '/paystack/initialize',
        method: 'POST',
        body: paymentData,
      }),
      invalidatesTags: ['Paystack'],
    }),

    // Verify Paystack payment
    verifyPaystackPayment: builder.mutation<
      PaystackVerifyResponse, 
      PaystackVerifyRequest
    >({
      query: (verificationData) => ({
        url: '/paystack/verify',
        method: 'POST',
        body: verificationData,
      }),
      invalidatesTags: ['Paystack'],
    }),

    // Get currency conversion rate
    getCurrencyConversion: builder.query<CurrencyConversion, void>({
      query: () => '/paystack/currency-rate',
      providesTags: ['Paystack'],
    }),
  }),
});

export const {
  useInitializePaystackPaymentMutation,
  useVerifyPaystackPaymentMutation,
  useGetCurrencyConversionQuery,
} = paystackApi;