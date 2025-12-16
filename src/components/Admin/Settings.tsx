// src/components/Admin/VehicleSystemSettings.tsx
import React, { useState, useEffect } from 'react';
import { toast } from 'sonner';
import {
  Settings,
  Car,
  DollarSign,
  Shield,
  Users,
  Clock,
  Bell,
  Save,
  RefreshCw,
  Globe,
  Key,
  Lock,
  Mail,
  Phone,
  MapPin,
  Calendar,
  Database,
  Server,
  Activity,
  ShieldCheck
} from 'lucide-react';

type SettingsTabType = 'general' | 'booking' | 'financial' | 'security' | 'notifications' | 'integrations';

const VehicleSystemSettings: React.FC = () => {
  const [activeTab, setActiveTab] = useState<SettingsTabType>('general');
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  
  // REAL SYSTEM SETTINGS - This is what you need
  const [systemSettings, setSystemSettings] = useState({
    // Business Information
    business_name: '',
    business_email: '',
    business_phone: '',
    business_address: '',
    
    // General Settings
    currency: 'KES',
    timezone: 'Africa/Nairobi',
    date_format: 'DD/MM/YYYY',
    maintenance_mode: false,
    
    // Booking Settings
    min_driver_age: 21,
    max_driver_age: 75,
    min_rental_hours: 24,
    advance_booking_days: 365,
    same_day_booking: true,
    require_driver_license: true,
    require_insurance: true,
    allow_international_license: true,
    
    // Financial Settings
    tax_rate: 16,
    booking_commission: 10,
    security_deposit_percentage: 20,
    late_return_fee_per_hour: 500,
    cleaning_fee: 1000,
    
    // Security Settings
    session_timeout_minutes: 30,
    max_login_attempts: 5,
    enable_2fa: false,
    password_min_length: 8,
    
    // Notification Settings
    email_notifications: true,
    sms_notifications: true,
    booking_confirmation: true,
    payment_confirmation: true,
    pickup_reminder: true,
    return_reminder: true,
    
    // Payment Settings
    enable_mpesa: true,
    enable_card_payments: true,
    enable_cash_payments: true,
    payment_gateway: 'paystack',
    
    // Policies
    cancellation_policy: '',
    refund_policy: '',
    terms_and_conditions: '',
    privacy_policy: ''
  });

  // Load settings from your backend
  useEffect(() => {
    fetchSystemSettings();
  }, []);

  const fetchSystemSettings = async () => {
    setIsLoading(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:3000/api/system/settings', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        const data = await response.json();
        if (data.success && data.data) {
          setSystemSettings(data.data);
        }
      } else {
        toast.error('Failed to load system settings');
      }
    } catch (error) {
      console.error('Error loading settings:', error);
      toast.error('Failed to load system settings');
    } finally {
      setIsLoading(false);
    }
  };

  // Save settings to your backend
  const handleSaveSettings = async () => {
    setIsSaving(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:3000/api/system/settings', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(systemSettings)
      });

      if (response.ok) {
        toast.success('System settings saved successfully');
      } else {
        throw new Error('Failed to save settings');
      }
    } catch (error) {
      console.error('Error saving settings:', error);
      toast.error('Failed to save settings');
    } finally {
      setIsSaving(false);
    }
  };

  // Update a specific setting
  const updateSetting = (key: keyof typeof systemSettings, value: any) => {
    setSystemSettings(prev => ({
      ...prev,
      [key]: value
    }));
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 p-6 flex items-center justify-center">
        <div className="text-center">
          <RefreshCw className="animate-spin mx-auto text-blue-600 mb-4" size={48} />
          <p className="text-xl text-gray-700">Loading system settings...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      {/* Header */}
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6 mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">System Settings</h1>
            <p className="text-gray-600">Configure your vehicle rental system</p>
          </div>
          
          <div className="flex gap-4">
            <button
              onClick={fetchSystemSettings}
              className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 flex items-center gap-2"
            >
              <RefreshCw size={20} />
              Refresh
            </button>
            
            <button
              onClick={handleSaveSettings}
              disabled={isSaving}
              className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center gap-2 disabled:opacity-50"
            >
              <Save size={20} />
              {isSaving ? 'Saving...' : 'Save Settings'}
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex border-b mb-8">
          {[
            { id: 'general', label: 'General', icon: <Settings size={20} /> },
            { id: 'booking', label: 'Booking', icon: <Calendar size={20} /> },
            { id: 'financial', label: 'Financial', icon: <DollarSign size={20} /> },
            { id: 'security', label: 'Security', icon: <ShieldCheck size={20} /> },
            { id: 'notifications', label: 'Notifications', icon: <Bell size={20} /> },
            { id: 'integrations', label: 'Integrations', icon: <Globe size={20} /> }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as SettingsTabType)}
              className={`flex items-center gap-2 px-6 py-3 font-medium border-b-2 -mb-px ${
                activeTab === tab.id
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              {tab.icon}
              {tab.label}
            </button>
          ))}
        </div>

        {/* General Settings */}
        {activeTab === 'general' && (
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-6">General Settings</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Business Name
                </label>
                <input
                  type="text"
                  value={systemSettings.business_name}
                  onChange={(e) => updateSetting('business_name', e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Business Email
                </label>
                <input
                  type="email"
                  value={systemSettings.business_email}
                  onChange={(e) => updateSetting('business_email', e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Business Phone
                </label>
                <input
                  type="tel"
                  value={systemSettings.business_phone}
                  onChange={(e) => updateSetting('business_phone', e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Currency
                </label>
                <select
                  value={systemSettings.currency}
                  onChange={(e) => updateSetting('currency', e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="KES">KES - Kenyan Shilling</option>
                  <option value="USD">USD - US Dollar</option>
                  <option value="EUR">EUR - Euro</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Timezone
                </label>
                <select
                  value={systemSettings.timezone}
                  onChange={(e) => updateSetting('timezone', e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="Africa/Nairobi">Africa/Nairobi</option>
                  <option value="UTC">UTC</option>
                  <option value="America/New_York">America/New_York</option>
                </select>
              </div>

              <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                <div>
                  <h3 className="font-medium text-gray-900">Maintenance Mode</h3>
                  <p className="text-sm text-gray-600">Temporarily disable the booking system</p>
                </div>
                <button
                  onClick={() => updateSetting('maintenance_mode', !systemSettings.maintenance_mode)}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full ${
                    systemSettings.maintenance_mode ? 'bg-red-600' : 'bg-gray-300'
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${
                      systemSettings.maintenance_mode ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Booking Settings */}
        {activeTab === 'booking' && (
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-6">Booking Settings</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Minimum Driver Age
                </label>
                <input
                  type="number"
                  value={systemSettings.min_driver_age}
                  onChange={(e) => updateSetting('min_driver_age', parseInt(e.target.value))}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Maximum Driver Age
                </label>
                <input
                  type="number"
                  value={systemSettings.max_driver_age}
                  onChange={(e) => updateSetting('max_driver_age', parseInt(e.target.value))}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Minimum Rental Hours
                </label>
                <input
                  type="number"
                  value={systemSettings.min_rental_hours}
                  onChange={(e) => updateSetting('min_rental_hours', parseInt(e.target.value))}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Advance Booking Days
                </label>
                <input
                  type="number"
                  value={systemSettings.advance_booking_days}
                  onChange={(e) => updateSetting('advance_booking_days', parseInt(e.target.value))}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Cancellation Policy
                </label>
                <textarea
                  value={systemSettings.cancellation_policy}
                  onChange={(e) => updateSetting('cancellation_policy', e.target.value)}
                  rows={4}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Enter your cancellation policy..."
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Refund Policy
                </label>
                <textarea
                  value={systemSettings.refund_policy}
                  onChange={(e) => updateSetting('refund_policy', e.target.value)}
                  rows={4}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Enter your refund policy..."
                />
              </div>

              {/* Toggles */}
              <div className="space-y-4">
                <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div>
                    <h3 className="font-medium text-gray-900">Same Day Booking</h3>
                    <p className="text-sm text-gray-600">Allow bookings for same day pickup</p>
                  </div>
                  <button
                    onClick={() => updateSetting('same_day_booking', !systemSettings.same_day_booking)}
                    className={`relative inline-flex h-6 w-11 items-center rounded-full ${
                      systemSettings.same_day_booking ? 'bg-green-600' : 'bg-gray-300'
                    }`}
                  >
                    <span
                      className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${
                        systemSettings.same_day_booking ? 'translate-x-6' : 'translate-x-1'
                      }`}
                    />
                  </button>
                </div>

                <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div>
                    <h3 className="font-medium text-gray-900">Require Driver License</h3>
                    <p className="text-sm text-gray-600">All bookings require valid driver license</p>
                  </div>
                  <button
                    onClick={() => updateSetting('require_driver_license', !systemSettings.require_driver_license)}
                    className={`relative inline-flex h-6 w-11 items-center rounded-full ${
                      systemSettings.require_driver_license ? 'bg-green-600' : 'bg-gray-300'
                    }`}
                  >
                    <span
                      className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${
                        systemSettings.require_driver_license ? 'translate-x-6' : 'translate-x-1'
                      }`}
                    />
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Financial Settings */}
        {activeTab === 'financial' && (
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-6">Financial Settings</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Tax Rate (%)
                </label>
                <input
                  type="number"
                  value={systemSettings.tax_rate}
                  onChange={(e) => updateSetting('tax_rate', parseFloat(e.target.value))}
                  step="0.1"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Booking Commission (%)
                </label>
                <input
                  type="number"
                  value={systemSettings.booking_commission}
                  onChange={(e) => updateSetting('booking_commission', parseFloat(e.target.value))}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Security Deposit (%)
                </label>
                <input
                  type="number"
                  value={systemSettings.security_deposit_percentage}
                  onChange={(e) => updateSetting('security_deposit_percentage', parseFloat(e.target.value))}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Late Return Fee (per hour)
                </label>
                <input
                  type="number"
                  value={systemSettings.late_return_fee_per_hour}
                  onChange={(e) => updateSetting('late_return_fee_per_hour', parseInt(e.target.value))}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Cleaning Fee
                </label>
                <input
                  type="number"
                  value={systemSettings.cleaning_fee}
                  onChange={(e) => updateSetting('cleaning_fee', parseInt(e.target.value))}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
            </div>
          </div>
        )}

        {/* Security Settings */}
        {activeTab === 'security' && (
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-6">Security Settings</h2>
            
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Session Timeout (minutes)
                </label>
                <input
                  type="number"
                  value={systemSettings.session_timeout_minutes}
                  onChange={(e) => updateSetting('session_timeout_minutes', parseInt(e.target.value))}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Max Login Attempts
                </label>
                <input
                  type="number"
                  value={systemSettings.max_login_attempts}
                  onChange={(e) => updateSetting('max_login_attempts', parseInt(e.target.value))}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Minimum Password Length
                </label>
                <input
                  type="number"
                  value={systemSettings.password_min_length}
                  onChange={(e) => updateSetting('password_min_length', parseInt(e.target.value))}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>

              <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                <div>
                  <h3 className="font-medium text-gray-900">Two-Factor Authentication</h3>
                  <p className="text-sm text-gray-600">Enable 2FA for admin accounts</p>
                </div>
                <button
                  onClick={() => updateSetting('enable_2fa', !systemSettings.enable_2fa)}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full ${
                    systemSettings.enable_2fa ? 'bg-green-600' : 'bg-gray-300'
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${
                      systemSettings.enable_2fa ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Notification Settings */}
        {activeTab === 'notifications' && (
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-6">Notification Settings</h2>
            
            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                <div>
                  <h3 className="font-medium text-gray-900">Email Notifications</h3>
                  <p className="text-sm text-gray-600">Send notifications via email</p>
                </div>
                <button
                  onClick={() => updateSetting('email_notifications', !systemSettings.email_notifications)}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full ${
                    systemSettings.email_notifications ? 'bg-green-600' : 'bg-gray-300'
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${
                      systemSettings.email_notifications ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>

              <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                <div>
                  <h3 className="font-medium text-gray-900">SMS Notifications</h3>
                  <p className="text-sm text-gray-600">Send notifications via SMS</p>
                </div>
                <button
                  onClick={() => updateSetting('sms_notifications', !systemSettings.sms_notifications)}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full ${
                    systemSettings.sms_notifications ? 'bg-green-600' : 'bg-gray-300'
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${
                      systemSettings.sms_notifications ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>

              <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                <div>
                  <h3 className="font-medium text-gray-900">Booking Confirmation</h3>
                  <p className="text-sm text-gray-600">Send confirmation when booking is made</p>
                </div>
                <button
                  onClick={() => updateSetting('booking_confirmation', !systemSettings.booking_confirmation)}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full ${
                    systemSettings.booking_confirmation ? 'bg-green-600' : 'bg-gray-300'
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${
                      systemSettings.booking_confirmation ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>

              <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                <div>
                  <h3 className="font-medium text-gray-900">Payment Confirmation</h3>
                  <p className="text-sm text-gray-600">Send confirmation when payment is received</p>
                </div>
                <button
                  onClick={() => updateSetting('payment_confirmation', !systemSettings.payment_confirmation)}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full ${
                    systemSettings.payment_confirmation ? 'bg-green-600' : 'bg-gray-300'
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${
                      systemSettings.payment_confirmation ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Integrations Settings */}
        {activeTab === 'integrations' && (
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-6">Payment Integrations</h2>
            
            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                <div>
                  <h3 className="font-medium text-gray-900">M-Pesa Payments</h3>
                  <p className="text-sm text-gray-600">Accept payments via M-Pesa</p>
                </div>
                <button
                  onClick={() => updateSetting('enable_mpesa', !systemSettings.enable_mpesa)}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full ${
                    systemSettings.enable_mpesa ? 'bg-green-600' : 'bg-gray-300'
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${
                      systemSettings.enable_mpesa ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>

              <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                <div>
                  <h3 className="font-medium text-gray-900">Card Payments</h3>
                  <p className="text-sm text-gray-600">Accept credit/debit card payments</p>
                </div>
                <button
                  onClick={() => updateSetting('enable_card_payments', !systemSettings.enable_card_payments)}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full ${
                    systemSettings.enable_card_payments ? 'bg-green-600' : 'bg-gray-300'
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${
                      systemSettings.enable_card_payments ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>

              <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                <div>
                  <h3 className="font-medium text-gray-900">Cash Payments</h3>
                  <p className="text-sm text-gray-600">Accept cash payments</p>
                </div>
                <button
                  onClick={() => updateSetting('enable_cash_payments', !systemSettings.enable_cash_payments)}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full ${
                    systemSettings.enable_cash_payments ? 'bg-green-600' : 'bg-gray-300'
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${
                      systemSettings.enable_cash_payments ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Payment Gateway
                </label>
                <select
                  value={systemSettings.payment_gateway}
                  onChange={(e) => updateSetting('payment_gateway', e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="paystack">Paystack</option>
                  <option value="stripe">Stripe</option>
                  <option value="razorpay">Razorpay</option>
                </select>
              </div>
            </div>
          </div>
        )}

        {/* Save Button at Bottom */}
        <div className="mt-8 bg-white rounded-lg shadow p-6">
          <div className="flex justify-end">
            <button
              onClick={handleSaveSettings}
              disabled={isSaving}
              className="px-8 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center gap-2 disabled:opacity-50"
            >
              <Save size={20} />
              {isSaving ? 'Saving Changes...' : 'Save All Changes'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default VehicleSystemSettings;