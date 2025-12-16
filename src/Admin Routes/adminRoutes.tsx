import React, { useEffect } from 'react'
import { useSelector } from 'react-redux'
import type { RootState } from '../Store/store'
import { Navigate, useLocation } from 'react-router-dom'

interface AdminRouteProps {
    children: React.ReactNode
}

const AdminRoute: React.FC<AdminRouteProps> = ({ children }) => {
    const location = useLocation();
    const { isAuthenticated, user } = useSelector((state: RootState) => state.auth);
    
    // Debug logs
    console.log('🔍 AdminRoute - Path:', location.pathname);
    console.log('🔍 AdminRoute - isAuthenticated:', isAuthenticated);
    console.log('🔍 AdminRoute - user:', user);
    console.log('🔍 AdminRoute - user_type:', user?.user_type);

    // Check if user is authenticated
    if (!isAuthenticated || !user) {
        console.log('❌ AdminRoute - Not authenticated, redirecting to /login');
        return <Navigate to="/login" replace state={{ from: location.pathname }} />
    }

    // Check if user is admin
    if (user.user_type !== 'admin') {
        console.log('⚠️ AdminRoute - User is not admin, user_type:', user.user_type);
        
        // Redirect non-admin users to appropriate dashboard
        if (user.user_type === 'customer' || user.user_type === 'user') {
            console.log('🔄 AdminRoute - Redirecting customer/user to /dashboard');
            return <Navigate to="/dashboard" replace />
        }
        
        console.log('❌ AdminRoute - Unknown user_type, redirecting to /login');
        return <Navigate to="/login" replace />
    }

    console.log('✅ AdminRoute - Allowing access to admin dashboard');
    return <>{children}</>
}

export default AdminRoute