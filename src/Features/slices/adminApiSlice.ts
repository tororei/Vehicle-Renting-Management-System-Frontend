// // src/features/admin/adminApiSlice.js
// import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

// export const adminApiSlice = createApi({
//   reducerPath: 'adminApi',
//   baseQuery: fetchBaseQuery({
//     baseUrl: '/api/admin',
//     prepareHeaders: (headers, { getState }) => {
//       const token = getState().auth.token;
//       if (token) {
//         headers.set('authorization', `Bearer ${token}`);
//       }
//       return headers;
//     },
//   }),
//   tagTypes: ['AdminStats', 'Users', 'Vehicles', 'Rentals'],
//   endpoints: (builder) => ({
//     // Dashboard Statistics
//     getAdminStats: builder.query({
//       query: () => '/stats',
//       providesTags: ['AdminStats'],
//     }),

//     // User Management
//     getUsers: builder.query({
//       query: (params = {}) => ({
//         url: '/users',
//         params,
//       }),
//       providesTags: ['Users'],
//     }),

//     updateUser: builder.mutation({
//       query: ({ id, ...updates }) => ({
//         url: `/users/${id}`,
//         method: 'PATCH',
//         body: updates,
//       }),
//       invalidatesTags: ['Users', 'AdminStats'],
//     }),

//     // Vehicle Management
//     getVehicles: builder.query({
//       query: (params = {}) => ({
//         url: '/vehicles',
//         params,
//       }),
//       providesTags: ['Vehicles'],
//     }),

//     updateVehicle: builder.mutation({
//       query: ({ id, ...updates }) => ({
//         url: `/vehicles/${id}`,
//         method: 'PATCH',
//         body: updates,
//       }),
//       invalidatesTags: ['Vehicles', 'AdminStats'],
//     }),

//     // Rental Management
//     getRentals: builder.query({
//       query: (params = {}) => ({
//         url: '/rentals',
//         params,
//       }),
//       providesTags: ['Rentals'],
//     }),

//     // Financial Data
//     getFinancialOverview: builder.query({
//       query: (period = 'monthly') => `/financial/overview?period=${period}`,
//     }),
//   }),
// });

// export const {
//   useGetAdminStatsQuery,
//   useGetUsersQuery,
//   useUpdateUserMutation,
//   useGetVehiclesQuery,
//   useUpdateVehicleMutation,
//   useGetRentalsQuery,
//   useGetFinancialOverviewQuery,
// } = adminApiSlice;