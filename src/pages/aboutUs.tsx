import React from 'react';
import { Shield, Award, Users, Car, TrendingUp, Globe, MapPin, Phone, Mail, ArrowRight, Target, Heart, Zap, Leaf } from 'lucide-react';
import { Link } from 'react-router-dom';

const AboutUs = () => {
    return (
        <div className="bg-white">
            {/* Hero Section */}
            <section className="relative min-h-[70vh] bg-gradient-to-r from-slate-900 via-blue-900 to-slate-900 flex items-center justify-center overflow-hidden">
                <div className="absolute inset-0 bg-black/50"></div>
                <div className="relative z-10 max-w-6xl mx-auto px-6 py-20 text-center text-white">
                    <h1 className="text-5xl md:text-6xl font-bold mb-6 bg-gradient-to-r from-white via-blue-200 to-white bg-clip-text text-transparent">
                        About Torgids
                    </h1>
                    <p className="text-2xl md:text-3xl font-semibold mb-8 text-blue-200">
                        Driving Your Journey, Powering Your Success
                    </p>
                    <p className="text-lg md:text-xl text-gray-300 max-w-3xl mx-auto leading-relaxed">
                        Torgids is East Africa's premier vehicle rental platform, connecting businesses 
                        and individuals with reliable transportation solutions. We're revolutionizing 
                        the way people access vehicles through technology, trust, and exceptional service.
                    </p>
                </div>
            </section>

            {/* Mission & Vision Section */}
            <section className="py-16 md:py-24 bg-gradient-to-b from-white to-blue-50">
                <div className="max-w-6xl mx-auto px-6">
                    <div className="grid md:grid-cols-2 gap-8 md:gap-12">
                        <div className="bg-white rounded-2xl p-8 md:p-10 shadow-xl border border-blue-100 hover:shadow-2xl transition-shadow duration-300">
                            <div className="w-20 h-20 bg-gradient-to-br from-blue-500 to-blue-700 rounded-2xl flex items-center justify-center mb-6">
                                <Globe className="w-10 h-10 text-white" />
                            </div>
                            <h3 className="text-2xl md:text-3xl font-bold text-gray-800 mb-4">Our Vision</h3>
                            <p className="text-gray-600 leading-relaxed text-lg">
                                To become Africa's most trusted vehicle rental ecosystem, 
                                making transportation accessible and affordable for everyone 
                                while driving economic growth across the continent.
                            </p>
                        </div>
                        
                        <div className="bg-white rounded-2xl p-8 md:p-10 shadow-xl border border-emerald-100 hover:shadow-2xl transition-shadow duration-300">
                            <div className="w-20 h-20 bg-gradient-to-br from-emerald-500 to-emerald-700 rounded-2xl flex items-center justify-center mb-6">
                                <TrendingUp className="w-10 h-10 text-white" />
                            </div>
                            <h3 className="text-2xl md:text-3xl font-bold text-gray-800 mb-4">Our Mission</h3>
                            <p className="text-gray-600 leading-relaxed text-lg">
                                To provide seamless, reliable, and innovative vehicle rental 
                                solutions that empower businesses, support tourism, and 
                                enhance mobility through cutting-edge technology.
                            </p>
                        </div>
                    </div>
                </div>
            </section>

            {/* Stats Section */}
            <section className="py-16 md:py-20 bg-gradient-to-br from-slate-900 to-blue-900 text-white">
                <div className="max-w-6xl mx-auto px-6">
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
                        <div className="text-center">
                            <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
                                <Car className="w-8 h-8" />
                            </div>
                            <h3 className="text-4xl font-bold mb-2">500+</h3>
                            <p className="text-gray-300">Vehicles Available</p>
                        </div>
                        
                        <div className="text-center">
                            <div className="w-16 h-16 bg-gradient-to-br from-purple-500 to-purple-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
                                <Users className="w-8 h-8" />
                            </div>
                            <h3 className="text-4xl font-bold mb-2">10,000+</h3>
                            <p className="text-gray-300">Happy Customers</p>
                        </div>
                        
                        <div className="text-center">
                            <div className="w-16 h-16 bg-gradient-to-br from-amber-500 to-amber-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
                                <Award className="w-8 h-8" />
                            </div>
                            <h3 className="text-4xl font-bold mb-2">25+</h3>
                            <p className="text-gray-300">Industry Awards</p>
                        </div>
                        
                        <div className="text-center">
                            <div className="w-16 h-16 bg-gradient-to-br from-emerald-500 to-emerald-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
                                <Shield className="w-8 h-8" />
                            </div>
                            <h3 className="text-4xl font-bold mb-2">99.7%</h3>
                            <p className="text-gray-300">Safety Record</p>
                        </div>
                    </div>
                </div>
            </section>

            {/* Values Section */}
            <section className="py-16 md:py-24 bg-white">
                <div className="max-w-6xl mx-auto px-6">
                    <div className="text-center mb-12">
                        <h2 className="text-3xl md:text-4xl font-bold text-gray-800 mb-4">Our Core Values</h2>
                        <p className="text-gray-600 text-lg max-w-2xl mx-auto">The principles that drive everything we do</p>
                    </div>
                    
                    <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
                        <div className="bg-gradient-to-br from-white to-blue-50 p-8 rounded-2xl border border-blue-100 hover:border-blue-300 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl">
                            <div className="w-14 h-14 bg-gradient-to-br from-blue-500 to-blue-700 rounded-2xl flex items-center justify-center mb-6">
                                <Shield className="w-7 h-7 text-white" />
                            </div>
                            <h4 className="text-xl font-bold text-gray-800 mb-3">Trust & Reliability</h4>
                            <p className="text-gray-600">Every vehicle is thoroughly inspected and maintained to the highest standards for your peace of mind.</p>
                        </div>
                        
                        <div className="bg-gradient-to-br from-white to-purple-50 p-8 rounded-2xl border border-purple-100 hover:border-purple-300 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl">
                            <div className="w-14 h-14 bg-gradient-to-br from-purple-500 to-purple-700 rounded-2xl flex items-center justify-center mb-6">
                                <Zap className="w-7 h-7 text-white" />
                            </div>
                            <h4 className="text-xl font-bold text-gray-800 mb-3">Innovation</h4>
                            <p className="text-gray-600">Leveraging technology to create seamless booking experiences and smart fleet management.</p>
                        </div>
                        
                        <div className="bg-gradient-to-br from-white to-pink-50 p-8 rounded-2xl border border-pink-100 hover:border-pink-300 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl">
                            <div className="w-14 h-14 bg-gradient-to-br from-pink-500 to-pink-700 rounded-2xl flex items-center justify-center mb-6">
                                <Heart className="w-7 h-7 text-white" />
                            </div>
                            <h4 className="text-xl font-bold text-gray-800 mb-3">Community Impact</h4>
                            <p className="text-gray-600">Supporting local economies and creating opportunities for vehicle owners across East Africa.</p>
                        </div>
                        
                        <div className="bg-gradient-to-br from-white to-emerald-50 p-8 rounded-2xl border border-emerald-100 hover:border-emerald-300 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl">
                            <div className="w-14 h-14 bg-gradient-to-br from-emerald-500 to-emerald-700 rounded-2xl flex items-center justify-center mb-6">
                                <Leaf className="w-7 h-7 text-white" />
                            </div>
                            <h4 className="text-xl font-bold text-gray-800 mb-3">Sustainability</h4>
                            <p className="text-gray-600">Promoting eco-friendly vehicles and responsible transportation practices.</p>
                        </div>
                    </div>
                </div>
            </section>

            {/* Story Section */}
            <section className="py-16 md:py-24 bg-gradient-to-br from-slate-50 to-blue-50">
                <div className="max-w-6xl mx-auto px-6">
                    <div className="grid lg:grid-cols-2 gap-12 items-center">
                        <div>
                            <h2 className="text-3xl md:text-4xl font-bold text-gray-800 mb-6">Our Story</h2>
                            <div className="space-y-4 text-gray-700">
                                <p className="text-lg leading-relaxed">
                                    Founded in 2020, Torgids emerged from a simple observation: 
                                    accessing reliable vehicles in East Africa was challenging 
                                    for both individuals and businesses. What started as a small 
                                    fleet of 10 vehicles has grown into a comprehensive platform 
                                    serving thousands of customers across the region.
                                </p>
                                <p className="text-lg leading-relaxed">
                                    Today, we partner with individual vehicle owners, fleet 
                                    managers, and corporate clients to create a vibrant ecosystem 
                                    that makes transportation accessible, affordable, and reliable 
                                    for everyone.
                                </p>
                            </div>
                            <div className="flex gap-8 mt-8">
                                <div className="text-center">
                                    <div className="text-3xl font-bold text-blue-600 mb-1">2020</div>
                                    <div className="text-sm text-gray-600 font-medium">Founded</div>
                                </div>
                                <div className="text-center">
                                    <div className="text-3xl font-bold text-blue-600 mb-1">5</div>
                                    <div className="text-sm text-gray-600 font-medium">Countries</div>
                                </div>
                                <div className="text-center">
                                    <div className="text-3xl font-bold text-blue-600 mb-1">50+</div>
                                    <div className="text-sm text-gray-600 font-medium">Team Members</div>
                                </div>
                            </div>
                        </div>
                        <div className="bg-gradient-to-br from-blue-500 to-blue-700 rounded-2xl p-8 md:p-12 text-white shadow-2xl">
                            <div className="w-24 h-24 bg-white/20 rounded-2xl flex items-center justify-center mx-auto mb-6">
                                <Car className="w-12 h-12" />
                            </div>
                            <h3 className="text-2xl font-bold text-center mb-4">Our Journey in Motion</h3>
                            <p className="text-center text-blue-100">
                                From humble beginnings to regional leadership, our commitment 
                                to excellence drives every mile of our journey.
                            </p>
                        </div>
                    </div>
                </div>
            </section>

            {/* CTA Section */}
            <section className="py-16 md:py-24 bg-gradient-to-r from-slate-900 via-blue-900 to-slate-900 text-white">
                <div className="max-w-4xl mx-auto px-6 text-center">
                    <h2 className="text-3xl md:text-4xl font-bold mb-6">Ready to Get Started?</h2>
                    <p className="text-xl text-gray-300 mb-10 max-w-2xl mx-auto">
                        Join thousands of satisfied customers who trust Torgids for their transportation needs
                    </p>
                    <div className="flex flex-col sm:flex-row gap-4 justify-center">
                        <Link to="/vehicles">
                            <button className="px-8 py-4 bg-gradient-to-r from-blue-500 to-blue-700 text-white font-semibold rounded-xl hover:from-blue-600 hover:to-blue-800 transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl hover:shadow-blue-500/40 flex items-center gap-2">
                                Book a Vehicle <ArrowRight className="w-5 h-5" />
                            </button>
                        </Link>
                        <button className="px-8 py-4 bg-transparent border-2 border-white/30 text-white font-semibold rounded-xl hover:bg-white/10 hover:border-white/50 transition-all duration-300 hover:-translate-y-1">
                            Become a Partner
                        </button>
                    </div>
                </div>
            </section>

            {/* Footer Section */}
            <footer className="bg-gray-900 text-white py-12 md:py-16">
                <div className="max-w-6xl mx-auto px-6">
                    <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8 mb-12">
                        <div>
                            <h4 className="text-lg font-bold mb-6 text-blue-300">Office</h4>
                            <div className="space-y-3 text-gray-400">
                                <p>123 Commerce Avenue</p>
                                <p>Tech City, 10101</p>
                                <p className="flex items-center gap-2">
                                    <Phone className="w-4 h-4" />
                                    (555) 123-4567
                                </p>
                                <p className="flex items-center gap-2">
                                    <Mail className="w-4 h-4" />
                                    info@torgids.com
                                </p>
                            </div>
                            <button className="mt-6 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors duration-300">
                                Get Directions
                            </button>
                        </div>
                        
                        <div>
                            <h4 className="text-lg font-bold mb-6 text-blue-300">Company</h4>
                            <ul className="space-y-3 text-gray-400">
                                <li className="hover:text-white transition-colors duration-200 cursor-pointer">About Us</li>
                                <li className="hover:text-white transition-colors duration-200 cursor-pointer">Our Team</li>
                                <li className="hover:text-white transition-colors duration-200 cursor-pointer">Careers</li>
                                <li className="hover:text-white transition-colors duration-200 cursor-pointer">Contact</li>
                                <li className="hover:text-white transition-colors duration-200 cursor-pointer">Privacy Policy</li>
                            </ul>
                            <button className="mt-6 px-6 py-3 border border-gray-700 text-gray-300 rounded-lg hover:bg-gray-800 transition-colors duration-300">
                                View Careers
                            </button>
                        </div>
                        
                        <div>
                            <h4 className="text-lg font-bold mb-6 text-blue-300">Services</h4>
                            <ul className="space-y-3 text-gray-400">
                                <li className="hover:text-white transition-colors duration-200 cursor-pointer">Vehicle Rental</li>
                                <li className="hover:text-white transition-colors duration-200 cursor-pointer">Fleet Management</li>
                                <li className="hover:text-white transition-colors duration-200 cursor-pointer">Corporate Leasing</li>
                                <li className="hover:text-white transition-colors duration-200 cursor-pointer">Tour Packages</li>
                            </ul>
                            <button className="mt-6 px-6 py-3 border border-gray-700 text-gray-300 rounded-lg hover:bg-gray-800 transition-colors duration-300">
                                Our Services
                            </button>
                        </div>
                        
                        <div>
                            <h4 className="text-lg font-bold mb-6 text-blue-300">Resources</h4>
                            <ul className="space-y-3 text-gray-400">
                                <li className="hover:text-white transition-colors duration-200 cursor-pointer">Case Studies</li>
                                <li className="hover:text-white transition-colors duration-200 cursor-pointer">FAQs</li>
                                <li className="hover:text-white transition-colors duration-200 cursor-pointer">Blog</li>
                                <li className="hover:text-white transition-colors duration-200 cursor-pointer">Support Docs</li>
                            </ul>
                            <button className="mt-6 px-6 py-3 border border-gray-700 text-gray-300 rounded-lg hover:bg-gray-800 transition-colors duration-300">
                                Browse Resources
                            </button>
                        </div>
                    </div>
                    
                    <div className="border-t border-gray-800 pt-8 text-center">
                        <p className="text-gray-500">
                            &copy; {new Date().getFullYear()} Torgids Vehicle Rental System. All rights reserved.
                        </p>
                    </div>
                </div>
            </footer>
        </div>
    );
};

export default AboutUs;