// src/components/Admin/AdminRoutes.tsx
import React from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import DashboardStats from './DashboardStats';
import UserManagement from './UserManagement';
import VehicleManagement from './VehicleManagement';
import RentalManagement from './RentalManagement';
import FinancialManagement from './Financial';
import Analytics from './Analytics';
import SystemManagement from './Settings';

const AdminRoutes = () => {
  const location = useLocation();
  
  console.log('🔄 AdminRoutes - Current location:', location.pathname);
  
  return (
    <Routes>
      {/* Main Admin Routes */}
      <Route path="dashboard" element={<DashboardStats />} />
      <Route path="users" element={<UserManagement />} />
      <Route path="vehicles" element={<VehicleManagement />} />
      <Route path="rentals" element={<RentalManagement />} />
      <Route path="financial" element={<FinancialManagement />} />
      
      {/* ===== ANALYTICS SUB-ROUTES ===== */}
      {/* IMPORTANT: Specific routes must come BEFORE the general route */}
      <Route path="analytics/overview" element={<Analytics />} /> {/* Analytics Overview */}
      <Route path="analytics/performance" element={<Analytics />} /> {/* Performance Analytics */}
      <Route path="analytics/users" element={<Analytics />} /> {/* User Analytics */}
      <Route path="analytics/vehicles" element={<Analytics />} /> {/* Vehicle Analytics */}
      <Route path="analytics/revenue" element={<Analytics />} /> {/* Revenue Analytics */}
      <Route path="analytics/bookings" element={<Analytics />} /> {/* Add Bookings Analytics */}
      <Route path="analytics/geographic" element={<div>Geographic Analytics - Coming Soon</div>} />
      
      {/* Main Analytics Route - This must come AFTER all specific routes */}
      <Route path="analytics" element={<Analytics />} /> {/* Updated to use actual Analytics component */}
      
      {/* ===== SYSTEM MANAGEMENT ROUTES ===== */}
      {/* System sub-routes should come before the main system route */}
      <Route path="system/settings" element={<SystemManagement />} />
      <Route path="system/logs" element={<SystemManagement />} />
      <Route path="system/backup" element={<SystemManagement />} />
      <Route path="system/notifications" element={<SystemManagement />} />
      <Route path="system/roles" element={<SystemManagement />} />
      <Route path="system/api" element={<SystemManagement />} />
      <Route path="system/performance" element={<SystemManagement />} />
      
      {/* Main System Route */}
      <Route path="system" element={<SystemManagement />} />
      
      {/* ===== USER MANAGEMENT SUB-ROUTES ===== */}
      <Route path="users/all" element={<UserManagement />} />
      <Route path="users/add" element={<div>Add New User - Coming Soon</div>} />
      <Route path="users/active" element={<div>Active Users - Coming Soon</div>} />
      <Route path="users/pending" element={<div>Pending Users - Coming Soon</div>} />
      <Route path="users/drivers" element={<div>Drivers Management - Coming Soon</div>} />
      <Route path="users/verifications" element={<div>Pending Verifications - Coming Soon</div>} />
      
      {/* ===== VEHICLE MANAGEMENT SUB-ROUTES ===== */}
      <Route path="vehicles/all" element={<VehicleManagement />} />
      <Route path="vehicles/add" element={<div>Add Vehicle - Coming Soon</div>} />
      <Route path="vehicles/available" element={<div>Available Vehicles - Coming Soon</div>} />
      <Route path="vehicles/rented" element={<div>Rented Vehicles - Coming Soon</div>} />
      <Route path="vehicles/maintenance" element={<div>Vehicle Maintenance - Coming Soon</div>} />
      <Route path="vehicles/fleet" element={<div>Fleet Overview - Coming Soon</div>} />
      
      {/* ===== RENTAL MANAGEMENT SUB-ROUTES ===== */}
      <Route path="rentals/all" element={<RentalManagement />} />
      <Route path="rentals/active" element={<div>Active Rentals - Coming Soon</div>} />
      <Route path="rentals/pending" element={<div>Pending Rentals - Coming Soon</div>} />
      <Route path="rentals/completed" element={<div>Completed Rentals - Coming Soon</div>} />
      <Route path="rentals/cancelled" element={<div>Cancelled Rentals - Coming Soon</div>} />
      <Route path="rentals/upcoming" element={<div>Upcoming Rentals - Coming Soon</div>} />
      
      {/* ===== FINANCIAL MANAGEMENT SUB-ROUTES ===== */}
      <Route path="financial/overview" element={<FinancialManagement />} />
      <Route path="financial/revenue" element={<FinancialManagement />} />
      <Route path="financial/transactions" element={<FinancialManagement />} />
      <Route path="financial/payments" element={<FinancialManagement />} />
      <Route path="financial/reports" element={<div>Financial Reports - Coming Soon</div>} />
      <Route path="financial/invoices" element={<div>Invoices - Coming Soon</div>} />
      <Route path="financial/refunds" element={<div>Refunds Management - Coming Soon</div>} />
      
      {/* ===== CUSTOMER SUPPORT SUB-ROUTES ===== */}
      <Route path="support/tickets" element={<div>Support Tickets - Coming Soon</div>} />
      <Route path="support/chat" element={<div>Live Chat - Coming Soon</div>} />
      <Route path="support/faq" element={<div>FAQ Management - Coming Soon</div>} />
      
      {/* ===== LOCATION MANAGEMENT SUB-ROUTES ===== */}
      <Route path="locations" element={<div>Locations - Coming Soon</div>} />
      <Route path="locations/all" element={<div>All Locations - Coming Soon</div>} />
      <Route path="locations/add" element={<div>Add Location - Coming Soon</div>} />
      
      {/* ===== PROMOTIONS SUB-ROUTES ===== */}
      <Route path="promotions" element={<div>Promotions - Coming Soon</div>} />
      <Route path="promotions/coupons" element={<div>Coupon Codes - Coming Soon</div>} />
      <Route path="promotions/discounts" element={<div>Discounts - Coming Soon</div>} />
      
      {/* ===== INSURANCE SUB-ROUTES ===== */}
      <Route path="insurance" element={<div>Insurance - Coming Soon</div>} />
      <Route path="insurance/policies" element={<div>Insurance Policies - Coming Soon</div>} />
      <Route path="insurance/claims" element={<div>Insurance Claims - Coming Soon</div>} />
      
      {/* Default route - redirect to dashboard if no specific match */}
      <Route path="/" element={<DashboardStats />} />
      <Route path="*" element={<DashboardStats />} />
    </Routes>
  );
};

export default AdminRoutes;