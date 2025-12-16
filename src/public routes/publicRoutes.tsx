import React from 'react'
import { Navigate } from 'react-router-dom'
import { useSelector } from 'react-redux'
import type { RootState } from '../Store/store'

interface PublicRouteProps {
    children: React.ReactNode
}

const PublicRoute: React.FC<PublicRouteProps> = ({ children }) => {
    const { isAuthenticated, user } = useSelector((state: RootState) => state.auth)
    
    // If user is already authenticated, redirect to appropriate dashboard
    if (isAuthenticated && user) {
        // Check user_type
        if (user.user_type === 'admin') {
            return <Navigate to="/admin/dashboard" replace />
        }
        
        // All other users (customer/user) go to dashboard
        return <Navigate to="/dashboard" replace />
    }

    return <>{children}</>
}

export default PublicRoute