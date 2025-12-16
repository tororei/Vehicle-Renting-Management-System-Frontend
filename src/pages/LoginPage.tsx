// src/pages/LoginPage.tsx
import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm, type SubmitHandler } from 'react-hook-form';
import { Toaster, toast } from 'sonner';
import { useLoginUserMutation } from '../Features/api/Authapi';
import { useDispatch } from 'react-redux';
import { setCredentials } from '../Features/slices/AuthSlice';
import { 
  Car, 
  Eye,
  EyeOff,
  LogIn,
  ArrowRight,
  Shield,
  Lock,
  Mail
} from 'lucide-react';

type LoginFormValues = {
  email: string;
  password: string;
};

const Login: React.FC = () => {
  const [loginUser, { isLoading }] = useLoginUserMutation();
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const { 
    register, 
    handleSubmit, 
    formState: { errors }, 
    reset 
  } = useForm<LoginFormValues>({
    defaultValues: {
      email: '',
      password: ''
    }
  });

  useEffect(() => {
    reset({
      email: '',
      password: ''
    });
  }, [reset]);

  const handleSubmitForm: SubmitHandler<LoginFormValues> = async (data) => {
    try {
      console.log('🔐 Attempting login with:', data);
      
      const payload = {
        email: data.email.trim().toLowerCase(),
        password: data.password
      };
      
      const response = await loginUser(payload).unwrap();
      console.log("✅ Full backend response:", response);

      let userData, token;

      if (response.user && response.token) {
        userData = response.user;
        token = response.token;
      } else if (response.data?.user && response.data?.token) {
        userData = response.data.user;
        token = response.data.token;
      } else if (response.user_id) {
        userData = response;
        token = response.token;
      } else {
        console.error('❌ Unexpected response structure:', response);
        toast.error("Unexpected response from server");
        return;
      }

      const transformedUser = {
        user_id: userData.user_id || userData.id,
        first_name: userData.first_name,
        last_name: userData.last_name,
        email: userData.email,
        contact_phone: userData.contact_phone || userData.phone_number,
        user_type: userData.user_type || userData.role || 'customer'
      };

      if (!transformedUser.user_id || !transformedUser.first_name || !transformedUser.email) {
        console.error('❌ Missing required user fields:', transformedUser);
        toast.error("Invalid user data received");
        return;
      }

      if (!token) {
        console.error('❌ No token received');
        toast.error("No authentication token received");
        return;
      }

      console.log('🔐 Before saving - localStorage authToken:', localStorage.getItem('authToken'));

      dispatch(setCredentials({
        user: transformedUser,
        token: token
      }));

      console.log('🔐 After saving - localStorage authToken:', localStorage.getItem('authToken'));
      console.log('🔐 After saving - localStorage user:', localStorage.getItem('user'));

      toast.success("Welcome back! Login successful!");

      setTimeout(() => {
        if (transformedUser.user_type === 'admin') {
          navigate("/admin/dashboard");
        } else {
          navigate("/vehicles");
        }
      }, 800);

    } catch (err: unknown) {
      console.error('❌ Full login error:', err);
      
      const error = err as { 
        status?: number; 
        data?: { 
          message?: string;
          error?: string;
        }; 
        error?: string;
      };
      
      let errorMessage = "Login failed. Please check your credentials.";
      
      if (error?.status === 401) {
        errorMessage = "Invalid email or password. Please try again.";
      } else if (error?.status === 400) {
        errorMessage = "Invalid request. Please check your email and password format.";
      } else if (error?.status === 500) {
        errorMessage = "Server error. Please try again later.";
      } else if (error?.data?.message) {
        errorMessage = error.data.message;
      } else if (error?.data?.error) {
        errorMessage = error.data.error;
      } else if (error?.error) {
        errorMessage = error.error;
      }
      
      toast.error(errorMessage);
    }
  };

  const handleGoogleLogin = () => {
    const googleAuthUrl = `http://localhost:5000/api/auth/google`;
    
    console.log('🔐 Redirecting to Google OAuth:', googleAuthUrl);
    toast.loading("Redirecting to Google...");
    
    window.location.href = googleAuthUrl;
  };

  return (
    <>
      <style>
        {`
          @keyframes fadeIn {
            from { opacity: 0; transform: translateY(10px); }
            to { opacity: 1; transform: translateY(0); }
          }
          .animate-fade-in {
            animation: fadeIn 0.5s ease-out forwards;
          }
          .animation-delay-100 { animation-delay: 0.1s; }
          .animation-delay-200 { animation-delay: 0.2s; }
          .animation-delay-300 { animation-delay: 0.3s; }
          
          .custom-checkbox input:checked + span {
            background-color: #4f46e5;
            border-color: #4f46e5;
          }
          .custom-checkbox input:checked + span svg {
            opacity: 1;
          }
        `}
      </style>

      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50 flex items-center justify-center p-4 relative overflow-hidden">
        <Toaster position="top-right" richColors />

        {/* Background decorative elements */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-10 left-10 w-72 h-72 bg-blue-100 rounded-full mix-blend-multiply filter blur-3xl opacity-70 animate-pulse"></div>
          <div className="absolute bottom-10 right-10 w-72 h-72 bg-indigo-100 rounded-full mix-blend-multiply filter blur-3xl opacity-70 animate-pulse delay-1000"></div>
          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-purple-100 rounded-full mix-blend-multiply filter blur-3xl opacity-50 animate-pulse delay-500"></div>
        </div>

        <div className="w-full max-w-6xl bg-white/80 backdrop-blur-sm rounded-3xl shadow-xl overflow-hidden min-h-[600px] md:min-h-[700px] relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-2 h-full">
            
            {/* Left side - Illustration and welcome message */}
            <div className="bg-gradient-to-br from-indigo-600 to-purple-700 text-white p-6 sm:p-8 lg:p-12 flex flex-col justify-center relative overflow-hidden">
              {/* Gradient overlay */}
              <div className="absolute inset-0 bg-gradient-to-br from-blue-600/20 to-purple-700/20"></div>
              
              {/* Pattern overlay */}
              <div className="absolute inset-0 opacity-10" style={{
                backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.4'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
                backgroundSize: '60px 60px'
              }}></div>

              <div className="relative z-10 max-w-md mx-auto w-full">
                {/* Welcome message */}
                <div className="text-center mb-8 animate-fade-in">
                  <div className="w-20 h-20 bg-white/10 rounded-2xl flex items-center justify-center mx-auto mb-6 backdrop-blur-sm">
                    <Car className="w-10 h-10 text-white" />
                  </div>
                  <h1 className="text-3xl sm:text-4xl font-bold mb-4">
                    Welcome to <span className="text-blue-200">TORGIDS</span>
                  </h1>
                  <p className="text-blue-100 text-lg leading-relaxed">
                    Sign in to access your personalized car rental experience
                  </p>
                </div>

                {/* Undraw illustration placeholder */}
                <div className="relative h-64 mb-8 animate-fade-in animation-delay-100">
                  <div className="absolute inset-0 flex items-center justify-center">
                    {/* Undraw Sign In illustration - using a placeholder SVG */}
                    <svg 
                      className="w-full h-full max-w-sm" 
                      viewBox="0 0 400 300" 
                      fill="none" 
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      {/* Background */}
                      <rect width="400" height="300" fill="transparent" />
                      
                      {/* Person silhouette */}
                      <circle cx="200" cy="120" r="40" fill="#CBD5E1" fillOpacity="0.3" />
                      <ellipse cx="200" cy="190" rx="60" ry="40" fill="#CBD5E1" fillOpacity="0.3" />
                      
                      {/* Door */}
                      <rect x="120" y="80" width="160" height="180" rx="10" fill="#4F46E5" fillOpacity="0.8" />
                      <rect x="200" y="120" width="60" height="100" rx="5" fill="#818CF8" />
                      
                      {/* Keyhole */}
                      <circle cx="230" cy="170" r="6" fill="#CBD5E1" />
                      <rect x="228" y="176" width="4" height="15" rx="2" fill="#CBD5E1" />
                      
                      {/* Welcome text inside door */}
                      <text 
                        x="200" 
                        y="250" 
                        textAnchor="middle" 
                        fill="white" 
                        fontFamily="Arial, sans-serif" 
                        fontSize="14"
                        fontWeight="500"
                      >
                        Welcome Back
                      </text>
                      
                      {/* Decorative dots */}
                      <circle cx="100" cy="60" r="6" fill="#818CF8" fillOpacity="0.6" />
                      <circle cx="320" cy="80" r="4" fill="#818CF8" fillOpacity="0.6" />
                      <circle cx="80" cy="220" r="5" fill="#818CF8" fillOpacity="0.6" />
                      <circle cx="340" cy="240" r="7" fill="#818CF8" fillOpacity="0.6" />
                    </svg>
                  </div>
                </div>

                {/* Features highlights */}
                <div className="space-y-4 animate-fade-in animation-delay-200">
                  <div className="flex items-center gap-3 p-3 bg-white/5 backdrop-blur-sm rounded-xl border border-white/10">
                    <Shield className="w-5 h-5 text-green-300 flex-shrink-0" />
                    <span className="text-blue-100 text-sm">Secure & encrypted login</span>
                  </div>
                  <div className="flex items-center gap-3 p-3 bg-white/5 backdrop-blur-sm rounded-xl border border-white/10">
                    <Car className="w-5 h-5 text-amber-300 flex-shrink-0" />
                    <span className="text-blue-100 text-sm">Instant access to vehicles</span>
                  </div>
                  <div className="flex items-center gap-3 p-3 bg-white/5 backdrop-blur-sm rounded-xl border border-white/10">
                    <Lock className="w-5 h-5 text-cyan-300 flex-shrink-0" />
                    <span className="text-blue-100 text-sm">Your data is always protected</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Right side - Login form */}
            <div className="p-6 sm:p-8 lg:p-12 flex items-center justify-center bg-white">
              <div className="w-full max-w-md">
                {/* Form header */}
                <div className="text-center mb-8">
                  <h2 className="text-2xl sm:text-3xl font-bold text-gray-800 mb-2">Sign In</h2>
                  <p className="text-gray-600">Enter your credentials to continue</p>
                </div>

                <form onSubmit={handleSubmit(handleSubmitForm)} className="space-y-6">
                  {/* Email field */}
                  <div>
                    <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
                      Email Address
                    </label>
                    <div className="relative group">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <Mail className="h-5 w-5 text-gray-400 group-hover:text-indigo-500 transition-colors" />
                      </div>
                      <input
                        {...register('email', { 
                          required: "Email is required", 
                          pattern: { 
                            value: /^\S+@\S+$/i, 
                            message: "Please enter a valid email address" 
                          } 
                        })}
                        type="email"
                        id="email"
                        placeholder="you@example.com"
                        className={`w-full pl-10 pr-4 py-3 border rounded-xl text-gray-900 bg-white transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 ${
                          errors.email 
                            ? 'border-red-300 focus:ring-red-500/20 focus:border-red-500' 
                            : 'border-gray-300 focus:ring-indigo-500/20 focus:border-indigo-500 hover:border-indigo-300'
                        }`}
                        autoComplete="email"
                      />
                    </div>
                    {errors.email && (
                      <p className="mt-1 text-sm text-red-600 animate-fade-in">{errors.email.message}</p>
                    )}
                  </div>

                  {/* Password field */}
                  <div>
                    <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-2">
                      Password
                    </label>
                    <div className="relative group">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <Lock className="h-5 w-5 text-gray-400 group-hover:text-indigo-500 transition-colors" />
                      </div>
                      <input
                        {...register('password', { 
                          required: "Password is required", 
                          minLength: { 
                            value: 6, 
                            message: "Password must be at least 6 characters" 
                          } 
                        })}
                        type={showPassword ? "text" : "password"}
                        id="password"
                        placeholder="••••••••"
                        className={`w-full pl-10 pr-12 py-3 border rounded-xl text-gray-900 bg-white transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 ${
                          errors.password 
                            ? 'border-red-300 focus:ring-red-500/20 focus:border-red-500' 
                            : 'border-gray-300 focus:ring-indigo-500/20 focus:border-indigo-500 hover:border-indigo-300'
                        }`}
                        autoComplete="current-password"
                      />
                      <button
                        type="button"
                        className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600 transition-colors"
                        onClick={() => setShowPassword(!showPassword)}
                        aria-label={showPassword ? "Hide password" : "Show password"}
                      >
                        {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                      </button>
                    </div>
                    {errors.password && (
                      <p className="mt-1 text-sm text-red-600 animate-fade-in">{errors.password.message}</p>
                    )}
                  </div>

                  {/* Remember me & Forgot password */}
                  <div className="flex items-center justify-between">
                    <label className="custom-checkbox flex items-center gap-2 cursor-pointer">
                      <input type="checkbox" className="hidden" />
                      <span className="w-5 h-5 border-2 border-gray-300 rounded flex items-center justify-center transition-colors hover:border-indigo-400">
                        <svg className="w-3 h-3 text-white opacity-0" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                        </svg>
                      </span>
                      <span className="text-sm text-gray-600">Remember me</span>
                    </label>
                    <Link 
                      to="/forgot-password" 
                      className="text-sm font-medium text-indigo-600 hover:text-indigo-800 transition-colors"
                    >
                      Forgot password?
                    </Link>
                  </div>

                  {/* Submit button */}
                  <button
                    type="submit"
                    disabled={isLoading}
                    className={`w-full py-3.5 px-4 bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-semibold rounded-xl transition-all duration-300 flex items-center justify-center gap-3 shadow-md hover:shadow-lg ${
                      isLoading 
                        ? 'opacity-80 cursor-not-allowed' 
                        : 'hover:from-indigo-700 hover:to-purple-700 hover:-translate-y-0.5 active:translate-y-0'
                    }`}
                  >
                    {isLoading ? (
                      <>
                        <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                        <span>Signing in...</span>
                      </>
                    ) : (
                      <>
                        <LogIn className="w-5 h-5" />
                        <span>Sign In</span>
                      </>
                    )}
                  </button>

                  {/* Divider */}
                  <div className="relative my-8">
                    <div className="absolute inset-0 flex items-center">
                      <div className="w-full border-t border-gray-300"></div>
                    </div>
                    <div className="relative flex justify-center text-sm">
                      <span className="px-4 bg-white text-gray-500">Or continue with</span>
                    </div>
                  </div>

                  {/* Google login button */}
                  <button
                    type="button"
                    onClick={handleGoogleLogin}
                    className="w-full py-3 px-4 border border-gray-300 rounded-xl font-medium text-gray-700 hover:bg-gray-50 transition-all duration-300 hover:border-gray-400 flex items-center justify-center gap-3 group"
                  >
                    <svg className="w-5 h-5" viewBox="0 0 24 24">
                      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                      <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                    </svg>
                    <span className="group-hover:text-gray-900 transition-colors">Continue with Google</span>
                  </button>

                  {/* Sign up link */}
                  <div className="text-center pt-6 border-t border-gray-200">
                    <p className="text-gray-600 text-sm mb-2">New to TORGIDS?</p>
                    <Link
                      to="/register"
                      className="inline-flex items-center gap-2 text-indigo-600 hover:text-indigo-800 font-semibold text-sm transition-colors group"
                    >
                      Create an account
                      <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                    </Link>
                  </div>

                  {/* Back to home */}
                  <div className="text-center">
                    <Link
                      to="/"
                      className="inline-flex items-center gap-1 text-gray-500 hover:text-gray-700 text-sm transition-colors"
                    >
                      ← Back to Homepage
                    </Link>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default Login;