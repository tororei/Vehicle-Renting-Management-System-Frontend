// src/App.js - COMPLETE FINAL VERSION
import React from 'react';
import { Provider } from 'react-redux';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { Toaster } from 'sonner';
import { store } from './Store/store';
import Navbar from './components/home/Navbar'; 
import Home from './pages/home';
import Login from './pages/LoginPage';
import Register from './pages/RegisterPage';
import About from './pages/aboutUs';
import Help from './pages/Help';
import Contact from './pages/Contact Us';
import Vehicles from './pages/vehicles'; 
import AdminDashboard from './pages/AdminPage/AdminDashboard'; 
import UserDashboard from '../src/components/User Dashboard/UserDashboard'; 
import PublicRoute from './public routes/publicRoutes';
import UserRoute from './UseRoutes/userRoutes';
import AdminRoute from './Admin Routes/adminRoutes';

// Create a wrapper component to handle conditional navbar rendering
const AppContent = () => {
  const location = useLocation();
  const isAdminRoute = location.pathname.startsWith('/admin');
  const isDashboardRoute = location.pathname.startsWith('/dashboard');
  
  return (
    <>
      {/* Conditional rendering - don't show Navbar on admin or dashboard pages */}
      {!isAdminRoute && !isDashboardRoute && <Navbar />}
      
      {/* Add margin only when Navbar is shown */}
      <div style={{ marginTop: (isAdminRoute || isDashboardRoute) ? '0' : '80px' }}>
        <Routes>
          {/* Public Routes (no auth required) */}
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<About />} />
          <Route path="/help" element={<Help />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/vehicles" element={<Vehicles />} />
          
          {/* Protected Public Routes (redirect if logged in) */}
          <Route path="/login" element={
            <PublicRoute>
              <Login />
            </PublicRoute>
          } />
          <Route path="/register" element={
            <PublicRoute>
              <Register />
            </PublicRoute>
          } />
          
          {/* User Dashboard - Protected for users/customers only */}
          <Route path="/dashboard/*" element={
            <UserRoute>
              <UserDashboard />
            </UserRoute>
          } />
          
          {/* Admin Routes - Protected for admins only */}
          <Route path="/admin/*" element={
            <AdminRoute>
              <AdminDashboard />
            </AdminRoute>
          } />
          
          {/* Utility Routes */}
          <Route path="/home" element={<Navigate to="/" replace />} />
          <Route path="/about-us" element={<Navigate to="/about" replace />} />
          <Route path="/support" element={<Navigate to="/help" replace />} />
          <Route path="/faq" element={<Navigate to="/help" replace />} />
          <Route path="/contact-us" element={<Navigate to="/contact" replace />} />
          <Route path="/cars" element={<Navigate to="/vehicles" replace />} />
          <Route path="/admin" element={<Navigate to="/admin/dashboard" replace />} />
          <Route path="/profile" element={<Navigate to="/dashboard" replace />} />
          <Route path="/my-bookings" element={<Navigate to="/dashboard" replace />} />
          <Route path="/my-account" element={<Navigate to="/dashboard" replace />} />
          
          {/* IMPORTANT: Redirect old /inventory route to /dashboard */}
          <Route path="/inventory" element={<Navigate to="/dashboard" replace />} />
          
          {/* 404 Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
    </>
  );
};

function App() {
  return (
    <Provider store={store}>
      <Router>
        <Toaster 
          position="top-right"
          toastOptions={{
            duration: 4000,
            style: {
              background: '#363636',
              color: '#fff',
            },
          }}
        />
        <AppContent />
      </Router>
    </Provider>
  );
}

export default App;