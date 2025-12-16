// src/components/Admin/AdminLayout.js
import React from 'react';
import AdminSidebar from './AdminSidebar';
import AdminHeader from './AdminHeader';
import '../../Styles/adminstyles/AdminLayout.css';

// Define TypeScript interfaces for props
interface AdminLayoutProps {
  children: React.ReactNode;
  loading?: boolean;
  error?: any; // Use 'any' to accept RTK Query error types
}

const AdminLayout: React.FC<AdminLayoutProps> = ({ children, loading, error }) => {
  // Helper function to extract error message from RTK Query error
  const getErrorMessage = (error: any): string => {
    if (!error) return 'Unknown error';
    
    if (typeof error === 'string') return error;
    
    if (error.data?.message) return error.data.message;
    
    if (error.message) return error.message;
    
    if (error.status) return `Error ${error.status}`;
    
    return 'Unknown error occurred';
  };

  return (
    <div className="admin-layout">
      <AdminSidebar />
      <div className="admin-main">
        <AdminHeader />
        <main className="admin-content">
          {loading && <div className="loading-spinner">Loading admin data...</div>}
          {error && (
            <div className="error-message">
              Error loading admin data: {getErrorMessage(error)}
            </div>
          )}
          {!loading && !error && children}
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;