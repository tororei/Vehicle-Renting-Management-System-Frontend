import React, { useState } from 'react';
import { 
  Phone, 
  Mail, 
  MapPin, 
  Send, 
  MessageCircle, 
  CheckCircle,
  Clock,
  Users,
  Shield,
  Zap,
  ChevronRight,
  ExternalLink
} from 'lucide-react';

const Contact = () => {
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        phone: '',
        subject: '',
        message: ''
    });
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [submitStatus, setSubmitStatus] = useState<'success' | 'error' | null>(null);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);
        setSubmitStatus(null);

        try {
            const currentUser = JSON.parse(localStorage.getItem('user') || '{}');
            const user_id = currentUser.user_id || null;

            const ticketData = {
                user_id: user_id,
                subject: formData.subject,
                description: `
Name: ${formData.name}
Email: ${formData.email}
Phone: ${formData.phone}
Message: ${formData.message}
                `.trim()
            };

            const response = await fetch('/api/support/tickets', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(ticketData)
            });

            if (response.ok) {
                const result = await response.json();
                setSubmitStatus('success');
                setFormData({
                    name: '',
                    email: '',
                    phone: '',
                    subject: '',
                    message: ''
                });
            } else {
                throw new Error('Failed to create support ticket');
            }
        } catch (error) {
            console.error('Error creating support ticket:', error);
            setSubmitStatus('error');
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <>
            <style>
                {`
                    @keyframes fadeIn {
                        from {
                            opacity: 0;
                            transform: translateY(20px);
                        }
                        to {
                            opacity: 1;
                            transform: translateY(0);
                        }
                    }

                    @keyframes float {
                        0%, 100% {
                            transform: translateY(0);
                        }
                        50% {
                            transform: translateY(-10px);
                        }
                    }

                    .animate-fade-in {
                        animation: fadeIn 0.6s ease-out;
                    }

                    .animate-float {
                        animation: float 3s ease-in-out infinite;
                    }

                    .gradient-border {
                        position: relative;
                        background: linear-gradient(white, white) padding-box,
                                    linear-gradient(135deg, #667eea 0%, #764ba2 100%) border-box;
                        border: 2px solid transparent;
                    }

                    .glass-effect {
                        background: rgba(255, 255, 255, 0.1);
                        backdrop-filter: blur(10px);
                        border: 1px solid rgba(255, 255, 255, 0.2);
                    }

                    .input-focus:focus {
                        box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
                        border-color: #3b82f6;
                    }

                    .card-hover {
                        transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
                    }

                    .card-hover:hover {
                        transform: translateY(-5px);
                        box-shadow: 0 20px 40px rgba(0, 0, 0, 0.1);
                    }

                    .icon-hover {
                        transition: all 0.3s ease;
                    }

                    .contact-card:hover .icon-hover {
                        transform: scale(1.1) rotate(5deg);
                    }
                `}
            </style>

            <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white">
                {/* Hero Section */}
                <section className="relative overflow-hidden">
                    <div className="absolute inset-0 bg-gradient-to-r from-blue-900 via-blue-800 to-indigo-900" />
                    
                    {/* Animated Background Elements */}
                    <div className="absolute top-20 left-10 w-72 h-72 bg-blue-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-float" />
                    <div className="absolute bottom-20 right-10 w-72 h-72 bg-purple-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-float" style={{ animationDelay: '1.5s' }} />
                    
                    <div className="relative container mx-auto px-4 sm:px-6 lg:px-8 py-24 lg:py-32">
                        <div className="max-w-4xl mx-auto text-center">
                            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-white mb-6 leading-tight">
                                Get in Touch With Us
                            </h1>
                            <p className="text-xl text-blue-100 mb-10 max-w-2xl mx-auto leading-relaxed">
                                We're here to help you with any questions about our premium vehicle rental services
                            </p>
                            
                            {/* Stats */}
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 max-w-3xl mx-auto">
                                <div className="glass-effect rounded-xl p-4">
                                    <div className="text-2xl font-bold text-white mb-1">24/7</div>
                                    <div className="text-sm text-blue-200">Support Available</div>
                                </div>
                                <div className="glass-effect rounded-xl p-4">
                                    <div className="text-2xl font-bold text-white mb-1">2-4h</div>
                                    <div className="text-sm text-blue-200">Response Time</div>
                                </div>
                                <div className="glass-effect rounded-xl p-4">
                                    <div className="text-2xl font-bold text-white mb-1">98%</div>
                                    <div className="text-sm text-blue-200">Satisfaction Rate</div>
                                </div>
                                <div className="glass-effect rounded-xl p-4">
                                    <div className="text-2xl font-bold text-white mb-1">100%</div>
                                    <div className="text-sm text-blue-200">Secure Communication</div>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Contact Cards */}
                <section className="relative -mt-16">
                    <div className="container mx-auto px-4 sm:px-6 lg:px-8">
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                            <div className="contact-card bg-white rounded-2xl shadow-xl p-6 card-hover animate-fade-in">
                                <div className="w-14 h-14 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center mb-5 icon-hover">
                                    <Phone className="text-white" size={24} />
                                </div>
                                <h3 className="text-xl font-bold text-gray-900 mb-3">Call Us</h3>
                                <p className="text-blue-600 font-semibold text-lg mb-2">+254 700 123 456</p>
                                <p className="text-gray-500 text-sm">Mon to Fri 8am to 8pm</p>
                            </div>

                            <div className="contact-card bg-white rounded-2xl shadow-xl p-6 card-hover animate-fade-in" style={{ animationDelay: '0.1s' }}>
                                <div className="w-14 h-14 bg-gradient-to-br from-emerald-500 to-emerald-600 rounded-xl flex items-center justify-center mb-5 icon-hover">
                                    <Mail className="text-white" size={24} />
                                </div>
                                <h3 className="text-xl font-bold text-gray-900 mb-3">Email Us</h3>
                                <p className="text-emerald-600 font-semibold text-lg mb-2">support@torgids.com</p>
                                <p className="text-gray-500 text-sm">24/7 email response</p>
                            </div>

                            <div className="contact-card bg-white rounded-2xl shadow-xl p-6 card-hover animate-fade-in" style={{ animationDelay: '0.2s' }}>
                                <div className="w-14 h-14 bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl flex items-center justify-center mb-5 icon-hover">
                                    <MapPin className="text-white" size={24} />
                                </div>
                                <h3 className="text-xl font-bold text-gray-900 mb-3">Visit Office</h3>
                                <p className="text-purple-600 font-semibold text-lg mb-2">Nairobi, Kenya</p>
                                <p className="text-gray-500 text-sm">123 Commerce Avenue</p>
                            </div>

                            <div className="contact-card bg-white rounded-2xl shadow-xl p-6 card-hover animate-fade-in" style={{ animationDelay: '0.3s' }}>
                                <div className="w-14 h-14 bg-gradient-to-br from-amber-500 to-amber-600 rounded-xl flex items-center justify-center mb-5 icon-hover">
                                    <MessageCircle className="text-white" size={24} />
                                </div>
                                <h3 className="text-xl font-bold text-gray-900 mb-3">Live Chat</h3>
                                <p className="text-amber-600 font-semibold text-lg mb-2">Available Now</p>
                                <p className="text-gray-500 text-sm">Instant support</p>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Main Contact Section */}
                <section className="py-16 lg:py-24">
                    <div className="container mx-auto px-4 sm:px-6 lg:px-8">
                        <div className="max-w-6xl mx-auto">
                            <div className="text-center mb-12 lg:mb-16">
                                <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-gray-900 mb-4">
                                    Send Us a Message
                                </h2>
                                <p className="text-lg text-gray-600 max-w-2xl mx-auto">
                                    Fill out the form below and we'll create a support ticket for faster assistance
                                </p>
                            </div>

                            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                                {/* Form Section */}
                                <div className="lg:col-span-2">
                                    <div className="gradient-border rounded-2xl p-6 sm:p-8 shadow-xl animate-fade-in">
                                        {submitStatus === 'success' && (
                                            <div className="mb-6 p-4 bg-gradient-to-r from-emerald-50 to-emerald-100 rounded-xl border border-emerald-200 flex items-center gap-3">
                                                <CheckCircle className="text-emerald-600 flex-shrink-0" size={24} />
                                                <div>
                                                    <p className="font-semibold text-emerald-900">Thank you! Your support ticket has been created.</p>
                                                    <p className="text-sm text-emerald-700">We'll get back to you within 2-4 hours.</p>
                                                </div>
                                            </div>
                                        )}

                                        <form onSubmit={handleSubmit} className="space-y-6">
                                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                                                <div>
                                                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                                                        Full Name *
                                                    </label>
                                                    <input
                                                        type="text"
                                                        name="name"
                                                        value={formData.name}
                                                        onChange={handleChange}
                                                        required
                                                        className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none input-focus transition-all duration-300"
                                                        placeholder="Enter your full name"
                                                    />
                                                </div>

                                                <div>
                                                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                                                        Email Address *
                                                    </label>
                                                    <input
                                                        type="email"
                                                        name="email"
                                                        value={formData.email}
                                                        onChange={handleChange}
                                                        required
                                                        className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none input-focus transition-all duration-300"
                                                        placeholder="Enter your email"
                                                    />
                                                </div>
                                            </div>

                                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                                                <div>
                                                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                                                        Phone Number
                                                    </label>
                                                    <input
                                                        type="tel"
                                                        name="phone"
                                                        value={formData.phone}
                                                        onChange={handleChange}
                                                        className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none input-focus transition-all duration-300"
                                                        placeholder="Enter your phone number"
                                                    />
                                                </div>

                                                <div>
                                                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                                                        Subject *
                                                    </label>
                                                    <select
                                                        name="subject"
                                                        value={formData.subject}
                                                        onChange={handleChange}
                                                        required
                                                        className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none input-focus transition-all duration-300 appearance-none"
                                                    >
                                                        <option value="">Select a subject</option>
                                                        <option value="Booking Inquiry">Booking Inquiry</option>
                                                        <option value="Technical Support">Technical Support</option>
                                                        <option value="Billing Issue">Billing Issue</option>
                                                        <option value="Vehicle Issue">Vehicle Issue</option>
                                                        <option value="Partnership">Partnership</option>
                                                        <option value="Other">Other</option>
                                                    </select>
                                                </div>
                                            </div>

                                            <div>
                                                <label className="block text-sm font-semibold text-gray-700 mb-2">
                                                    Message *
                                                </label>
                                                <textarea
                                                    name="message"
                                                    value={formData.message}
                                                    onChange={handleChange}
                                                    required
                                                    rows={5}
                                                    className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none input-focus transition-all duration-300 resize-none"
                                                    placeholder="Tell us how we can help you..."
                                                />
                                            </div>

                                            <button
                                                type="submit"
                                                disabled={isSubmitting}
                                                className="w-full py-4 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-semibold rounded-xl transition-all duration-300 transform hover:-translate-y-1 hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:transform-none flex items-center justify-center gap-3"
                                            >
                                                <Send size={20} />
                                                {isSubmitting ? 'Creating Support Ticket...' : 'Create Support Ticket'}
                                                <ChevronRight size={20} />
                                            </button>
                                        </form>
                                    </div>
                                </div>

                                {/* Info Sidebar */}
                                <div className="space-y-8 animate-fade-in" style={{ animationDelay: '0.2s' }}>
                                    {/* Business Hours */}
                                    <div className="bg-white rounded-2xl shadow-xl p-6 border border-gray-100">
                                        <div className="flex items-center gap-3 mb-6">
                                            <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center">
                                                <Clock className="text-white" size={24} />
                                            </div>
                                            <div>
                                                <h3 className="text-xl font-bold text-gray-900">Business Hours</h3>
                                                <p className="text-gray-500 text-sm">When we're available</p>
                                            </div>
                                        </div>

                                        <div className="space-y-4">
                                            <div className="flex justify-between items-center pb-3 border-b border-gray-100">
                                                <span className="text-gray-600">Monday - Friday</span>
                                                <span className="font-semibold text-gray-900">8:00 AM - 8:00 PM</span>
                                            </div>
                                            <div className="flex justify-between items-center pb-3 border-b border-gray-100">
                                                <span className="text-gray-600">Saturday</span>
                                                <span className="font-semibold text-gray-900">9:00 AM - 6:00 PM</span>
                                            </div>
                                            <div className="flex justify-between items-center">
                                                <span className="text-gray-600">Sunday</span>
                                                <span className="font-semibold text-gray-900">10:00 AM - 4:00 PM</span>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Support Features */}
                                    <div className="bg-gradient-to-br from-blue-900 to-blue-800 rounded-2xl p-6 text-white">
                                        <h3 className="text-xl font-bold mb-6">Why Our Support?</h3>
                                        <div className="space-y-4">
                                            <div className="flex items-center gap-3">
                                                <div className="w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center">
                                                    <Zap size={18} />
                                                </div>
                                                <div>
                                                    <h4 className="font-semibold">Fast Response</h4>
                                                    <p className="text-blue-200 text-sm">2-4 hour response time</p>
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-3">
                                                <div className="w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center">
                                                    <Users size={18} />
                                                </div>
                                                <div>
                                                    <h4 className="font-semibold">Expert Team</h4>
                                                    <p className="text-blue-200 text-sm">Certified professionals</p>
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-3">
                                                <div className="w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center">
                                                    <Shield size={18} />
                                                </div>
                                                <div>
                                                    <h4 className="font-semibold">Secure & Private</h4>
                                                    <p className="text-blue-200 text-sm">Encrypted communication</p>
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Quick Links */}
                                    <div className="bg-white rounded-2xl shadow-xl p-6 border border-gray-100">
                                        <h3 className="text-xl font-bold text-gray-900 mb-4">Quick Links</h3>
                                        <div className="space-y-3">
                                            <a 
                                                href="/help" 
                                                className="flex items-center justify-between p-3 bg-gray-50 hover:bg-blue-50 rounded-xl transition-colors group"
                                            >
                                                <span className="font-medium text-gray-700 group-hover:text-blue-600">Help Center</span>
                                                <ExternalLink size={16} className="text-gray-400 group-hover:text-blue-600" />
                                            </a>
                                            <a 
                                                href="/vehicles" 
                                                className="flex items-center justify-between p-3 bg-gray-50 hover:bg-blue-50 rounded-xl transition-colors group"
                                            >
                                                <span className="font-medium text-gray-700 group-hover:text-blue-600">Browse Vehicles</span>
                                                <ExternalLink size={16} className="text-gray-400 group-hover:text-blue-600" />
                                            </a>
                                            <a 
                                                href="/dashboard" 
                                                className="flex items-center justify-between p-3 bg-gray-50 hover:bg-blue-50 rounded-xl transition-colors group"
                                            >
                                                <span className="font-medium text-gray-700 group-hover:text-blue-600">My Dashboard</span>
                                                <ExternalLink size={16} className="text-gray-400 group-hover:text-blue-600" />
                                            </a>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

                {/* FAQ Section */}
                <section className="py-16 lg:py-24 bg-gradient-to-b from-gray-50 to-white">
                    <div className="container mx-auto px-4 sm:px-6 lg:px-8">
                        <div className="max-w-4xl mx-auto text-center mb-12 lg:mb-16">
                            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-gray-900 mb-4">
                                Frequently Asked Questions
                            </h2>
                            <p className="text-lg text-gray-600">
                                Quick answers to common questions about our support system
                            </p>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-6xl mx-auto">
                            <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100 hover:shadow-xl transition-all duration-300">
                                <div className="flex items-start gap-4">
                                    <div className="w-12 h-12 bg-blue-50 rounded-xl flex items-center justify-center flex-shrink-0">
                                        <Clock className="text-blue-600" size={20} />
                                    </div>
                                    <div>
                                        <h3 className="text-xl font-bold text-gray-900 mb-2">How quickly do you respond?</h3>
                                        <p className="text-gray-600">We typically respond within 2-4 hours during business hours for all support tickets.</p>
                                    </div>
                                </div>
                            </div>

                            <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100 hover:shadow-xl transition-all duration-300">
                                <div className="flex items-start gap-4">
                                    <div className="w-12 h-12 bg-emerald-50 rounded-xl flex items-center justify-center flex-shrink-0">
                                        <Users className="text-emerald-600" size={20} />
                                    </div>
                                    <div>
                                        <h3 className="text-xl font-bold text-gray-900 mb-2">Can I check my ticket status?</h3>
                                        <p className="text-gray-600">Yes, you can view all your support tickets and their status in your dashboard.</p>
                                    </div>
                                </div>
                            </div>

                            <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100 hover:shadow-xl transition-all duration-300">
                                <div className="flex items-start gap-4">
                                    <div className="w-12 h-12 bg-purple-50 rounded-xl flex items-center justify-center flex-shrink-0">
                                        <Shield className="text-purple-600" size={20} />
                                    </div>
                                    <div>
                                        <h3 className="text-xl font-bold text-gray-900 mb-2">What information is stored?</h3>
                                        <p className="text-gray-600">Contact info, issue description, and communication history for better support.</p>
                                    </div>
                                </div>
                            </div>

                            <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100 hover:shadow-xl transition-all duration-300">
                                <div className="flex items-start gap-4">
                                    <div className="w-12 h-12 bg-amber-50 rounded-xl flex items-center justify-center flex-shrink-0">
                                        <Zap className="text-amber-600" size={20} />
                                    </div>
                                    <div>
                                        <h3 className="text-xl font-bold text-gray-900 mb-2">Do I need an account?</h3>
                                        <p className="text-gray-600">No, but having an account helps track your ticket history and get faster responses.</p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* CTA */}
                        <div className="max-w-2xl mx-auto mt-16 text-center">
                            <div className="bg-gradient-to-r from-blue-600 to-blue-700 rounded-2xl p-8 text-white">
                                <h3 className="text-2xl font-bold mb-4">Still Have Questions?</h3>
                                <p className="text-blue-100 mb-6">
                                    Can't find what you're looking for? Our team is ready to help.
                                </p>
                                <div className="flex flex-wrap gap-4 justify-center">
                                    <button 
                                        onClick={() => window.location.href = 'tel:+254700123456'}
                                        className="px-6 py-3 bg-white text-blue-600 font-semibold rounded-xl hover:bg-gray-100 transition-colors flex items-center gap-2"
                                    >
                                        <Phone size={18} />
                                        Call Now
                                    </button>
                                    <button 
                                        onClick={() => window.location.href = 'mailto:support@torgids.com'}
                                        className="px-6 py-3 bg-transparent border-2 border-white text-white font-semibold rounded-xl hover:bg-white/10 transition-colors flex items-center gap-2"
                                    >
                                        <Mail size={18} />
                                        Email Us
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>
            </div>
        </>
    );
};

export default Contact;