import React from 'react';
import { Car, Globe, Mail } from 'lucide-react';
import { Link } from 'react-router-dom';

const Footer: React.FC = () => {
    return (
        <footer className="bg-white border-t border-gray-100">
            <div className="container mx-auto px-4 sm:px-6 lg:px-8">
                <div className="py-6">
                    {/* Compact Row Layout */}
                    <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                        {/* Brand */}
                        <div className="flex items-center gap-2">
                            <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg flex items-center justify-center">
                                <Car className="text-white" size={16} />
                            </div>
                            <div>
                                <span className="text-lg font-bold bg-gradient-to-r from-blue-600 to-blue-800 bg-clip-text text-transparent">
                                    TORGIDS
                                </span>
                                <p className="text-xs text-gray-500">Premium Vehicle Rentals</p>
                            </div>
                        </div>

                        {/* Links */}
                        <div className="flex flex-wrap gap-4 justify-center">
                            <Link 
                                to="/vehicles" 
                                className="text-sm text-gray-600 hover:text-blue-600 transition-colors"
                            >
                                Vehicles
                            </Link>
                            <Link 
                                to="/about" 
                                className="text-sm text-gray-600 hover:text-blue-600 transition-colors"
                            >
                                About
                            </Link>
                            <Link 
                                to="/contact" 
                                className="text-sm text-gray-600 hover:text-blue-600 transition-colors"
                            >
                                Contact
                            </Link>
                            <a 
                                href="mailto:info@torgids.com" 
                                className="text-sm text-gray-600 hover:text-blue-600 transition-colors flex items-center gap-1"
                            >
                                <Mail size={14} />
                                Contact
                            </a>
                        </div>
                    </div>

                    {/* Bottom Row */}
                    <div className="mt-4 pt-4 border-t border-gray-100 flex flex-col md:flex-row md:items-center md:justify-between gap-2">
                        <p className="text-xs text-gray-500 text-center md:text-left">
                            © {new Date().getFullYear()} TORGIDS
                        </p>
                        <div className="flex items-center justify-center md:justify-end gap-4">
                            <p className="text-xs text-gray-500">
                                Nairobi, Kenya
                            </p>
                            <div className="flex items-center gap-1 text-xs text-gray-500">
                                <Globe size={12} />
                                <span>EN</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </footer>
    );
};

export default Footer;