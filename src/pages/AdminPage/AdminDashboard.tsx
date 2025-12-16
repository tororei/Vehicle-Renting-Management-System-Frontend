// src/pages/AdminPage/AdminDashboard.js
import React from 'react';
import { useSelector } from 'react-redux';
import { Navigate } from 'react-router-dom';
import AdminLayout from '../../components/Admin/AdminLayout';
import AdminRoutes from '../../components/Admin/AdminRoutes';

const AdminDashboard = () => {
  const { user } = useSelector((state: any) => state.auth);
  
  console.log('🎯 AdminDashboard - Current path:', window.location.pathname);
  console.log('🎯 AdminDashboard - User object:', user);
  console.log('🎯 AdminDashboard - User role:', user?.role);
  console.log('🎯 AdminDashboard - User type:', user?.user_type);
  console.log('🎯 AdminDashboard - All user keys:', user ? Object.keys(user) : 'No user');
  
  // Debug: Check what properties actually exist
  if (user) {
    console.log('🎯 User properties:');
    console.log('- role:', user.role);
    console.log('- user_type:', user.user_type);
    console.log('- isAdmin:', user.isAdmin);
    console.log('- user_role:', user.user_role);
    console.log('- type:', user.type);
  }
  
  // Try different role checks
  const isAdmin = user && (
    user.role === 'admin' || 
    user.user_type === 'admin' || 
    user.isAdmin === true ||
    user.user_role === 'admin' ||
    user.type === 'admin'
  );
  
  console.log('🎯 Is user admin?', isAdmin);
  
  if (!isAdmin) {
    console.log('🚫 Redirecting to home - Not admin user');
    return <Navigate to="/" replace />;
  }

  console.log('✅ User is admin, rendering admin layout...');

  return (
    <div className="admin-dashboard">
      <AdminLayout>
        <AdminRoutes />
      </AdminLayout>
    </div>
  );
};

export default AdminDashboard;