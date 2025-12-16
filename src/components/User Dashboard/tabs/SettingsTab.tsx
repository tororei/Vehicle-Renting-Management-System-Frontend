// src/Components/UserDashboard/tabs/SettingsTab.tsx
import React, { useState } from 'react';
import { 
  Shield, 
  Bell, 
  Globe, 
  Download, 
  Trash2,
  AlertTriangle,
  Key,
  LogOut,
  Eye,
  EyeOff
} from 'lucide-react';
import { useDispatch } from 'react-redux';
import { clearCredentials } from '../../../Features/slices/AuthSlice';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import '../../../Styles/UserDashboard/SettingsTab.css';

const SettingsTab: React.FC = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const handleLogout = () => {
    dispatch(clearCredentials());
    navigate('/login');
    toast.success('Logged out successfully');
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validate passwords
    if (!passwordForm.currentPassword || !passwordForm.newPassword || !passwordForm.confirmPassword) {
      toast.error('Please fill in all password fields');
      return;
    }

    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      toast.error('New passwords do not match');
      return;
    }

    if (passwordForm.newPassword.length < 8) {
      toast.error('Password must be at least 8 characters long');
      return;
    }

    // Show loading toast
    const loadingToast = toast.loading('Changing password...');
    
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      // Handle password change logic here
      // const response = await updatePasswordAPI({
      //   currentPassword: passwordForm.currentPassword,
      //   newPassword: passwordForm.newPassword
      // });
      
      toast.dismiss(loadingToast);
      toast.success('✅ Password changed successfully!');
      
      setShowPasswordModal(false);
      setPasswordForm({ 
        currentPassword: '', 
        newPassword: '', 
        confirmPassword: '' 
      });
      
    } catch (error: any) {
      toast.dismiss(loadingToast);
      toast.error('Failed to change password: ' + (error.message || 'Unknown error'));
    }
  };

  const handleAccountDelete = () => {
    // Handle account deletion logic
    setShowDeleteModal(false);
    toast.success('Account deleted successfully');
    setTimeout(() => handleLogout(), 1000);
  };

  // Security settings data
  const securitySettings = [
    {
      id: 1,
      title: 'Change Password',
      description: 'Update your account password for better security',
      status: 'Last changed 3 months ago',
      action: () => setShowPasswordModal(true),
      icon: Key,
      buttonText: 'Change Password',
      type: 'button' as const
    },
    {
      id: 2,
      title: 'Two-Factor Authentication',
      description: 'Add an extra layer of security to your account',
      status: 'Not enabled',
      type: 'toggle' as const,
      defaultChecked: false,
      onToggle: (checked: boolean) => {
        toast.success(`Two-factor authentication ${checked ? 'enabled' : 'disabled'}`);
      }
    },
    {
      id: 3,
      title: 'Login Sessions',
      description: 'Manage your active login sessions and devices',
      status: '1 active session',
      type: 'text-button' as const,
      buttonText: 'View Sessions',
      action: () => toast.info('Login sessions feature coming soon')
    },
    {
      id: 4,
      title: 'Login Alerts',
      description: 'Get notified when someone logs into your account',
      type: 'toggle' as const,
      defaultChecked: true,
      onToggle: (checked: boolean) => {
        toast.success(`Login alerts ${checked ? 'enabled' : 'disabled'}`);
      }
    }
  ];

  // Notification settings data
  const emailNotifications = [
    { id: 1, label: 'Booking Confirmations', defaultChecked: true },
    { id: 2, label: 'Payment Receipts', defaultChecked: true },
    { id: 3, label: 'Booking Reminders', defaultChecked: true },
    { id: 4, label: 'Promotional Offers', defaultChecked: true }
  ];

  const smsNotifications = [
    { id: 1, label: 'Booking Updates', defaultChecked: true },
    { id: 2, label: 'Important Alerts', defaultChecked: true },
    { id: 3, label: 'Security Alerts', defaultChecked: true }
  ];

  // Privacy settings data
  const privacySettings = [
    {
      id: 1,
      title: 'Data Sharing',
      description: 'Allow us to use your data to improve your experience',
      defaultChecked: true,
      onToggle: (checked: boolean) => {
        toast.success(`Data sharing ${checked ? 'enabled' : 'disabled'}`);
      }
    },
    {
      id: 2,
      title: 'Personalized Recommendations',
      description: 'Get vehicle recommendations based on your preferences',
      defaultChecked: true,
      onToggle: (checked: boolean) => {
        toast.success(`Personalized recommendations ${checked ? 'enabled' : 'disabled'}`);
      }
    },
    {
      id: 3,
      title: 'Marketing Communications',
      description: 'Receive offers, promotions, and updates from Torgids',
      defaultChecked: true,
      onToggle: (checked: boolean) => {
        toast.success(`Marketing communications ${checked ? 'enabled' : 'disabled'}`);
      }
    },
    {
      id: 4,
      title: 'Location Services',
      description: 'Use your location for better pickup location suggestions',
      defaultChecked: false,
      onToggle: (checked: boolean) => {
        toast.success(`Location services ${checked ? 'enabled' : 'disabled'}`);
      }
    }
  ];

  // Data management settings
  const dataSettings = [
    {
      id: 1,
      title: 'Export Your Data',
      description: 'Download a copy of your personal data from Torgids',
      icon: Download,
      buttonText: 'Export Data',
      variant: 'secondary' as const,
      action: () => {
        toast.loading('Preparing data export...');
        setTimeout(() => {
          toast.success('Data export started. Check your email for the download link.');
        }, 1500);
      }
    },
    {
      id: 2,
      title: 'Clear Search History',
      description: 'Remove all your saved searches and preferences',
      buttonText: 'Clear History',
      variant: 'text-danger' as const,
      action: () => {
        toast.success('Search history cleared successfully');
      }
    }
  ];

  // Danger zone settings
  const dangerSettings = [
    {
      id: 1,
      title: 'Delete Account',
      description: 'Permanently delete your account and all associated data. This action cannot be undone.',
      icon: Trash2,
      buttonText: 'Delete Account',
      variant: 'danger' as const,
      action: () => setShowDeleteModal(true)
    },
    {
      id: 2,
      title: 'Sign Out Everywhere',
      description: 'Sign out of all devices and sessions. You\'ll need to log in again.',
      icon: LogOut,
      buttonText: 'Sign Out Everywhere',
      variant: 'secondary' as const,
      action: () => {
        toast.success('Signed out from all devices');
        handleLogout();
      }
    }
  ];

  return (
    <div className="settings-tab">
      <div className="settings-header">
        <h1>Account Settings</h1>
        <p>Manage your account preferences and security settings</p>
      </div>

      <div className="settings-content">
        {/* Security Settings */}
        <SettingsSection
          icon={Shield}
          title="Security Settings"
          className="security-section"
        >
          {securitySettings.map((item) => (
            <SettingsItem key={item.id} {...item} />
          ))}
        </SettingsSection>

        {/* Notification Settings */}
        <SettingsSection
          icon={Bell}
          title="Notification Preferences"
          className="notification-section"
        >
          <NotificationCategory title="Email Notifications" options={emailNotifications} />
          <NotificationCategory title="SMS Notifications" options={smsNotifications} />
        </SettingsSection>

        {/* Privacy Settings */}
        <SettingsSection
          icon={Globe}
          title="Privacy Settings"
          className="privacy-section"
        >
          {privacySettings.map((item) => (
            <SettingsItem
              key={item.id}
              title={item.title}
              description={item.description}
              type="toggle"
              defaultChecked={item.defaultChecked}
              onToggle={item.onToggle}
            />
          ))}
        </SettingsSection>

        {/* Data Management */}
        <SettingsSection
          icon={Download}
          title="Data Management"
          className="data-section"
        >
          {dataSettings.map((item) => (
            <SettingsItem
              key={item.id}
              title={item.title}
              description={item.description}
              icon={item.icon}
              buttonText={item.buttonText}
              variant={item.variant}
              type="button"
              action={item.action}
            />
          ))}
        </SettingsSection>

        {/* Danger Zone */}
        <SettingsSection
          icon={AlertTriangle}
          title="Danger Zone"
          className="danger-section"
        >
          {dangerSettings.map((item) => (
            <SettingsItem
              key={item.id}
              title={item.title}
              description={item.description}
              icon={item.icon}
              buttonText={item.buttonText}
              variant={item.variant}
              type="button"
              action={item.action}
            />
          ))}
        </SettingsSection>
      </div>

      {/* Change Password Modal */}
      <PasswordModal
        isOpen={showPasswordModal}
        onClose={() => {
          setShowPasswordModal(false);
          toast.info('Password change cancelled');
        }}
        passwordForm={passwordForm}
        setPasswordForm={setPasswordForm}
        showCurrentPassword={showCurrentPassword}
        setShowCurrentPassword={setShowCurrentPassword}
        showNewPassword={showNewPassword}
        setShowNewPassword={setShowNewPassword}
        showConfirmPassword={showConfirmPassword}
        setShowConfirmPassword={setShowConfirmPassword}
        onSubmit={handlePasswordChange}
      />

      {/* Delete Account Modal */}
      <DeleteAccountModal
        isOpen={showDeleteModal}
        onClose={() => {
          setShowDeleteModal(false);
          toast.info('Account deletion cancelled');
        }}
        onConfirm={handleAccountDelete}
      />
    </div>
  );
};

