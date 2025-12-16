// src/components/Admin/UserManagement.tsx
import React, { useState, useEffect } from 'react';
import { 
  useGetUsersQuery, 
  useUpdateUserMutation, 
  useDeleteUserMutation 
} from '../../Features/api/AdminApi';
import '../../Styles/adminstyles/UserManagement.css';
import { 
  Search, 
  Filter, 
  User, 
  Mail, 
  Phone, 
  Shield, 
  CheckCircle, 
  XCircle, 
  Clock, 
  AlertCircle,
  Edit,
  Trash2,
  Eye,
  Calendar,
  RefreshCw,
  ChevronDown,
  X
} from 'lucide-react';

interface UserData {
  user_id: number;
  first_name: string;
  last_name: string;
  email: string;
  contact_phone: string | null; // CORRECT: Using contact_phone instead of phone_number
  role: string;
  status: string;
  created_at: string;
  updated_at: string;
}

interface EditFormData {
  first_name: string;
  last_name: string;
  email: string;
  contact_phone: string; // CORRECT: Using contact_phone instead of phone_number
  role: string;
  status: string;
}

const UserManagement: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedUser, setSelectedUser] = useState<UserData | null>(null);
  const [editingUser, setEditingUser] = useState<UserData | null>(null);
  const [editFormData, setEditFormData] = useState<EditFormData>({
    first_name: '',
    last_name: '',
    email: '',
    contact_phone: '', // CORRECT: Using contact_phone instead of phone_number
    role: 'user',
    status: 'active'
  });
  
  const { data: users = [], isLoading, error, refetch } = useGetUsersQuery();
  const [updateUser, { isLoading: isUpdating }] = useUpdateUserMutation();
  const [deleteUser, { isLoading: isDeleting }] = useDeleteUserMutation();

  useEffect(() => {
    if (editingUser) {
      setEditFormData({
        first_name: editingUser.first_name || '',
        last_name: editingUser.last_name || '',
        email: editingUser.email || '',
        contact_phone: editingUser.contact_phone || '', // CORRECT: Using contact_phone
        role: editingUser.role || 'user',
        status: editingUser.status || 'active'
      });
    }
  }, [editingUser]);

  const handleStatusUpdate = async (userId: number, newStatus: string) => {
    try {
      await updateUser({ 
        user_id: userId, 
        status: newStatus 
      }).unwrap();
      refetch();
    } catch (err: any) {
      console.error('Failed to update user status:', err);
      alert('Failed to update user status');
    }
  };

  const handleViewDetails = (user: UserData) => {
    setSelectedUser(user);
  };

  const handleEditUser = (user: UserData) => {
    setEditingUser(user);
    setSelectedUser(null);
  };

  const handleCloseDetails = () => {
    setSelectedUser(null);
  };

  const handleCloseEdit = () => {
    setEditingUser(null);
    setEditFormData({
      first_name: '',
      last_name: '',
      email: '',
      contact_phone: '',
      role: 'user',
      status: 'active'
    });
  };

  const handleEditInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setEditFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSaveEdit = async () => {
    if (!editingUser) return;

    try {
      await updateUser({
        user_id: editingUser.user_id,
        ...editFormData
      }).unwrap();
      refetch();
      handleCloseEdit();
    } catch (err: any) {
      console.error('Failed to update user:', err);
      alert('Failed to update user');
    }
  };

  const handleDeleteUser = async (user: UserData) => {
    if (window.confirm(`Are you sure you want to delete user: ${user.first_name} ${user.last_name}? This action cannot be undone.`)) {
      try {
        await deleteUser(user.user_id).unwrap();
        refetch();
        if (selectedUser?.user_id === user.user_id) setSelectedUser(null);
        if (editingUser?.user_id === user.user_id) setEditingUser(null);
      } catch (err: any) {
        console.error('Failed to delete user:', err);
        alert('Failed to delete user');
      }
    }
  };

  // Filter users based on search, role, and status
  const filteredUsers = users.filter(user => {
    const fullName = `${user.first_name} ${user.last_name}`.toLowerCase();
    const matchesSearch = fullName.includes(searchTerm.toLowerCase()) ||
                         user.email?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesRole = roleFilter === 'all' || user.role === roleFilter;
    const matchesStatus = statusFilter === 'all' || user.status === statusFilter;
    return matchesSearch && matchesRole && matchesStatus;
  });

  // Debug: Log user data to see what's coming from API
  useEffect(() => {
    if (users.length > 0) {
      console.log('📋 User data from API:', users[0]);
      console.log('📞 First user contact_phone:', users[0]?.contact_phone);
      console.log('📞 First user phone_number:', (users[0] as any)?.phone_number);
    }
  }, [users]);

  // Status badge helper
  const getStatusBadge = (status: string) => {
    const statusConfig: Record<string, { class: string; label: string; icon: React.ElementType; color: string }> = {
      active: { 
        class: 'status-active', 
        label: 'Active', 
        icon: CheckCircle, 
        color: 'text-emerald-600 bg-emerald-100 border-emerald-200' 
      },
      inactive: { 
        class: 'status-inactive', 
        label: 'Inactive', 
        icon: XCircle, 
        color: 'text-gray-600 bg-gray-100 border-gray-200' 
      },
      suspended: { 
        class: 'status-suspended', 
        label: 'Suspended', 
        icon: AlertCircle, 
        color: 'text-red-600 bg-red-100 border-red-200' 
      },
      pending: { 
        class: 'status-pending', 
        label: 'Pending', 
        icon: Clock, 
        color: 'text-amber-600 bg-amber-100 border-amber-200' 
      }
    };
    
    const config = statusConfig[status] || { 
      class: 'status-default', 
      label: status, 
      icon: User, 
      color: 'text-gray-600 bg-gray-100 border-gray-200' 
    };
    const Icon = config.icon;
    
    return (
      <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full border ${config.color}`}>
        <Icon size={12} />
        <span className="text-xs font-semibold">{config.label}</span>
      </div>
    );
  };

  // Role badge helper
  const getRoleBadge = (role: string) => {
    const roleConfig: Record<string, { class: string; label: string; icon: React.ElementType; color: string }> = {
      admin: { 
        class: 'role-admin', 
        label: 'Admin', 
        icon: Shield, 
        color: 'text-purple-600 bg-purple-100 border-purple-200' 
      },
      user: { 
        class: 'role-user', 
        label: 'User', 
        icon: User, 
        color: 'text-blue-600 bg-blue-100 border-blue-200' 
      }
    };
    
    const config = roleConfig[role] || { 
      class: 'role-default', 
      label: role, 
      icon: User, 
      color: 'text-gray-600 bg-gray-100 border-gray-200' 
    };
    const Icon = config.icon;
    
    return (
      <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full border ${config.color}`}>
        <Icon size={12} />
        <span className="text-xs font-semibold">{config.label}</span>
      </div>
    );
  };

  // Format date
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex flex-col items-center justify-center p-6">
        <div className="relative">
          <div className="w-16 h-16 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin mb-4"></div>
          <User className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-blue-600" size={20} />
        </div>
        <p className="text-gray-600 text-lg font-medium mt-4">Loading users data...</p>
      </div>
    );
  }

  if (error) {
    console.error('Error loading users:', error);
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-8">
        <div className="bg-white rounded-xl shadow-lg p-8 max-w-3xl mx-auto">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-3 bg-red-100 rounded-lg">
              <AlertCircle size={24} className="text-red-600" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-gray-900">Error Loading Users</h2>
              <p className="text-gray-600">Failed to connect to the backend server.</p>
            </div>
          </div>
          
          <div className="space-y-4 mb-6">
            <div className="p-4 bg-red-50 rounded-lg border border-red-200">
              <p className="text-red-700 font-medium">
                Error: {(error as any)?.data?.message || (error as any)?.status || 'Unknown error'}
              </p>
            </div>
            
            <div className="space-y-3">
              <h3 className="font-semibold text-gray-900">Troubleshooting steps:</h3>
              <ul className="space-y-2 text-gray-600">
                <li className="flex items-start gap-2">
                  <CheckCircle size={16} className="text-green-500 mt-0.5 flex-shrink-0" />
                  <span>Ensure backend server is running on http://localhost:3000</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle size={16} className="text-green-500 mt-0.5 flex-shrink-0" />
                  <span>Check if user routes are properly configured</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle size={16} className="text-green-500 mt-0.5 flex-shrink-0" />
                  <span>Verify your authentication token is valid</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle size={16} className="text-green-500 mt-0.5 flex-shrink-0" />
                  <span>Check browser console for detailed error information</span>
                </li>
              </ul>
            </div>
          </div>
          
          <button
            onClick={() => refetch()}
            className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-600 to-blue-700 text-white font-semibold rounded-xl hover:from-blue-700 hover:to-blue-800 transition-all"
          >
            <RefreshCw size={18} />
            Retry Connection
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 font-sans p-4 md:p-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-gradient-to-br from-purple-600 to-purple-800 rounded-xl shadow-lg">
              <User className="text-white" size={28} />
            </div>
            <div>
              <h1 className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-purple-600 to-purple-800 bg-clip-text text-transparent">
                User Management
              </h1>
              <p className="text-gray-600 ml-1">Manage all users, their roles, and account status</p>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <button 
            onClick={() => refetch()}
            disabled={isLoading}
            className="inline-flex items-center gap-2 px-5 py-3 bg-gradient-to-r from-gray-600 to-gray-700 text-white font-semibold rounded-xl hover:from-gray-700 hover:to-gray-800 transition-all hover:-translate-y-0.5 shadow-md hover:shadow-lg disabled:opacity-60 disabled:cursor-not-allowed"
          >
            <RefreshCw size={18} className={isLoading ? 'animate-spin' : ''} />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 mb-8">
        {[
          { 
            label: 'Total Users', 
            value: users.length, 
            icon: User, 
            color: 'from-blue-500 to-blue-700', 
            bg: 'bg-blue-50' 
          },
          { 
            label: 'Active Users', 
            value: users.filter(u => u.status === 'active').length, 
            icon: CheckCircle, 
            color: 'from-emerald-500 to-emerald-700', 
            bg: 'bg-emerald-50' 
          },
          { 
            label: 'Pending Verification', 
            value: users.filter(u => u.status === 'pending').length, 
            icon: Clock, 
            color: 'from-amber-500 to-amber-700', 
            bg: 'bg-amber-50' 
          },
          { 
            label: 'Admins', 
            value: users.filter(u => u.role === 'admin').length, 
            icon: Shield, 
            color: 'from-purple-500 to-purple-700', 
            bg: 'bg-purple-50' 
          },
        ].map((stat, index) => {
          const Icon = stat.icon;
          return (
            <div 
              key={index}
              className="bg-white rounded-xl shadow-lg p-4 transition-all hover:-translate-y-1 hover:shadow-xl border border-gray-100"
            >
              <div className="flex items-center justify-between mb-3">
                <div className={`p-2 rounded-lg ${stat.bg}`}>
                  <div className={`bg-gradient-to-br ${stat.color} bg-clip-text text-transparent`}>
                    <Icon size={20} />
                  </div>
                </div>
                <div className={`text-xs font-semibold px-2 py-1 rounded-full ${stat.bg} bg-gradient-to-br ${stat.color} bg-clip-text text-transparent`}>
                  {stat.label.toUpperCase()}
                </div>
              </div>
              <div className="text-2xl font-bold text-gray-900">{stat.value}</div>
              <div className="h-1 w-full bg-gray-100 rounded-full mt-2 overflow-hidden">
                <div 
                  className={`h-full bg-gradient-to-r ${stat.color} rounded-full`}
                  style={{ width: `${(stat.value / (users.length || 1)) * 100}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>

      {/* Search and Filter Section */}
      <div className="bg-white rounded-xl shadow-lg p-5 mb-8 border border-gray-100">
        <div className="flex flex-col lg:flex-row gap-4 items-center">
          <div className="flex-1 min-w-0 w-full">
            <div className="relative group">
              <Search size={20} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 group-focus-within:text-blue-500 transition-colors" />
              <input
                type="text"
                placeholder="Search users by name or email..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl bg-gray-50 focus:bg-white focus:border-blue-500 focus:ring-3 focus:ring-blue-100 outline-none transition-all group-hover:border-gray-400"
              />
            </div>
          </div>
          
          <div className="flex items-center gap-2 w-full lg:w-auto">
            <div className="p-2 bg-gray-100 rounded-lg">
              <Filter size={18} className="text-gray-600" />
            </div>
            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              className="w-full lg:w-48 px-4 py-3 border border-gray-300 rounded-xl bg-white focus:border-blue-500 focus:ring-3 focus:ring-blue-100 outline-none appearance-none hover:border-gray-400 transition-colors"
            >
              <option value="all">All Roles</option>
              <option value="admin">Admin</option>
              <option value="user">User</option>
            </select>
            <ChevronDown size={16} className="text-gray-500 -ml-7 pointer-events-none" />
          </div>

          <div className="flex items-center gap-2 w-full lg:w-auto">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full lg:w-48 px-4 py-3 border border-gray-300 rounded-xl bg-white focus:border-blue-500 focus:ring-3 focus:ring-blue-100 outline-none appearance-none hover:border-gray-400 transition-colors"
            >
              <option value="all">All Status</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
              <option value="suspended">Suspended</option>
              <option value="pending">Pending</option>
            </select>
            <ChevronDown size={16} className="text-gray-500 -ml-7 pointer-events-none" />
          </div>

          <button 
            className="px-5 py-3 bg-gradient-to-r from-gray-600 to-gray-700 text-white font-semibold rounded-xl hover:from-gray-700 hover:to-gray-800 transition-all hover:-translate-y-0.5 shadow-md hover:shadow-lg w-full lg:w-auto"
            onClick={() => {
              setSearchTerm('');
              setRoleFilter('all');
              setStatusFilter('all');
            }}
          >
            Clear Filters
          </button>
        </div>
      </div>

      {/* Users Table */}
      <div className="bg-white rounded-xl shadow-lg overflow-hidden border border-gray-100">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center p-6 border-b border-gray-200 bg-gradient-to-r from-gray-50 to-white">
          <div className="flex items-center gap-3 mb-4 md:mb-0">
            <div className="p-2 bg-blue-100 rounded-lg">
              <User size={20} className="text-blue-600" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-gray-900">All Users</h3>
              <p className="text-gray-600 text-sm">
                {filteredUsers.length} user{filteredUsers.length !== 1 ? 's' : ''} found
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-2 px-3 py-1.5 bg-blue-50 text-blue-700 text-sm font-semibold rounded-lg">
              <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse"></div>
              Real-time
            </div>
          </div>
        </div>

        {filteredUsers.length === 0 ? (
          <div className="text-center py-16 px-4">
            <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-gray-100 to-gray-200 rounded-2xl text-gray-400 mb-6 shadow-inner">
              <User size={36} />
            </div>
            <h3 className="text-2xl font-bold text-gray-900 mb-3">No users found</h3>
            <p className="text-gray-600 max-w-md mx-auto mb-6">
              Try adjusting your search terms or filters to find what you're looking for.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="py-4 px-6 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                    User Info
                  </th>
                  <th className="py-4 px-6 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                    Contact
                  </th>
                  <th className="py-4 px-6 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                    Role
                  </th>
                  <th className="py-4 px-6 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="py-4 px-6 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                    Join Date
                  </th>
                  <th className="py-4 px-6 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {filteredUsers.map((user) => (
                  <tr 
                    key={user.user_id}
                    className="hover:bg-gray-50 transition-colors duration-150"
                  >
                    <td className="py-4 px-6">
                      <div className="flex items-center">
                        <div className="h-10 w-10 flex-shrink-0">
                          <div className="h-10 w-10 rounded-full bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center text-white font-bold text-lg">
                            {user.first_name?.charAt(0)?.toUpperCase()}
                          </div>
                        </div>
                        <div className="ml-4">
                          <div className="text-sm font-medium text-gray-900">
                            {user.first_name} {user.last_name}
                          </div>
                          <div className="text-xs text-gray-500">
                            ID: #{user.user_id}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="py-4 px-6">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2 text-sm text-gray-900">
                          <Mail size={14} className="text-gray-400" />
                          {user.email}
                        </div>
                        <div className="flex items-center gap-2 text-xs text-gray-500">
                          <Phone size={12} className="text-gray-400" />
                          {/* Access contact_phone instead of phone_number */}
                          {(user as any).contact_phone || (user as any).phone_number || 'No phone'}
                        </div>
                      </div>
                    </td>
                    <td className="py-4 px-6">
                      {getRoleBadge(user.role)}
                    </td>
                    <td className="py-4 px-6">
                      <div className="flex items-center gap-3">
                        {getStatusBadge(user.status)}
                        <select 
                          value={user.status}
                          onChange={(e) => handleStatusUpdate(user.user_id, e.target.value)}
                          disabled={isUpdating}
                          className="text-sm border border-gray-300 rounded-lg px-2 py-1 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 hover:border-gray-400 transition-colors"
                        >
                          <option value="active">Active</option>
                          <option value="inactive">Inactive</option>
                          <option value="suspended">Suspended</option>
                          <option value="pending">Pending</option>
                        </select>
                      </div>
                    </td>
                    <td className="py-4 px-6">
                      <div className="flex items-center gap-2 text-sm text-gray-700">
                        <Calendar size={14} className="text-gray-400" />
                        {formatDate(user.created_at)}
                      </div>
                    </td>
                    <td className="py-4 px-6">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleViewDetails(user)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 bg-gradient-to-r from-blue-600 to-blue-700 text-white text-sm font-semibold rounded-lg hover:from-blue-700 hover:to-blue-800 transition-all"
                        >
                          <Eye size={14} />
                          View
                        </button>
                        <button
                          onClick={() => handleEditUser(user)}
                          disabled={isUpdating}
                          className="inline-flex items-center gap-1 px-3 py-1.5 bg-gradient-to-r from-emerald-600 to-emerald-700 text-white text-sm font-semibold rounded-lg hover:from-emerald-700 hover:to-emerald-800 transition-all disabled:opacity-50"
                        >
                          <Edit size={14} />
                          Edit
                        </button>
                        <button
                          onClick={() => handleDeleteUser(user)}
                          disabled={isDeleting}
                          className="inline-flex items-center gap-1 px-3 py-1.5 bg-gradient-to-r from-red-600 to-red-700 text-white text-sm font-semibold rounded-lg hover:from-red-700 hover:to-red-800 transition-all disabled:opacity-50"
                        >
                          <Trash2 size={14} />
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* View Details Modal */}
      {selectedUser && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center p-4 z-50 backdrop-blur-sm">
          <div 
            className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sticky top-0 bg-white flex justify-between items-center p-6 border-b border-gray-200 z-10">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-gradient-to-br from-purple-600 to-purple-800 rounded-lg">
                  <User size={24} className="text-white" />
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-gray-900">User Details</h2>
                  <p className="text-gray-600 text-sm">View user information and account details</p>
                </div>
              </div>
              <button 
                className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-full transition-colors"
                onClick={handleCloseDetails}
              >
                <X size={24} />
              </button>
            </div>

            <div className="p-6">
              <div className="flex flex-col items-center mb-8">
                <div className="h-24 w-24 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-bold text-4xl mb-4 shadow-lg">
                  {selectedUser.first_name?.charAt(0)?.toUpperCase()}
                </div>
                <h3 className="text-2xl font-bold text-gray-900 mb-1">
                  {selectedUser.first_name} {selectedUser.last_name}
                </h3>
                <p className="text-gray-600">User ID: #{selectedUser.user_id}</p>
              </div>

              <div className="space-y-6">
                <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl p-5 border border-blue-200">
                  <h4 className="flex items-center gap-2 font-bold text-gray-900 mb-5">
                    <User size={18} className="text-blue-600" />
                    Personal Information
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        First Name
                      </label>
                      <div className="px-4 py-3 bg-white rounded-xl border border-gray-300">
                        {selectedUser.first_name}
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        Last Name
                      </label>
                      <div className="px-4 py-3 bg-white rounded-xl border border-gray-300">
                        {selectedUser.last_name}
                      </div>
                    </div>
                    <div className="md:col-span-2">
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        Email Address
                      </label>
                      <div className="px-4 py-3 bg-white rounded-xl border border-gray-300 flex items-center gap-2">
                        <Mail size={16} className="text-gray-400" />
                        {selectedUser.email}
                      </div>
                    </div>
                    <div className="md:col-span-2">
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        Phone Number
                      </label>
                      <div className="px-4 py-3 bg-white rounded-xl border border-gray-300 flex items-center gap-2">
                        <Phone size={16} className="text-gray-400" />
                        {/* Access contact_phone instead of phone_number */}
                        {(selectedUser as any).contact_phone || (selectedUser as any).phone_number || 'Not provided'}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-xl p-5 border border-purple-200">
                  <h4 className="flex items-center gap-2 font-bold text-gray-900 mb-5">
                    <Shield size={18} className="text-purple-600" />
                    Account Information
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        Role
                      </label>
                      <div className="px-4 py-3">
                        {getRoleBadge(selectedUser.role)}
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        Status
                      </label>
                      <div className="px-4 py-3">
                        {getStatusBadge(selectedUser.status)}
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        Member Since
                      </label>
                      <div className="px-4 py-3 bg-white rounded-xl border border-gray-300 flex items-center gap-2">
                        <Calendar size={16} className="text-gray-400" />
                        {formatDate(selectedUser.created_at)}
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        Last Updated
                      </label>
                      <div className="px-4 py-3 bg-white rounded-xl border border-gray-300 flex items-center gap-2">
                        <Calendar size={16} className="text-gray-400" />
                        {formatDate(selectedUser.updated_at)}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-3 p-6 border-t border-gray-200">
              <button
                onClick={() => handleEditUser(selectedUser)}
                className="px-6 py-3 bg-gradient-to-r from-emerald-600 to-emerald-700 text-white font-semibold rounded-xl hover:from-emerald-700 hover:to-emerald-800 transition-all"
              >
                <Edit size={18} className="inline mr-2" />
                Edit User
              </button>
              <button
                onClick={handleCloseDetails}
                className="px-6 py-3 bg-gray-600 text-white font-semibold rounded-xl hover:bg-gray-700 transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit User Modal */}
      {editingUser && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center p-4 z-50 backdrop-blur-sm">
          <div 
            className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sticky top-0 bg-white flex justify-between items-center p-6 border-b border-gray-200 z-10">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-gradient-to-br from-emerald-600 to-emerald-800 rounded-lg">
                  <Edit size={24} className="text-white" />
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-gray-900">Edit User</h2>
                  <p className="text-gray-600 text-sm">Update user information and account settings</p>
                </div>
              </div>
              <button 
                className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-full transition-colors"
                onClick={handleCloseEdit}
                disabled={isUpdating}
              >
                <X size={24} />
              </button>
            </div>

            <div className="p-6">
              <div className="space-y-6">
                <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl p-5 border border-blue-200">
                  <h4 className="flex items-center gap-2 font-bold text-gray-900 mb-5">
                    <User size={18} className="text-blue-600" />
                    Personal Information
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        First Name *
                      </label>
                      <input
                        type="text"
                        name="first_name"
                        value={editFormData.first_name}
                        onChange={handleEditInputChange}
                        required
                        className="w-full px-4 py-3 border border-gray-300 rounded-xl bg-white focus:border-blue-500 focus:ring-3 focus:ring-blue-100 outline-none transition-colors"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        Last Name *
                      </label>
                      <input
                        type="text"
                        name="last_name"
                        value={editFormData.last_name}
                        onChange={handleEditInputChange}
                        required
                        className="w-full px-4 py-3 border border-gray-300 rounded-xl bg-white focus:border-blue-500 focus:ring-3 focus:ring-blue-100 outline-none transition-colors"
                      />
                    </div>
                    <div className="md:col-span-2">
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        Email Address *
                      </label>
                      <input
                        type="email"
                        name="email"
                        value={editFormData.email}
                        onChange={handleEditInputChange}
                        required
                        className="w-full px-4 py-3 border border-gray-300 rounded-xl bg-white focus:border-blue-500 focus:ring-3 focus:ring-blue-100 outline-none transition-colors"
                      />
                    </div>
                    <div className="md:col-span-2">
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        Phone Number
                      </label>
                      <input
                        type="tel"
                        name="contact_phone" // CORRECT: Using contact_phone
                        value={editFormData.contact_phone}
                        onChange={handleEditInputChange}
                        placeholder="Optional"
                        className="w-full px-4 py-3 border border-gray-300 rounded-xl bg-white focus:border-blue-500 focus:ring-3 focus:ring-blue-100 outline-none transition-colors"
                      />
                    </div>
                  </div>
                </div>

                <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-xl p-5 border border-purple-200">
                  <h4 className="flex items-center gap-2 font-bold text-gray-900 mb-5">
                    <Shield size={18} className="text-purple-600" />
                    Account Settings
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        Role
                      </label>
                      <select
                        name="role"
                        value={editFormData.role}
                        onChange={handleEditInputChange}
                        className="w-full px-4 py-3 border border-gray-300 rounded-xl bg-white focus:border-blue-500 focus:ring-3 focus:ring-blue-100 outline-none appearance-none hover:border-gray-400 transition-colors"
                      >
                        <option value="user">User</option>
                        <option value="admin">Admin</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        Status
                      </label>
                      <select
                        name="status"
                        value={editFormData.status}
                        onChange={handleEditInputChange}
                        className="w-full px-4 py-3 border border-gray-300 rounded-xl bg-white focus:border-blue-500 focus:ring-3 focus:ring-blue-100 outline-none appearance-none hover:border-gray-400 transition-colors"
                      >
                        <option value="active">Active</option>
                        <option value="inactive">Inactive</option>
                        <option value="suspended">Suspended</option>
                        <option value="pending">Pending</option>
                      </select>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-3 p-6 border-t border-gray-200">
              <button
                onClick={handleSaveEdit}
                disabled={isUpdating}
                className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-emerald-600 to-emerald-800 text-white font-semibold rounded-xl hover:from-emerald-700 hover:to-emerald-900 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isUpdating ? (
                  <>
                    <RefreshCw size={18} className="animate-spin" />
                    Saving...
                  </>
                ) : (
                  <>
                    <CheckCircle size={18} />
                    Save Changes
                  </>
                )}
              </button>
              <button
                onClick={handleCloseEdit}
                disabled={isUpdating}
                className="px-6 py-3 bg-gray-600 text-white font-semibold rounded-xl hover:bg-gray-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserManagement;