// src/Store/store.js
import { configureStore } from '@reduxjs/toolkit';
import { authApi } from '../Features/api/Authapi';
import { vehicleApi } from '../Features/api/VehiclesApi';
import { adminApiSlice } from '../Features/api/AdminApi';
import { userApi } from '../Features/api/UserApi'; 
import { paymentsApi } from '../Features/api/paymentsApi'; 
import { paystackApi } from '../Features/api/PaystackApi';
import authReducer from '../Features/slices/AuthSlice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    [authApi.reducerPath]: authApi.reducer,
    [vehicleApi.reducerPath]: vehicleApi.reducer,
    [adminApiSlice.reducerPath]: adminApiSlice.reducer,
    [userApi.reducerPath]: userApi.reducer,
    [paymentsApi.reducerPath]: paymentsApi.reducer,
    [paystackApi.reducerPath]: paystackApi.reducer, 
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware()
      .concat(authApi.middleware)
      .concat(vehicleApi.middleware)
      .concat(adminApiSlice.middleware)
      .concat(userApi.middleware)
      .concat(paymentsApi.middleware)
      .concat(paystackApi.middleware), 
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;