// Reusable Settings Section Component
interface SettingsSectionProps {
  icon: React.ComponentType<any>;
  title: string;
  children: React.ReactNode;
  className?: string;
}

const SettingsSection: React.FC<SettingsSectionProps> = ({ 
  icon: Icon, 
  title, 
  children, 
  className = '' 
}) => (
  <div className={`settings-section ${className}`}>
    <div className="section-header">
      <Icon size={24} />
      <h2>{title}</h2>
    </div>
    <div className="section-content">
      {children}
    </div>
  </div>
);

// Reusable Settings Item Component
interface SettingsItemProps {
  title: string;
  description?: string;
  status?: string;
  type: 'button' | 'toggle' | 'text-button';
  icon?: React.ComponentType<any>;
  buttonText?: string;
  variant?: 'primary' | 'secondary' | 'danger' | 'text-danger';
  defaultChecked?: boolean;
  action?: () => void;
  onToggle?: (checked: boolean) => void;
}

const SettingsItem: React.FC<SettingsItemProps> = ({
  title,
  description,
  status,
  type,
  icon: Icon,
  buttonText,
  variant = 'secondary',
  defaultChecked = false,
  action,
  onToggle
}) => {
  const handleToggle = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (onToggle) {
      onToggle(e.target.checked);
    }
  };

  return (
    <div className="settings-item">
      <div className="item-info">
        <h3>{title}</h3>
        {description && <p>{description}</p>}
        {status && <span className="item-status">{status}</span>}
      </div>
      <div className="item-action">
        {type === 'button' && (
          <button 
            className={`btn btn-${variant}`}
            onClick={action}
          >
            {Icon && <Icon size={16} />}
            {buttonText}
          </button>
        )}
        {type === 'text-button' && (
          <button className="btn-text" onClick={action}>
            {buttonText}
          </button>
        )}
        {type === 'toggle' && (
          <label className="toggle-switch">
            <input 
              type="checkbox" 
              defaultChecked={defaultChecked} 
              onChange={handleToggle}
            />
            <span className="slider"></span>
          </label>
        )}
      </div>
    </div>
  );
};

// Notification Category Component
interface NotificationCategoryProps {
  title: string;
  options: Array<{
    id: number;
    label: string;
    defaultChecked: boolean;
  }>;
}

const NotificationCategory: React.FC<NotificationCategoryProps> = ({ title, options }) => {
  const handleToggle = (label: string, checked: boolean) => {
    toast.success(`${label} notifications ${checked ? 'enabled' : 'disabled'}`);
  };

  return (
    <div className="notification-category">
      <h3>{title}</h3>
      <div className="notification-options">
        {options.map((option) => (
          <div key={option.id} className="notification-option">
            <span>{option.label}</span>
            <label className="toggle-switch">
              <input 
                type="checkbox" 
                defaultChecked={option.defaultChecked} 
                onChange={(e) => handleToggle(option.label, e.target.checked)}
              />
              <span className="slider"></span>
            </label>
          </div>
        ))}
      </div>
    </div>
  );
};

// Password Modal Component
interface PasswordModalProps {
  isOpen: boolean;
  onClose: () => void;
  passwordForm: {
    currentPassword: string;
    newPassword: string;
    confirmPassword: string;
  };
  setPasswordForm: (form: any) => void;
  showCurrentPassword: boolean;
  setShowCurrentPassword: (show: boolean) => void;
  showNewPassword: boolean;
  setShowNewPassword: (show: boolean) => void;
  showConfirmPassword: boolean;
  setShowConfirmPassword: (show: boolean) => void;
  onSubmit: (e: React.FormEvent) => void;
}

