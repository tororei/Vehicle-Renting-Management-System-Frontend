import React, { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { toast } from 'sonner';
import { User, Mail, Phone, Calendar, Edit2, Save, X, Shield, CheckCircle, AlertCircle, Key, Globe, UserCheck } from 'lucide-react';
import type { RootState } from '../../../Types/Types';
import { updateUser, clearCredentials } from '../../../Features/slices/AuthSlice';

const ProfileTab: React.FC = () => {
  const user = useSelector((state: RootState) => state.auth.user);
  const dispatch = useDispatch();
  const [isEditing, setIsEditing] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    first_name: '',
    last_name: '',
    email: '',
    phone_number: '',
  });

  const getRegistrationDate = (): string => {
    if (!user?.created_at) return 'Not available';
    
    try {
      const date = new Date(user.created_at);
      return isNaN(date.getTime()) 
        ? 'Not available'
        : date.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
          });
    } catch {
      return 'Not available';
    }
  };

  useEffect(() => {
    if (user) {
      setFormData({
        first_name: user.first_name || '',
        last_name: user.last_name || '',
        email: user.email || '',
        phone_number: user.contact_phone || '',
      });
    }
  }, [user]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSave = async () => {
    if (!user?.user_id) {
      toast.error('User not found. Please login again.');
      return;
    }

    if (!formData.first_name.trim() || !formData.last_name.trim() || !formData.email.trim()) {
      toast.error('Please fill in all required fields');
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) {
      toast.error('Please enter a valid email address');
      return;
    }

    setIsLoading(true);
    const loadingToast = toast.loading('Updating profile...');
    
    try {
      const response = await updateProfileAPI({
        first_name: formData.first_name.trim(),
        last_name: formData.last_name.trim(),
        email: formData.email.trim(),
        contact_phone: formData.phone_number.trim(),
      });
      
      if (response.message === 'Profile updated successfully' || response.success) {
        dispatch(updateUser({
          first_name: formData.first_name.trim(),
          last_name: formData.last_name.trim(),
          email: formData.email.trim(),
          contact_phone: formData.phone_number.trim(),
        }));
        
        setIsEditing(false);
        toast.dismiss(loadingToast);
        toast.success('Profile updated successfully! 🎉');
      } else {
        throw new Error(response.message || 'Failed to update profile');
      }
    } catch (error: any) {
      toast.dismiss(loadingToast);
      
      if (error.message.includes('Unauthorized') || error.message.includes('401')) {
        toast.error('Session expired. Please login again.');
        dispatch(clearCredentials());
      } else if (error.message.includes('Email already exists')) {
        toast.error('Email already exists. Please use a different email.');
      } else {
        toast.error(error.message || 'Failed to update profile. Please try again.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const updateProfileAPI = async (userData: any) => {
    const token = localStorage.getItem('authToken');
    if (!token) throw new Error('No authentication token found.');

    const response = await fetch('http://localhost:3000/api/auth/update-profile', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify(userData),
    });

    if (!response.ok) {
      if (response.status === 401) {
        localStorage.removeItem('authToken');
        localStorage.removeItem('user');
        dispatch(clearCredentials());
        throw new Error('Session expired. Please login again.');
      }
      const errorData = await response.json();
      throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
    }

    return await response.json();
  };

  const handleCancel = () => {
    setFormData({
      first_name: user?.first_name || '',
      last_name: user?.last_name || '',
      email: user?.email || '',
      phone_number: user?.contact_phone || '',
    });
    setIsEditing(false);
    toast.info('Changes discarded');
  };

  const getInitials = () => {
    return `${formData.first_name?.charAt(0) || ''}${formData.last_name?.charAt(0) || ''}`.toUpperCase();
  };

  return (
    <div className="bg-white">
      <div className="px-4 sm:px-6 py-4">
        {/* Header */}
        <div className="mb-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Profile Settings</h1>
              <p className="text-gray-600 text-sm mt-1">Manage your account information and preferences</p>
            </div>
            {!isEditing && (
              <button
                onClick={() => setIsEditing(true)}
                disabled={isLoading}
                className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition-all duration-200 shadow-sm hover:shadow-md"
              >
                <Edit2 size={16} />
                Edit Profile
              </button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column - Profile Card */}
          <div className="lg:col-span-2 space-y-6">
            {/* Profile Card */}
            <div className="bg-white rounded-xl border border-gray-200 shadow-sm">
              {/* Card Header */}
              <div className="p-6 border-b border-gray-100">
                <div className="flex items-start gap-4">
                  <div className="relative">
                    <div className="w-16 h-16 rounded-full bg-gradient-to-r from-blue-500 to-purple-600 flex items-center justify-center text-white text-2xl font-bold shadow-md">
                      {getInitials()}
                    </div>
                    <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-green-500 border-2 border-white rounded-full flex items-center justify-center">
                      <UserCheck size={8} className="text-white" />
                    </div>
                  </div>
                  <div className="flex-1">
                    <h3 className="text-xl font-bold text-gray-900">
                      {formData.first_name} {formData.last_name}
                    </h3>
                    <div className="flex flex-wrap items-center gap-3 text-gray-600 text-sm mt-1">
                      <div className="flex items-center gap-1.5">
                        <Mail size={14} className="text-gray-400" />
                        <span>{formData.email}</span>
                      </div>
                      <div className="hidden sm:flex items-center gap-1.5">
                        <Calendar size={14} className="text-gray-400" />
                        <span>Joined {getRegistrationDate()}</span>
                      </div>
                    </div>
                  </div>
                  <div className="hidden md:flex items-center px-3 py-1.5 bg-gradient-to-r from-yellow-50 to-amber-50 border border-yellow-200 rounded-full">
                    <span className="text-yellow-800 font-semibold text-sm flex items-center gap-1.5">
                      <span className="w-2 h-2 bg-yellow-500 rounded-full animate-pulse"></span>
                      Premium Member
                    </span>
                  </div>
                </div>
              </div>

              {/* Form Fields */}
              <div className="p-6">
                <div className="space-y-6">
                  {/* Name Fields */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        First Name <span className="text-red-500">*</span>
                      </label>
                      {isEditing ? (
                        <input
                          type="text"
                          name="first_name"
                          value={formData.first_name}
                          onChange={handleInputChange}
                          disabled={isLoading}
                          className="w-full px-4 py-3 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200"
                          required
                          placeholder="Enter your first name"
                        />
                      ) : (
                        <div className="px-4 py-3 bg-gray-50 rounded-lg border border-gray-200">
                          <span className="text-gray-900 text-sm">{user?.first_name || 'Not provided'}</span>
                        </div>
                      )}
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Last Name <span className="text-red-500">*</span>
                      </label>
                      {isEditing ? (
                        <input
                          type="text"
                          name="last_name"
                          value={formData.last_name}
                          onChange={handleInputChange}
                          disabled={isLoading}
                          className="w-full px-4 py-3 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200"
                          required
                          placeholder="Enter your last name"
                        />
                      ) : (
                        <div className="px-4 py-3 bg-gray-50 rounded-lg border border-gray-200">
                          <span className="text-gray-900 text-sm">{user?.last_name || 'Not provided'}</span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Email Field */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Email Address <span className="text-red-500">*</span>
                    </label>
                    {isEditing ? (
                      <div className="relative">
                        <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                        <input
                          type="email"
                          name="email"
                          value={formData.email}
                          onChange={handleInputChange}
                          disabled={isLoading}
                          className="w-full px-4 py-3 pl-11 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200"
                          required
                          placeholder="Enter your email address"
                        />
                      </div>
                    ) : (
                      <div className="px-4 py-3 bg-gray-50 rounded-lg border border-gray-200 flex items-center gap-3">
                        <Mail size={18} className="text-gray-400" />
                        <span className="text-gray-900 text-sm">{user?.email || 'Not provided'}</span>
                      </div>
                    )}
                  </div>

                  {/* Phone Field */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Phone Number
                    </label>
                    {isEditing ? (
                      <div className="relative">
                        <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                        <input
                          type="tel"
                          name="phone_number"
                          value={formData.phone_number}
                          onChange={handleInputChange}
                          disabled={isLoading}
                          className="w-full px-4 py-3 pl-11 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200"
                          placeholder="e.g., 0712345678"
                        />
                        <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
                          <span className="text-xs text-gray-500">KE</span>
                        </div>
                      </div>
                    ) : (
                      <div className="px-4 py-3 bg-gray-50 rounded-lg border border-gray-200 flex items-center gap-3">
                        <Phone size={18} className="text-gray-400" />
                        <span className="text-gray-900 text-sm">{user?.contact_phone || 'Not provided'}</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Action Buttons */}
                {isEditing && (
                  <div className="flex items-center gap-3 mt-8 pt-6 border-t border-gray-100">
                    <button
                      onClick={handleSave}
                      disabled={isLoading}
                      className="flex items-center gap-2 px-5 py-3 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition-all duration-200 shadow-sm hover:shadow-md disabled:opacity-60 disabled:cursor-not-allowed"
                    >
                      <Save size={16} />
                      {isLoading ? 'Saving...' : 'Save Changes'}
                    </button>
                    <button
                      onClick={handleCancel}
                      disabled={isLoading}
                      className="flex items-center gap-2 px-5 py-3 border border-gray-300 text-gray-700 text-sm font-medium rounded-lg hover:bg-gray-50 transition-all duration-200"
                    >
                      <X size={16} />
                      Cancel
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Right Column - Side Cards */}
          <div className="space-y-6">
            {/* Account Status Card */}
            <div className="bg-white rounded-xl border border-gray-200 shadow-sm">
              <div className="p-5 border-b border-gray-100">
                <h3 className="font-semibold text-gray-900 text-lg flex items-center gap-2">
                  <Key size={18} className="text-blue-600" />
                  Account Details
                </h3>
              </div>
              
              <div className="p-5">
                <div className="space-y-4">
                  {/* User ID */}
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">User ID</span>
                    <span className="text-sm font-medium text-gray-900 font-mono bg-gray-50 px-3 py-1 rounded-md">
                      {user?.user_id}
                    </span>
                  </div>

                  {/* Member Since */}
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Member Since</span>
                    <span className="text-sm font-medium text-gray-900 bg-gray-50 px-3 py-1 rounded-md">
                      {getRegistrationDate()}
                    </span>
                  </div>

                  {/* Account Status */}
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Account Status</span>
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                      <span className="text-sm font-medium text-green-700 bg-green-50 px-3 py-1 rounded-md">
                        Active
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Security Status */}
            <div className="bg-white rounded-xl border border-gray-200 shadow-sm">
              <div className="p-5 border-b border-gray-100">
                <h3 className="font-semibold text-gray-900 text-lg flex items-center gap-2">
                  <Shield size={18} className="text-blue-600" />
                  Security Status
                </h3>
              </div>
              
              <div className="p-5">
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center gap-3">
                      <Mail size={16} className="text-gray-600" />
                      <div>
                        <p className="text-sm font-medium text-gray-900">Email</p>
                        <p className="text-xs text-gray-500">Primary contact</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 text-green-600 bg-green-50 px-3 py-1 rounded-full">
                      <CheckCircle size={14} />
                      <span className="text-xs font-medium">Verified</span>
                    </div>
                  </div>
                  
                  <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center gap-3">
                      <Phone size={16} className="text-gray-600" />
                      <div>
                        <p className="text-sm font-medium text-gray-900">Phone</p>
                        <p className="text-xs text-gray-500">SMS notifications</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 text-amber-600 bg-amber-50 px-3 py-1 rounded-full">
                      <AlertCircle size={14} />
                      <span className="text-xs font-medium">Pending</span>
                    </div>
                  </div>
                  
                  <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center gap-3">
                      <Key size={16} className="text-gray-600" />
                      <div>
                        <p className="text-sm font-medium text-gray-900">2FA</p>
                        <p className="text-xs text-gray-500">Two-factor auth</p>
                      </div>
                    </div>
                    <span className="text-xs text-gray-500 bg-gray-100 px-3 py-1 rounded-full">
                      Not enabled
                    </span>
                  </div>
                </div>
                
                <button className="w-full mt-4 px-4 py-3 text-sm border border-blue-600 text-blue-600 font-medium rounded-lg hover:bg-blue-50 transition-all duration-200 flex items-center justify-center gap-2">
                  <Shield size={16} />
                  Manage Security Settings
                </button>
              </div>
            </div>

            {/* Quick Tips */}
            <div className="bg-gradient-to-br from-blue-50 to-indigo-50 border border-blue-200 rounded-xl p-5">
              <div className="flex items-center gap-2 mb-3">
                <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center">
                  <span className="text-blue-600">💡</span>
                </div>
                <h4 className="font-semibold text-gray-900">Quick Tips</h4>
              </div>
              <ul className="space-y-3">
                <li className="flex items-start gap-3">
                  <div className="w-6 h-6 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0">
                    <span className="text-blue-600 text-xs">1</span>
                  </div>
                  <p className="text-sm text-gray-700">Keep your contact information updated for booking confirmations</p>
                </li>
                <li className="flex items-start gap-3">
                  <div className="w-6 h-6 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0">
                    <span className="text-blue-600 text-xs">2</span>
                  </div>
                  <p className="text-sm text-gray-700">Verify your phone number to receive SMS notifications</p>
                </li>
                <li className="flex items-start gap-3">
                  <div className="w-6 h-6 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0">
                    <span className="text-blue-600 text-xs">3</span>
                  </div>
                  <p className="text-sm text-gray-700">Enable 2FA for enhanced account security</p>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfileTab;