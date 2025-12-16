// FIXED VERSION - Update the role checking logic
import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom'; 
import { useSelector, useDispatch } from 'react-redux';
import { 
  LogOut, 
  Menu, 
  X, 
  User, 
  UserPlus, 
  ChevronDown, 
  LayoutDashboard,
  Car,
  Info,
  HelpCircle,
  Phone,
  Home,
  Shield
} from 'lucide-react';
import { 
  selectIsAuthenticated, 
  selectUser, 
  clearCredentials 
} from '../../Features/slices/AuthSlice';
import logoImage from '../../assets/LogoImage.png';

const Navbar: React.FC = () => {
    const [activeSection, setActiveSection] = useState('home');
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const [isProfileDropdownOpen, setIsProfileDropdownOpen] = useState(false);
    const [isScrolled, setIsScrolled] = useState(false);
    
    const isAuthenticated = useSelector(selectIsAuthenticated);
    const user = useSelector(selectUser);
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const location = useLocation();
    const profileDropdownRef = useRef<HTMLDivElement>(null);

    // FIXED: Check both possible property names for role
    const isAdmin = user?.role === 'admin' || user?.user_type === 'admin';
    const isRegularUser = isAuthenticated && !isAdmin;

    useEffect(() => {
        const path = location.pathname;
        if (path === '/') setActiveSection('home');
        else if (path === '/vehicles') setActiveSection('vehicles');
        else if (path === '/about') setActiveSection('about');
        else if (path === '/help') setActiveSection('help');
        else if (path === '/contact') setActiveSection('contact');
        else if (path.startsWith('/admin')) setActiveSection('admin');
        else if (path.startsWith('/dashboard')) setActiveSection('dashboard');
    }, [location.pathname]);

    useEffect(() => {
        const handleScroll = () => {
            setIsScrolled(window.scrollY > 10);
        };
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    // Close dropdown when clicking outside
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (profileDropdownRef.current && 
                !profileDropdownRef.current.contains(event.target as Node)) {
                setIsProfileDropdownOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const handleNavClick = (section: string) => {
        setActiveSection(section);
        setIsMobileMenuOpen(false);
    };

    const handleLogout = () => {
        dispatch(clearCredentials());
        navigate('/');
        setIsMobileMenuOpen(false);
        setIsProfileDropdownOpen(false);
    };

    const navItems = [
        { path: '/', label: 'Home', icon: <Home className="w-4 h-4" /> },
        { path: '/vehicles', label: 'Vehicles', icon: <Car className="w-4 h-4" /> },
        { path: '/about', label: 'About Us', icon: <Info className="w-4 h-4" /> },
        { path: '/help', label: 'Help', icon: <HelpCircle className="w-4 h-4" /> },
        { path: '/contact', label: 'Contact', icon: <Phone className="w-4 h-4" /> },
    ];

    return (
        <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
            isScrolled 
                ? 'bg-white/95 backdrop-blur-md border-b shadow-lg' 
                : 'bg-white border-b'
        } h-16 font-sans`}>
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-full">
                <div className="flex items-center justify-between h-full">
                    
                    {/* Logo */}
                    <div className="flex items-center">
                        <Link 
                            to="/" 
                            onClick={() => handleNavClick('home')}
                            className="flex items-center gap-2 hover:opacity-90 transition-opacity group"
                        >
                            <div className="relative">
                                <img 
                                    src={logoImage} 
                                    alt="TORGIDS Logo" 
                                    className="h-9 w-auto transition-transform group-hover:scale-105"
                                />
                                <div className="absolute -inset-1 bg-gradient-to-r from-purple-400/20 to-transparent rounded-full blur opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                            </div>
                            <span className="text-2xl font-black bg-gradient-to-r from-purple-700 to-purple-600 bg-clip-text text-transparent tracking-tight hidden sm:block">
                                TORGIDS
                            </span>
                        </Link>
                    </div>

                    {/* Desktop Navigation - Center */}
                    <div className="hidden lg:flex items-center justify-center flex-1 px-8">
                        <div className="flex items-center gap-1 bg-gray-50/80 backdrop-blur-sm rounded-2xl p-1.5 border border-gray-100">
                            {navItems.map((item) => (
                                <Link
                                    key={item.path}
                                    to={item.path}
                                    className={`
                                        flex items-center gap-2 px-4 py-2 text-sm font-semibold whitespace-nowrap transition-all duration-200 rounded-xl
                                        ${activeSection === item.label.toLowerCase().replace(' ', '') 
                                            ? 'bg-white text-purple-700 shadow-sm border border-gray-100' 
                                            : 'text-gray-600 hover:text-purple-700 hover:bg-white/60'
                                        }
                                    `}
                                    onClick={() => handleNavClick(item.label.toLowerCase().replace(' ', ''))}
                                >
                                    {item.icon}
                                    <span>{item.label}</span>
                                </Link>
                            ))}
                        </div>
                    </div>

                    {/* Right Section - FIXED LAYOUT */}
                    <div className="flex items-center gap-3 relative" ref={profileDropdownRef}>
                        
                        {/* Dashboard Links - Desktop - FIXED POSITIONING */}
                        <div className="hidden lg:flex items-center gap-3 mr-2">
                            {isAuthenticated && isRegularUser && (
                                <Link
                                    to="/dashboard"
                                    className={`
                                        flex items-center gap-2 px-4 py-2.5 font-semibold rounded-xl transition-all duration-200 text-sm whitespace-nowrap
                                        ${activeSection === 'dashboard'
                                            ? 'bg-gradient-to-r from-purple-700 to-purple-600 text-white shadow-lg shadow-purple-200'
                                            : 'bg-gradient-to-r from-purple-50 to-gray-50 text-purple-700 hover:shadow-md hover:shadow-purple-100 border border-purple-100'
                                        }
                                    `}
                                    onClick={() => handleNavClick('dashboard')}
                                >
                                    <LayoutDashboard className="w-4 h-4" />
                                    <span>Dashboard</span>
                                </Link>
                            )}

                            {isAuthenticated && isAdmin && (
                                <Link
                                    to="/admin/dashboard"
                                    className={`
                                        flex items-center gap-2 px-4 py-2.5 font-semibold rounded-xl transition-all duration-200 text-sm whitespace-nowrap
                                        ${activeSection === 'admin'
                                            ? 'bg-gradient-to-r from-red-600 to-red-500 text-white shadow-lg shadow-red-200'
                                            : 'bg-gradient-to-r from-red-50 to-gray-50 text-red-600 hover:shadow-md hover:shadow-red-100 border border-red-100'
                                        }
                                    `}
                                    onClick={() => handleNavClick('admin')}
                                >
                                    <Shield className="w-4 h-4" />
                                    <span>Admin Panel</span>
                                </Link>
                            )}
                        </div>

                        {/* Auth Section */}
                        {isAuthenticated ? (
                            <div className="relative">
                                <button
                                    onClick={() => setIsProfileDropdownOpen(!isProfileDropdownOpen)}
                                    className="flex items-center gap-2 px-3 py-2.5 hover:bg-gray-50 rounded-xl transition-all duration-200 group border border-transparent hover:border-gray-100"
                                    aria-label="User menu"
                                >
                                    <div className="relative">
                                        <div className="w-9 h-9 rounded-full bg-gradient-to-br from-purple-600 to-purple-500 flex items-center justify-center shadow-sm">
                                            <User className="w-4 h-4 text-white" />
                                        </div>
                                        {isAdmin && (
                                            <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-red-500 rounded-full border-2 border-white flex items-center justify-center">
                                                <Shield className="w-2 h-2 text-white" />
                                            </div>
                                        )}
                                    </div>
                                    <div className="hidden lg:block text-left max-w-[140px]">
                                        <p className="text-sm font-bold text-gray-900 truncate">
                                            {user?.first_name} {user?.last_name}
                                        </p>
                                        <p className="text-xs text-gray-500 font-medium truncate">
                                            {user?.email}
                                        </p>
                                    </div>
                                    <ChevronDown className={`w-4 h-4 text-gray-400 transition-transform duration-200 group-hover:text-gray-600 ${
                                        isProfileDropdownOpen ? 'rotate-180 text-gray-600' : ''
                                    }`} />
                                </button>

                                {/* Profile Dropdown - FIXED POSITIONING */}
                                {isProfileDropdownOpen && (
                                    <div className="absolute right-0 mt-2 w-72 bg-white shadow-xl border border-gray-100 rounded-2xl z-50 overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200">
                                        {/* Header */}
                                        <div className="p-4 bg-gradient-to-r from-purple-50/50 to-gray-50/50 border-b border-gray-100">
                                            <div className="flex items-center gap-3">
                                                <div className="relative">
                                                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-purple-600 to-purple-500 flex items-center justify-center shadow-sm">
                                                        <User className="w-5 h-5 text-white" />
                                                    </div>
                                                    {isAdmin && (
                                                        <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-red-500 rounded-full border-2 border-white flex items-center justify-center">
                                                            <Shield className="w-3 h-3 text-white" />
                                                        </div>
                                                    )}
                                                </div>
                                                <div className="flex-1 min-w-0">
                                                    <p className="font-bold text-gray-900 text-sm truncate">
                                                        {user?.first_name} {user?.last_name}
                                                    </p>
                                                    <p className="text-xs text-gray-600 truncate">
                                                        {user?.email}
                                                    </p>
                                                    <div className="flex items-center gap-2 mt-1">
                                                        <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-purple-100 text-purple-800">
                                                            {isAdmin ? 'Administrator' : 'Premium Member'}
                                                        </span>
                                                        <span className="text-xs text-gray-400">•</span>
                                                        <span className="text-xs text-gray-500">
                                                            ID: {user?.user_id?.toString().slice(-6)}
                                                        </span>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                        
                                        {/* Menu Items */}
                                        <div className="p-2">
                                            <div className="space-y-1">
                                                {isRegularUser ? (
                                                    <Link
                                                        to="/dashboard"
                                                        onClick={() => {
                                                            setIsProfileDropdownOpen(false);
                                                            handleNavClick('dashboard');
                                                        }}
                                                        className="flex items-center gap-3 px-3 py-2.5 text-left hover:bg-purple-50 rounded-xl text-sm font-medium text-gray-700 transition-colors group"
                                                    >
                                                        <div className="p-2 rounded-lg bg-gradient-to-r from-purple-100 to-purple-50 group-hover:from-purple-200 group-hover:to-purple-100">
                                                            <LayoutDashboard className="w-4 h-4 text-purple-600" />
                                                        </div>
                                                        <div>
                                                            <p className="font-semibold">My Dashboard</p>
                                                            <p className="text-xs text-gray-500">View bookings & manage account</p>
                                                        </div>
                                                    </Link>
                                                ) : (
                                                    <Link
                                                        to="/admin/dashboard"
                                                        onClick={() => {
                                                            setIsProfileDropdownOpen(false);
                                                            handleNavClick('admin');
                                                        }}
                                                        className="flex items-center gap-3 px-3 py-2.5 text-left hover:bg-red-50 rounded-xl text-sm font-medium text-gray-700 transition-colors group"
                                                    >
                                                        <div className="p-2 rounded-lg bg-gradient-to-r from-red-100 to-red-50 group-hover:from-red-200 group-hover:to-red-100">
                                                            <Shield className="w-4 h-4 text-red-600" />
                                                        </div>
                                                        <div>
                                                            <p className="font-semibold">Admin Dashboard</p>
                                                            <p className="text-xs text-gray-500">Manage system & monitor activity</p>
                                                        </div>
                                                    </Link>
                                                )}
                                                
                                                <button
                                                    onClick={handleLogout}
                                                    className="w-full flex items-center gap-3 px-3 py-2.5 text-left hover:bg-red-50 rounded-xl text-sm font-medium text-red-600 transition-colors group mt-2 border-t border-gray-100 pt-2"
                                                >
                                                    <div className="p-2 rounded-lg bg-gradient-to-r from-red-100 to-red-50 group-hover:from-red-200 group-hover:to-red-100">
                                                        <LogOut className="w-4 h-4" />
                                                    </div>
                                                    <div>
                                                        <p className="font-semibold">Sign Out</p>
                                                        <p className="text-xs text-gray-500">End your current session</p>
                                                    </div>
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </div>
                        ) : (
                            <div className="flex items-center gap-3">
                                <Link
                                    to="/login"
                                    onClick={() => handleNavClick('login')}
                                    className="px-4 py-2.5 border border-purple-200 text-purple-700 hover:bg-purple-50 font-semibold rounded-xl transition-all duration-200 text-sm hover:shadow-sm hover:border-purple-300"
                                >
                                    <span className="flex items-center gap-2">
                                        <User className="w-4 h-4" />
                                        <span>Sign In</span>
                                    </span>
                                </Link>
                                <Link
                                    to="/register"
                                    onClick={() => handleNavClick('register')}
                                    className="px-4 py-2.5 bg-gradient-to-r from-purple-600 to-purple-500 text-white hover:from-purple-700 hover:to-purple-600 font-semibold rounded-xl transition-all duration-200 text-sm hover:shadow-lg hover:shadow-purple-200"
                                >
                                    <span className="flex items-center gap-2">
                                        <UserPlus className="w-4 h-4" />
                                        <span>Get Started</span>
                                    </span>
                                </Link>
                            </div>
                        )}

                        {/* Mobile Menu Button */}
                        <button
                            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                            className="lg:hidden p-2.5 hover:bg-gray-50 rounded-xl transition-colors border border-transparent hover:border-gray-100"
                            aria-label="Toggle menu"
                        >
                            {isMobileMenuOpen ? (
                                <X className="w-5 h-5 text-gray-700" />
                            ) : (
                                <Menu className="w-5 h-5 text-gray-700" />
                            )}
                        </button>
                    </div>
                </div>
            </div>

            {/* Mobile Menu */}
            {isMobileMenuOpen && (
                <div className="lg:hidden fixed inset-0 top-16 bg-white z-50 animate-in slide-in-from-top duration-300">
                    <div className="h-full overflow-y-auto">
                        <div className="px-4 py-3">
                            <div className="space-y-1">
                                {navItems.map((item) => (
                                    <Link
                                        key={item.path}
                                        to={item.path}
                                        className={`
                                            flex items-center gap-3 px-4 py-3 text-base font-semibold rounded-xl transition-all duration-200
                                            ${activeSection === item.label.toLowerCase().replace(' ', '') 
                                                ? 'text-purple-700 bg-gradient-to-r from-purple-50 to-purple-25 border border-purple-100' 
                                                : 'text-gray-700 hover:text-purple-700 hover:bg-gray-50'
                                            }
                                        `}
                                        onClick={() => {
                                            handleNavClick(item.label.toLowerCase().replace(' ', ''));
                                            setIsMobileMenuOpen(false);
                                        }}
                                    >
                                        <div className={`p-2 rounded-lg ${
                                            activeSection === item.label.toLowerCase().replace(' ', '') 
                                                ? 'bg-gradient-to-r from-purple-100 to-purple-50' 
                                                : 'bg-gray-100'
                                        }`}>
                                            {item.icon}
                                        </div>
                                        <span>{item.label}</span>
                                    </Link>
                                ))}
                                
                                <div className="my-4 border-t border-gray-200"></div>
                                
                                {isAuthenticated ? (
                                    <>
                                        {isRegularUser && (
                                            <Link
                                                to="/dashboard"
                                                className="flex items-center gap-3 px-4 py-3 bg-gradient-to-r from-purple-600 to-purple-500 text-white rounded-xl font-semibold"
                                                onClick={() => {
                                                    handleNavClick('dashboard');
                                                    setIsMobileMenuOpen(false);
                                                }}
                                            >
                                                <div className="p-2 rounded-lg bg-white/20">
                                                    <LayoutDashboard className="w-5 h-5" />
                                                </div>
                                                <span>My Dashboard</span>
                                            </Link>
                                        )}
                                        
                                        {isAdmin && (
                                            <Link
                                                to="/admin/dashboard"
                                                className="flex items-center gap-3 px-4 py-3 bg-gradient-to-r from-red-600 to-red-500 text-white rounded-xl font-semibold"
                                                onClick={() => {
                                                    handleNavClick('admin');
                                                    setIsMobileMenuOpen(false);
                                                }}
                                            >
                                                <div className="p-2 rounded-lg bg-white/20">
                                                    <Shield className="w-5 h-5" />
                                                </div>
                                                <span>Admin Panel</span>
                                            </Link>
                                        )}
                                        
                                        <div className="my-4 border-t border-gray-200"></div>
                                        
                                        <div className="px-4 py-3 bg-gray-50 rounded-xl">
                                            <div className="flex items-center gap-3">
                                                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-600 to-purple-500 flex items-center justify-center">
                                                    <User className="w-5 h-5 text-white" />
                                                </div>
                                                <div>
                                                    <p className="font-bold text-gray-900 text-sm">
                                                        {user?.first_name} {user?.last_name}
                                                    </p>
                                                    <p className="text-xs text-gray-600">
                                                        {user?.email}
                                                    </p>
                                                </div>
                                            </div>
                                        </div>
                                        
                                        <button
                                            onClick={handleLogout}
                                            className="w-full flex items-center justify-center gap-2 px-4 py-3 text-red-600 hover:bg-red-50 rounded-xl font-semibold border border-red-100 mt-2"
                                        >
                                            <LogOut className="w-5 h-5" />
                                            <span>Sign Out</span>
                                        </button>
                                    </>
                                ) : (
                                    <>
                                        <div className="grid grid-cols-2 gap-3">
                                            <Link
                                                to="/login"
                                                onClick={() => {
                                                    handleNavClick('login');
                                                    setIsMobileMenuOpen(false);
                                                }}
                                                className="flex items-center justify-center gap-2 px-4 py-3 border border-purple-200 text-purple-700 rounded-xl font-semibold hover:bg-purple-50"
                                            >
                                                <User className="w-5 h-5" />
                                                <span>Sign In</span>
                                            </Link>
                                            <Link
                                                to="/register"
                                                onClick={() => {
                                                    handleNavClick('register');
                                                    setIsMobileMenuOpen(false);
                                                }}
                                                className="flex items-center justify-center gap-2 px-4 py-3 bg-gradient-to-r from-purple-600 to-purple-500 text-white rounded-xl font-semibold"
                                            >
                                                <UserPlus className="w-5 h-5" />
                                                <span>Register</span>
                                            </Link>
                                        </div>
                                    </>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </nav>
    );
};

export default Navbar;