const PasswordModal: React.FC<PasswordModalProps> = ({
  isOpen,
  onClose,
  passwordForm,
  setPasswordForm,
  showCurrentPassword,
  setShowCurrentPassword,
  showNewPassword,
  setShowNewPassword,
  showConfirmPassword,
  setShowConfirmPassword,
  onSubmit
}) => {
  if (!isOpen) return null;

  return (
    <div className="modal-overlay">
      <div className="settings-modal">
        <div className="modal-header">
          <h2>Change Password</h2>
          <button className="close-btn" onClick={onClose}>×</button>
        </div>
        <form onSubmit={onSubmit} className="modal-content">
          <PasswordInput
            label="Current Password"
            value={passwordForm.currentPassword}
            onChange={(value) => setPasswordForm({...passwordForm, currentPassword: value})}
            showPassword={showCurrentPassword}
            onToggleShowPassword={() => setShowCurrentPassword(!showCurrentPassword)}
            required
          />
          <PasswordInput
            label="New Password"
            value={passwordForm.newPassword}
            onChange={(value) => setPasswordForm({...passwordForm, newPassword: value})}
            showPassword={showNewPassword}
            onToggleShowPassword={() => setShowNewPassword(!showNewPassword)}
            required
          />
          <PasswordInput
            label="Confirm New Password"
            value={passwordForm.confirmPassword}
            onChange={(value) => setPasswordForm({...passwordForm, confirmPassword: value})}
            showPassword={showConfirmPassword}
            onToggleShowPassword={() => setShowConfirmPassword(!showConfirmPassword)}
            required
          />
          
          <PasswordRequirements />
          
          <div className="modal-actions">
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              Update Password
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// Password Input Component
interface PasswordInputProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  showPassword: boolean;
  onToggleShowPassword: () => void;
  required?: boolean;
}

const PasswordInput: React.FC<PasswordInputProps> = ({
  label,
  value,
  onChange,
  showPassword,
  onToggleShowPassword,
  required = false
}) => (
  <div className="form-group">
    <label>{label}</label>
    <div className="password-input">
      <input
        type={showPassword ? "text" : "password"}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        required={required}
      />
      <button 
        type="button"
        className="password-toggle"
        onClick={onToggleShowPassword}
      >
        {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
      </button>
    </div>
  </div>
);

// Password Requirements Component
const PasswordRequirements: React.FC = () => (
  <div className="password-requirements">
    <h5>Password Requirements:</h5>
    <ul>
      <li>At least 8 characters long</li>
      <li>Contains uppercase and lowercase letters</li>
      <li>Includes at least one number</li>
      <li>Includes at least one special character</li>
    </ul>
  </div>
);

// Delete Account Modal Component
interface DeleteAccountModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
}

const DeleteAccountModal: React.FC<DeleteAccountModalProps> = ({
  isOpen,
  onClose,
  onConfirm
}) => {
  if (!isOpen) return null;

  return (
    <div className="modal-overlay">
      <div className="danger-modal">
        <div className="modal-header">
          <h2>Delete Account</h2>
          <button className="close-btn" onClick={onClose}>×</button>
        </div>
        <div className="modal-content">
          <AlertTriangle size={48} className="warning-icon" />
          <h3>Are you absolutely sure?</h3>
          <p className="warning-text">
            This action cannot be undone. This will permanently delete your Torgids account and remove all your data from our servers.
          </p>
          <div className="deletion-consequences">
            <h4>What will be deleted:</h4>
            <ul>
              <li>All your personal information</li>
              <li>Booking history and records</li>
              <li>Payment methods and transaction history</li>
              <li>Preferences and settings</li>
              <li>Loyalty points and rewards</li>
            </ul>
          </div>
          <div className="modal-actions">
            <button className="btn btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button className="btn btn-danger" onClick={onConfirm}>
              Yes, Delete My Account
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SettingsTab;