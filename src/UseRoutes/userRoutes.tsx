import React from 'react'
import { Navigate } from 'react-router-dom'
import { useSelector } from 'react-redux'
import type { RootState } from '../Store/store'

interface UserRouteProps {
    children: React.ReactNode
}

const UserRoute: React.FC<UserRouteProps> = ({ children }) => {
    const { isAuthenticated, user } = useSelector((state: RootState) => state.auth)
    
    // Check if user is authenticated
    if (!isAuthenticated || !user) {
        return <Navigate to="/login" replace />
    }

    // Only allow non-admin users (customer/user)
    if (user.user_type !== 'admin') {
        return <>{children}</>
    }
    
    // If admin tries to access user dashboard, redirect to admin dashboard
    return <Navigate to="/admin/dashboard" replace />
}

export default UserRoute