// src/pages/Register.tsx
import React from 'react'; 
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { Toaster, toast } from 'sonner';
import { CheckCircle, Phone, MapPin, User, Mail, Lock } from 'lucide-react';
import { useRegisterUserMutation } from '../Features/api/Authapi'; 
import registerImage from '../assets/register.jpg';

type RegisterFormValues = {
  first_name: string;
  last_name: string;
  email: string;
  password: string;
  confirmPassword: string;
  contact_phone: string;
  address: string;
  agreeToTerms: boolean;
};

const Register: React.FC = () => {
  const { 
    register, 
    handleSubmit, 
    formState: { errors }, 
    watch,
    setValue
  } = useForm<RegisterFormValues>({
    defaultValues: {
      first_name: '',
      last_name: '',
      email: '',
      password: '',
      confirmPassword: '',
      contact_phone: '',
      address: '',
      agreeToTerms: false
    }
  });
  
  const navigate = useNavigate();
  const password = watch('password');
  const [registerUser, { isLoading }] = useRegisterUserMutation();

  React.useEffect(() => {
    console.log('🔄 Register component mounted');
    setValue('email', '');
    
    setTimeout(() => {
      const emailInput = document.querySelector('input[type="email"]') as HTMLInputElement;
      if (emailInput && emailInput.value) {
        setValue('email', '');
      }
    }, 100);
  }, [setValue]);

  const handleSubmitForm = async (data: RegisterFormValues) => {
    try {
      console.log("📝 Registration data:", data);
      
      const { confirmPassword, agreeToTerms, ...registrationData } = data;
      
      const finalRegistrationData = {
        ...registrationData,
        contact_phone: registrationData.contact_phone?.trim() || '',
        address: registrationData.address?.trim() || ''
      };
      
      console.log("📤 Sending to backend:", finalRegistrationData);
      
      const response = await registerUser(finalRegistrationData).unwrap();
      console.log("✅ Registration response:", response);

      toast.success('Account created successfully');

      setTimeout(() => {
        navigate('/login');
      }, 1500);
      
    } catch (error: any) {
      console.error('❌ Registration failed:', error);
      const errorMessage = error?.data?.message || error?.data?.error || 'Registration failed. Please try again.';
      toast.error(`❌ ${errorMessage}`);
    }
  };

  return (
    <>
      {/* Add custom styles */}
      <style>
        {`
          .gradient-bg {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          }
          
          .gradient-text {
            background: linear-gradient(135deg, #60a5fa 0%, #a5b4fc 100%);
            -webkit-background-clip: text;
            -webkit-text-fill-color: transparent;
            background-clip: text;
          }
          
          .btn-gradient {
            background: linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%);
          }
          
          .feature-gradient {
            background: linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%);
          }
          
          .preview-gradient {
            background: linear-gradient(135deg, #f0f9ff 0%, #e0f2fe 100%);
          }
          
          @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }
          
          .animate-spin {
            animation: spin 1s linear infinite;
          }
          
          /* Checkbox custom styles */
          .custom-checkbox input:checked + span {
            background-color: #3b82f6;
            border-color: #3b82f6;
          }
          .custom-checkbox input:checked + span::after {
            content: '✓';
            color: white;
            font-size: 14px;
            font-weight: bold;
          }
          
          /* Remove asterisk for optional fields */
          .optional-field::after {
            content: '';
          }
        `}
      </style>

      <div className="register-page min-h-screen gradient-bg flex items-center justify-center p-8 font-['Inter',-apple-system,BlinkMacSystemFont,sans-serif]">
        <Toaster position="top-right" richColors />
        
        <div className="register-container w-full max-w-[1400px] bg-white rounded-3xl shadow-[0_25px_50px_-12px_rgba(0,0,0,0.25)] overflow-hidden min-h-[800px] grid grid-cols-3">
          
          {/* Left Card - Welcome Message */}
          <div className="welcome-card bg-gradient-to-br from-slate-800 to-slate-700 text-white p-12 flex flex-col relative">
            <div className="card-content h-full flex flex-col justify-center">
              <div className="welcome-content h-full flex flex-col justify-center">
                <div className="image-container mb-8 text-center">
                  <img 
                    src={registerImage} 
                    alt="Welcome illustration" 
                    className="welcome-image w-full max-w-[280px] h-auto rounded-2xl shadow-[0_20px_40px_rgba(0,0,0,0.3)] mx-auto"
                  />
                </div>
                <h2 className="welcome-title text-3xl font-extrabold mb-6 gradient-text">
                  Welcome to Torgids
                </h2>
                <p className="welcome-text text-slate-300 text-lg leading-relaxed mb-10">
                  Join thousands of satisfied customers who trust Torgids for their vehicle rental needs. 
                  Experience premium service and competitive rates.
                </p>
                
                <div className="benefits-list flex flex-col gap-4">
                  <div className="benefit-item flex items-center gap-3 text-blue-400 font-medium text-base">
                    <CheckCircle size={18} className="flex-shrink-0" />
                    <span>Instant booking confirmation</span>
                  </div>
                  <div className="benefit-item flex items-center gap-3 text-blue-400 font-medium text-base">
                    <CheckCircle size={18} className="flex-shrink-0" />
                    <span>24/7 customer support</span>
                  </div>
                  <div className="benefit-item flex items-center gap-3 text-blue-400 font-medium text-base">
                    <CheckCircle size={18} className="flex-shrink-0" />
                    <span>Best price guarantee</span>
                  </div>
                  <div className="benefit-item flex items-center gap-3 text-blue-400 font-medium text-base">
                    <CheckCircle size={18} className="flex-shrink-0" />
                    <span>Flexible cancellation</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Middle Card - Registration Form */}
          <div className="form-card bg-white border-l border-r border-slate-200 p-10 flex flex-col">
            <div className="card-content h-full flex flex-col">
              <div className="form-header text-center mb-10">
                <h1 className="form-title text-3xl font-extrabold text-slate-800 mb-2">Create Account</h1>
                <p className="form-description text-slate-600 text-lg">
                  Join Torgids today and start your journey
                </p>
              </div>

              <form className="registration-form flex-1 flex flex-col gap-8" onSubmit={handleSubmit(handleSubmitForm)}>
                {/* Personal Information Section */}
                <div className="form-section bg-slate-50 p-8 rounded-2xl border border-slate-200">
                  <div className="section-header flex items-center gap-3 mb-6 pb-4 border-b-2 border-slate-200">
                    <User className="section-icon text-blue-500" size={20} />
                    <h3 className="section-title text-xl font-bold text-slate-800 m-0">Personal Information</h3>
                  </div>
                  
                  <div className="form-fields-grid flex flex-col gap-6">
                    <div className="name-fields grid grid-cols-2 gap-6">
                      <div className="form-field flex flex-col gap-2">
                        <label className="field-label font-semibold text-slate-700 text-sm">
                          First Name *
                        </label>
                        <input
                          {...register('first_name', { 
                            required: "First name is required",
                            minLength: { value: 2, message: "At least 2 characters" }
                          })}
                          type="text"
                          className="form-input w-full px-4 py-4 border-2 border-slate-200 rounded-xl text-slate-800 bg-white transition-all duration-300 focus:outline-none focus:border-blue-500 focus:shadow-[0_0_0_4px_rgba(59,130,246,0.1)] focus:-translate-y-0.5"
                          placeholder="First Name"
                          autoComplete="given-name"
                        />
                        {errors.first_name && <span className="error-message text-red-600 text-sm font-medium mt-1">{errors.first_name.message}</span>}
                      </div>

                      <div className="form-field flex flex-col gap-2">
                        <label className="field-label font-semibold text-slate-700 text-sm">
                          Last Name *
                        </label>
                        <input
                          {...register('last_name', { 
                            required: "Last name is required",
                            minLength: { value: 2, message: "At least 2 characters" }
                          })}
                          type="text"
                          className="form-input w-full px-4 py-4 border-2 border-slate-200 rounded-xl text-slate-800 bg-white transition-all duration-300 focus:outline-none focus:border-blue-500 focus:shadow-[0_0_0_4px_rgba(59,130,246,0.1)] focus:-translate-y-0.5"
                          placeholder="Last Name"
                          autoComplete="family-name"
                        />
                        {errors.last_name && <span className="error-message text-red-600 text-sm font-medium mt-1">{errors.last_name.message}</span>}
                      </div>
                    </div>

                    <div className="form-field with-icon flex flex-col gap-2">
                      <label className="field-label font-semibold text-slate-700 text-sm">
                        Email Address *
                      </label>
                      <div className="input-container relative">
                        <Mail className="input-icon absolute left-4 top-1/2 transform -translate-y-1/2 text-slate-500" size={18} />
                        <input
                          {...register('email', { 
                            required: "Email is required",
                            pattern: { value: /^\S+@\S+$/i, message: "Invalid email address" }
                          })}
                          type="email"
                          className="form-input w-full pl-12 pr-4 py-4 border-2 border-slate-200 rounded-xl text-slate-800 bg-white transition-all duration-300 focus:outline-none focus:border-blue-500 focus:shadow-[0_0_0_4px_rgba(59,130,246,0.1)] focus:-translate-y-0.5"
                          placeholder="Enter Your Email Here"
                          autoComplete="email"
                        />
                      </div>
                      {errors.email && <span className="error-message text-red-600 text-sm font-medium mt-1">{errors.email.message}</span>}
                    </div>
                  </div>
                </div>

                {/* Contact Information Section */}
                <div className="form-section bg-slate-50 p-8 rounded-2xl border border-slate-200">
                  <div className="section-header flex items-center gap-3 mb-6 pb-4 border-b-2 border-slate-200">
                    <Phone className="section-icon text-blue-500" size={20} />
                    <h3 className="section-title text-xl font-bold text-slate-800 m-0">Contact Information</h3>
                  </div>
                  
                  <div className="form-fields-grid flex flex-col gap-6">
                    <div className="form-field with-icon flex flex-col gap-2">
                      <label className="field-label font-semibold text-slate-700 text-sm optional-field">
                        Phone Number
                      </label>
                      <div className="input-container relative">
                        <Phone className="input-icon absolute left-4 top-1/2 transform -translate-y-1/2 text-slate-500" size={18} />
                        <input
                          {...register('contact_phone', {
                            pattern: {
                              value: /^[\+]?[1-9][\d]{0,15}$/,
                              message: "Please enter a valid phone number"
                            }
                          })}
                          type="tel"
                          className="form-input w-full pl-12 pr-4 py-4 border-2 border-slate-200 rounded-xl text-slate-800 bg-white transition-all duration-300 focus:outline-none focus:border-blue-500 focus:shadow-[0_0_0_4px_rgba(59,130,246,0.1)] focus:-translate-y-0.5"
                          placeholder="+254 712 345 678"
                          autoComplete="tel"
                        />
                      </div>
                      {errors.contact_phone && <span className="error-message text-red-600 text-sm font-medium mt-1">{errors.contact_phone.message}</span>}
                      <span className="helper-text text-slate-500 text-xs italic mt-1">We'll use this for booking confirmations</span>
                    </div>

                    <div className="form-field with-icon flex flex-col gap-2">
                      <label className="field-label font-semibold text-slate-700 text-sm optional-field">
                        Address
                      </label>
                      <div className="input-container relative">
                        <MapPin className="input-icon absolute left-4 top-1/2 transform -translate-y-1/2 text-slate-500" size={18} />
                        <input
                          {...register('address', {
                            minLength: { value: 5, message: "Address should be at least 5 characters" }
                          })}
                          type="text"
                          className="form-input w-full pl-12 pr-4 py-4 border-2 border-slate-200 rounded-xl text-slate-800 bg-white transition-all duration-300 focus:outline-none focus:border-blue-500 focus:shadow-[0_0_0_4px_rgba(59,130,246,0.1)] focus:-translate-y-0.5"
                          placeholder="123 Main Street, Nairobi"
                          autoComplete="street-address"
                        />
                      </div>
                      {errors.address && <span className="error-message text-red-600 text-sm font-medium mt-1">{errors.address.message}</span>}
                      <span className="helper-text text-slate-500 text-xs italic mt-1">Helps us provide better service</span>
                    </div>
                  </div>
                </div>

                {/* Security Section */}
                <div className="form-section bg-slate-50 p-8 rounded-2xl border border-slate-200">
                  <div className="section-header flex items-center gap-3 mb-6 pb-4 border-b-2 border-slate-200">
                    <Lock className="section-icon text-blue-500" size={20} />
                    <h3 className="section-title text-xl font-bold text-slate-800 m-0">Security</h3>
                  </div>
                  
                  <div className="form-fields-grid flex flex-col gap-6">
                    <div className="form-field with-icon flex flex-col gap-2">
                      <label className="field-label font-semibold text-slate-700 text-sm">
                        Password *
                      </label>
                      <div className="input-container relative">
                        <Lock className="input-icon absolute left-4 top-1/2 transform -translate-y-1/2 text-slate-500" size={18} />
                        <input
                          {...register('password', { 
                            required: "Password is required",
                            minLength: { value: 6, message: "Password must be at least 6 characters" }
                          })}
                          type="password"
                          className="form-input w-full pl-12 pr-4 py-4 border-2 border-slate-200 rounded-xl text-slate-800 bg-white transition-all duration-300 focus:outline-none focus:border-blue-500 focus:shadow-[0_0_0_4px_rgba(59,130,246,0.1)] focus:-translate-y-0.5"
                          placeholder="Create a strong password"
                          autoComplete="new-password"
                        />
                      </div>
                      {errors.password && <span className="error-message text-red-600 text-sm font-medium mt-1">{errors.password.message}</span>}
                    </div>

                    <div className="form-field with-icon flex flex-col gap-2">
                      <label className="field-label font-semibold text-slate-700 text-sm">
                        Confirm Password *
                      </label>
                      <div className="input-container relative">
                        <Lock className="input-icon absolute left-4 top-1/2 transform -translate-y-1/2 text-slate-500" size={18} />
                        <input
                          {...register('confirmPassword', { 
                            required: "Please confirm your password",
                            validate: value => value === password || "Passwords do not match"
                          })}
                          type="password"
                          className="form-input w-full pl-12 pr-4 py-4 border-2 border-slate-200 rounded-xl text-slate-800 bg-white transition-all duration-300 focus:outline-none focus:border-blue-500 focus:shadow-[0_0_0_4px_rgba(59,130,246,0.1)] focus:-translate-y-0.5"
                          placeholder="Repeat your password"
                          autoComplete="new-password"
                        />
                      </div>
                      {errors.confirmPassword && <span className="error-message text-red-600 text-sm font-medium mt-1">{errors.confirmPassword.message}</span>}
                    </div>
                  </div>
                </div>

                {/* Terms and Conditions */}
                <div className="terms-section my-4">
                  <label className="custom-checkbox checkbox-label flex items-start gap-3 cursor-pointer p-4 bg-slate-50 rounded-xl border border-slate-200 hover:bg-slate-100 transition-all duration-300">
                    <input
                      {...register('agreeToTerms', { 
                        required: "You must agree to the terms and conditions"
                      })}
                      type="checkbox"
                      className="checkbox-input hidden"
                    />
                    <span className="custom-checkbox w-5 h-5 border-2 border-slate-300 rounded flex items-center justify-center flex-shrink-0 mt-0.5 transition-all duration-300"></span>
                    <span className="checkbox-text text-slate-700 text-sm leading-relaxed flex-1">
                      I agree to the <Link to="/terms" className="link text-blue-500 font-semibold hover:text-blue-700 transition-colors">Terms of Service</Link> and <Link to="/privacy" className="link text-blue-500 font-semibold hover:text-blue-700 transition-colors">Privacy Policy</Link>
                    </span>
                  </label>
                  {errors.agreeToTerms && <span className="error-message text-red-600 text-sm font-medium mt-2 block">{errors.agreeToTerms.message}</span>}
                </div>

                <button 
                  type="submit" 
                  className={`submit-btn w-full py-5 px-8 btn-gradient text-white rounded-xl font-bold text-lg transition-all duration-300 flex items-center justify-center gap-3 mt-4 ${isLoading ? 'opacity-80 cursor-not-allowed' : 'hover:-translate-y-1 hover:shadow-[0_15px_30px_rgba(59,130,246,0.4)]'}`}
                  disabled={isLoading}
                >
                  {isLoading ? (
                    <>
                      <div className="spinner w-5 h-5 border-2 border-transparent border-t-white rounded-full animate-spin"></div>
                      Creating Account...
                    </>
                  ) : (
                    'Create Account'
                  )}
                </button>

                <div className="login-section text-center mt-8 pt-8 border-t border-slate-200">
                  <p className="text-slate-600">Already have an account? <Link to="/login" className="login-link text-blue-500 font-semibold hover:text-blue-700 transition-colors">Sign in here</Link></p>
                </div>
              </form>
            </div>
          </div>

          {/* Right Card - Success Preview */}
          <div className="success-preview-card preview-gradient p-10 flex flex-col">
            <div className="card-content h-full flex flex-col justify-center">
              <div className="success-preview-content h-full flex flex-col justify-center text-center">
                <div className="preview-header mb-12">
                  <CheckCircle className="success-icon text-emerald-600 mx-auto mb-6" size={48} />
                  <h3 className="preview-title text-2xl font-extrabold text-emerald-700 mb-2">You're Almost There!</h3>
                </div>
                
                <div className="preview-features flex flex-col gap-6">
                  <div className="feature flex items-start gap-4 text-left p-6 bg-white rounded-xl border border-slate-200 hover:-translate-y-1 hover:shadow-[0_10px_25px_rgba(0,0,0,0.1)] transition-all duration-300">
                    <div className="feature-icon w-14 h-14 flex items-center justify-center feature-gradient rounded-xl text-white text-2xl">
                      🚗
                    </div>
                    <div className="feature-content">
                      <h4 className="font-bold text-slate-800 mb-2 text-lg">Browse Vehicles</h4>
                      <p className="text-slate-600 text-sm leading-relaxed m-0">Access our full fleet of premium vehicles</p>
                    </div>
                  </div>
                  
                  <div className="feature flex items-start gap-4 text-left p-6 bg-white rounded-xl border border-slate-200 hover:-translate-y-1 hover:shadow-[0_10px_25px_rgba(0,0,0,0.1)] transition-all duration-300">
                    <div className="feature-icon w-14 h-14 flex items-center justify-center feature-gradient rounded-xl text-white text-2xl">
                      ⚡
                    </div>
                    <div className="feature-content">
                      <h4 className="font-bold text-slate-800 mb-2 text-lg">Instant Booking</h4>
                      <p className="text-slate-600 text-sm leading-relaxed m-0">Book your preferred vehicle in minutes</p>
                    </div>
                  </div>
                  
                  <div className="feature flex items-start gap-4 text-left p-6 bg-white rounded-xl border border-slate-200 hover:-translate-y-1 hover:shadow-[0_10px_25px_rgba(0,0,0,0.1)] transition-all duration-300">
                    <div className="feature-icon w-14 h-14 flex items-center justify-center feature-gradient rounded-xl text-white text-2xl">
                      🛡️
                    </div>
                    <div className="feature-content">
                      <h4 className="font-bold text-slate-800 mb-2 text-lg">Secure Payments</h4>
                      <p className="text-slate-600 text-sm leading-relaxed m-0">Your transactions are safe with us</p>
                    </div>
                  </div>
                  
                  <div className="feature flex items-start gap-4 text-left p-6 bg-white rounded-xl border border-slate-200 hover:-translate-y-1 hover:shadow-[0_10px_25px_rgba(0,0,0,0.1)] transition-all duration-300">
                    <div className="feature-icon w-14 h-14 flex items-center justify-center feature-gradient rounded-xl text-white text-2xl">
                      📞
                    </div>
                    <div className="feature-content">
                      <h4 className="font-bold text-slate-800 mb-2 text-lg">24/7 Support</h4>
                      <p className="text-slate-600 text-sm leading-relaxed m-0">Help whenever you need it</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

        </div>
      </div>
    </>
  );
};

export default Register;