import React, { useState, useRef, useEffect } from 'react';
import { 
  Search, 
  HelpCircle, 
  FileText, 
  MessageSquare, 
  Phone, 
  Mail, 
  ChevronRight,
  Clock,
  CheckCircle,
  AlertCircle,
  Shield,
  CreditCard,
  Car,
  User,
  Settings,
  ExternalLink,
  X,
  Send,
  Minimize2,
  Maximize2,
  Bot,
  MessageCircle
} from 'lucide-react';

interface Message {
  id: string;
  text: string;
  sender: 'user' | 'support';
  timestamp: Date;
}

const LiveChatWidget: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      text: 'Hello! 👋 How can I help you today?',
      sender: 'support',
      timestamp: new Date()
    }
  ]);
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    if (isOpen && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isOpen]);

  const handleSendMessage = () => {
    if (!inputText.trim()) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      text: inputText,
      sender: 'user',
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputText('');
    setIsTyping(true);

    // Simulate support response
    setTimeout(() => {
      const responses = [
        "I understand. Let me check that for you.",
        "Thanks for sharing that information.",
        "I'll need to verify that with our team.",
        "That's a great question! Let me get you the right answer.",
        "I'm looking into this for you right now.",
        "Could you provide more details about your issue?",
        "I can help you with that!",
        "Let me connect you with the right department.",
        "I'll escalate this to our senior support team.",
        "Based on what you've described, here's what I suggest..."
      ];

      const randomResponse = responses[Math.floor(Math.random() * responses.length)];
      
      const supportMessage: Message = {
        id: (Date.now() + 1).toString(),
        text: randomResponse,
        sender: 'support',
        timestamp: new Date()
      };

      setMessages(prev => [...prev, supportMessage]);
      setIsTyping(false);
    }, 1000 + Math.random() * 2000);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <>
      {/* Chat Widget Toggle Button */}
      <button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-6 right-6 z-50 w-14 h-14 bg-gradient-to-r from-green-600 to-green-700 text-white rounded-full shadow-2xl hover:shadow-green-500/50 hover:scale-110 transition-all duration-300 flex items-center justify-center group"
        aria-label="Open live chat"
      >
        <MessageCircle size={24} />
        <span className="absolute -top-2 -right-2 w-5 h-5 bg-red-500 rounded-full animate-pulse border-2 border-white"></span>
      </button>

      {/* Chat Window */}
      {isOpen && (
        <div className={`fixed z-[100] ${isMinimized ? 'bottom-6 right-24' : 'bottom-24 right-6'} transition-all duration-300`}>
          <div className={`bg-white rounded-2xl shadow-2xl border border-gray-200 overflow-hidden ${
            isMinimized ? 'w-80' : 'w-96 h-[500px]'
          }`}>
            {/* Header */}
            <div className="bg-gradient-to-r from-green-600 to-green-700 text-white p-4 flex justify-between items-center">
              <div className="flex items-center gap-3">
                <div className="relative">
                  <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center">
                    <User size={20} />
                  </div>
                  <span className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-400 rounded-full border-2 border-white"></span>
                </div>
                <div>
                  <h3 className="font-bold text-lg">Live Support</h3>
                  <p className="text-green-100 text-sm flex items-center gap-1">
                    <span className="w-2 h-2 bg-green-300 rounded-full animate-pulse"></span>
                    Online • 24/7
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setIsMinimized(!isMinimized)}
                  className="p-2 hover:bg-white/10 rounded-lg transition-colors"
                  aria-label={isMinimized ? "Maximize chat" : "Minimize chat"}
                >
                  {isMinimized ? <Maximize2 size={18} /> : <Minimize2 size={18} />}
                </button>
                <button
                  onClick={() => setIsOpen(false)}
                  className="p-2 hover:bg-white/10 rounded-lg transition-colors"
                  aria-label="Close chat"
                >
                  <X size={18} />
                </button>
              </div>
            </div>

            {!isMinimized && (
              <>
                {/* Messages Container */}
                <div className="flex-1 h-[380px] overflow-y-auto p-4 bg-gray-50">
                  <div className="space-y-4">
                    {messages.map((message) => (
                      <div
                        key={message.id}
                        className={`flex ${message.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                      >
                        <div
                          className={`max-w-[80%] rounded-2xl p-3 ${
                            message.sender === 'user'
                              ? 'bg-gradient-to-r from-green-500 to-green-600 text-white rounded-tr-none'
                              : 'bg-white text-gray-800 border border-gray-200 rounded-tl-none'
                          }`}
                        >
                          <div className="flex items-center gap-2 mb-1">
                            {message.sender === 'support' && (
                              <Bot size={12} className="text-green-500" />
                            )}
                            <span className="text-xs opacity-75">
                              {message.sender === 'user' ? 'You' : 'Support Agent'}
                            </span>
                            <Clock size={10} className="opacity-50" />
                            <span className="text-xs opacity-50">
                              {formatTime(message.timestamp)}
                            </span>
                          </div>
                          <p className="text-sm">{message.text}</p>
                        </div>
                      </div>
                    ))}
                    
                    {isTyping && (
                      <div className="flex justify-start">
                        <div className="bg-white border border-gray-200 rounded-2xl rounded-tl-none p-3">
                          <div className="flex items-center gap-2">
                            <div className="flex space-x-1">
                              <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                              <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                              <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                            </div>
                            <span className="text-xs text-gray-500">Support is typing...</span>
                          </div>
                        </div>
                      </div>
                    )}
                    
                    <div ref={messagesEndRef} />
                  </div>
                </div>

                {/* Input Area */}
                <div className="border-t border-gray-200 p-4">
                  <div className="flex gap-2">
                    <input
                      ref={inputRef}
                      type="text"
                      value={inputText}
                      onChange={(e) => setInputText(e.target.value)}
                      onKeyPress={handleKeyPress}
                      placeholder="Type your message..."
                      className="flex-1 px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:border-green-500 focus:ring-2 focus:ring-green-100"
                    />
                    <button
                      onClick={handleSendMessage}
                      disabled={!inputText.trim()}
                      className="px-4 bg-gradient-to-r from-green-600 to-green-700 text-white rounded-xl hover:from-green-700 hover:to-green-800 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 flex items-center justify-center"
                    >
                      <Send size={20} />
                    </button>
                  </div>
                  <p className="text-xs text-gray-500 text-center mt-2">
                    Press Enter to send • Messages are not stored
                  </p>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </>
  );
};

const Help = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('all');
  const [expandedFaq, setExpandedFaq] = useState<number | null>(null);

  const faqCategories = [
    { id: 'booking', label: 'Booking & Reservations', icon: <FileText size={20} />, count: 8 },
    { id: 'payment', label: 'Payments & Billing', icon: <CreditCard size={20} />, count: 6 },
    { id: 'vehicle', label: 'Vehicle Information', icon: <Car size={20} />, count: 10 },
    { id: 'account', label: 'Account Management', icon: <User size={20} />, count: 5 },
    { id: 'technical', label: 'Technical Support', icon: <Settings size={20} />, count: 4 },
    { id: 'safety', label: 'Safety & Security', icon: <Shield size={20} />, count: 3 }
  ];

  const faqItems = [
    {
      id: 1,
      category: 'booking',
      question: 'How do I make a reservation?',
      answer: 'You can make a reservation through our website, mobile app, or by calling our customer service. Simply select your desired vehicle, choose pickup/dropoff dates and locations, and proceed with payment.',
      extendedAnswer: 'For website bookings: Visit our vehicles page, filter by your preferences, select a vehicle, choose dates and location, review pricing, and complete payment. For mobile app: Download from App Store or Google Play, create an account, and follow the same steps. Phone bookings: Call +254 700 123 456 and our agents will assist you.',
      popular: true,
      relatedLinks: [
        { text: 'View available vehicles', url: '/vehicles' },
        { text: 'Booking terms & conditions', url: '/terms' }
      ]
    },
    {
      id: 2,
      category: 'booking',
      question: 'Can I modify or cancel my booking?',
      answer: 'Yes, you can modify or cancel your booking up to 24 hours before pickup time without any penalty.',
      extendedAnswer: 'Modifications: Log into your account, go to "My Bookings", select the booking you want to modify, and make changes to dates, vehicle, or location. Cancellations: Same process, choose "Cancel Booking". Full refund if cancelled 24+ hours in advance. 50% refund for 12-24 hours. No refund within 12 hours of pickup.',
      popular: true,
      relatedLinks: [
        { text: 'Manage my bookings', url: '/dashboard' },
        { text: 'Cancellation policy', url: '/policy/cancellation' }
      ]
    },
    {
      id: 3,
      category: 'payment',
      question: 'What payment methods do you accept?',
      answer: 'We accept all major credit cards (Visa, MasterCard, American Express), debit cards, and mobile payments.',
      extendedAnswer: 'Accepted methods: Credit/debit cards (Visa, MasterCard, Amex), M-Pesa (Kenya), PayPal, Apple Pay, Google Pay, bank transfers. Security deposits: Held temporarily and released 3-5 business days after vehicle return. International cards accepted with 2% processing fee.',
      popular: true,
      relatedLinks: [
        { text: 'Payment security', url: '/security' },
        { text: 'View pricing', url: '/pricing' }
      ]
    },
    {
      id: 4,
      category: 'payment',
      question: 'Is there a security deposit?',
      answer: 'Yes, we require a security deposit that varies based on the vehicle category.',
      extendedAnswer: 'Deposit amounts: Economy - KES 5,000, Standard - KES 10,000, Premium - KES 20,000, Luxury - KES 50,000. Deposit is fully refundable within 3-5 business days after vehicle return if no damages or violations. We accept holds on credit cards or cash deposits.',
      popular: false,
      relatedLinks: [
        { text: 'Deposit policy', url: '/policy/deposit' },
        { text: 'Vehicle categories', url: '/vehicles/categories' }
      ]
    },
    {
      id: 5,
      category: 'vehicle',
      question: 'What documents do I need to rent a vehicle?',
      answer: 'You need a valid driver\'s license, national ID or passport, and a valid payment method.',
      extendedAnswer: 'Required documents: Valid driver\'s license (held for minimum 2 years), National ID/Passport, Proof of address (utility bill), Credit card in renter\'s name. International renters: Valid passport, International Driving Permit, Visa (if required), Home country license. Minimum age: 23 years for most vehicles.',
      popular: true,
      relatedLinks: [
        { text: 'Requirements checklist', url: '/requirements' },
        { text: 'International driving permit info', url: '/international' }
      ]
    },
    {
      id: 6,
      category: 'vehicle',
      question: 'What happens if the vehicle breaks down?',
      answer: 'All our vehicles are covered by 24/7 roadside assistance.',
      extendedAnswer: 'Breakdown procedure: 1. Call our 24/7 emergency hotline: +254 700 123 456. 2. Describe location and issue. 3. Stay with vehicle. 4. Technician dispatched within 60 minutes. 5. If unfixable on-site, replacement vehicle provided. All repair costs covered by us. Never use unauthorized repair services.',
      popular: false,
      relatedLinks: [
        { text: 'Emergency procedures', url: '/emergency' },
        { text: 'Roadside assistance terms', url: '/assistance' }
      ]
    },
    {
      id: 7,
      category: 'account',
      question: 'How do I create an account?',
      answer: 'Click on "Sign Up" in the top navigation, fill in your details, verify your email address.',
      extendedAnswer: 'Account creation steps: 1. Click "Sign Up" 2. Enter email and password 3. Verify email via link sent 4. Complete profile with personal details 5. Upload ID documents 6. Account activated (usually within 24 hours). Benefits: Faster bookings, booking history, exclusive deals, loyalty points.',
      popular: false,
      relatedLinks: [
        { text: 'Sign up now', url: '/register' },
        { text: 'Account benefits', url: '/account/benefits' }
      ]
    },
    {
      id: 8,
      category: 'technical',
      question: 'The website/app is not working properly',
      answer: 'Try clearing your browser cache and cookies, or update the app to the latest version.',
      extendedAnswer: 'Troubleshooting steps: 1. Clear browser cache/cookies 2. Update app from store 3. Try different browser 4. Check internet connection 5. Disable ad-blockers 6. Try incognito mode. If issues persist, contact technical support with: Browser version, error messages, screenshots, steps to reproduce.',
      popular: false,
      relatedLinks: [
        { text: 'System status', url: '/status' },
        { text: 'Contact technical support', url: '#tech-support' }
      ]
    },
    {
      id: 9,
      category: 'safety',
      question: 'What COVID-19 safety measures are in place?',
      answer: 'All vehicles are thoroughly sanitized between rentals. We provide sanitizers and masks upon request.',
      extendedAnswer: 'Safety measures: 1. Professional sanitization after every rental 2. High-touch areas disinfected 3. Masks and sanitizers provided 4. Contactless pickup/dropoff available 5. Digital documentation 6. Health checks for staff 7. Ventilation between rentals. We follow Ministry of Health guidelines.',
      popular: true,
      relatedLinks: [
        { text: 'COVID-19 policy', url: '/covid-policy' },
        { text: 'Safety standards', url: '/safety' }
      ]
    }
  ];

  const guides = [
    {
      title: 'Getting Started Guide',
      description: 'Complete guide for first-time users',
      icon: <HelpCircle size={24} />,
      link: '/guides/getting-started',
      action: () => window.open('/guides/getting-started', '_blank')
    },
    {
      title: 'Vehicle Pickup Process',
      description: 'Step-by-step pickup instructions',
      icon: <Car size={24} />,
      link: '/guides/pickup-process',
      action: () => window.open('/guides/pickup-process', '_blank')
    },
    {
      title: 'Safety Protocols',
      description: 'Important safety information',
      icon: <Shield size={24} />,
      link: '/guides/safety',
      action: () => window.open('/guides/safety', '_blank')
    },
    {
      title: 'Mobile App Guide',
      description: 'How to use our mobile application',
      icon: <Settings size={24} />,
      link: '/guides/mobile-app',
      action: () => window.open('/guides/mobile-app', '_blank')
    }
  ];

  const supportChannels = [
    {
      id: 'chat',
      icon: <MessageSquare size={32} />,
      title: 'Live Chat',
      description: 'Instant support 24/7',
      availability: 'Available Now',
      color: 'bg-green-500',
      actionText: 'Start Chat',
      action: () => {
        // Trigger chat window to open
        const chatButton = document.querySelector('[aria-label="Open live chat"]') as HTMLButtonElement;
        if (chatButton) {
          chatButton.click();
        }
      }
    },
    {
      id: 'phone',
      icon: <Phone size={32} />,
      title: 'Phone Support',
      description: 'Call us directly',
      availability: 'Mon-Sun, 6AM-10PM',
      color: 'bg-blue-500',
      actionText: '+254 700 123 456',
      action: () => {
        window.location.href = 'tel:+254700123456';
      }
    },
    {
      id: 'email',
      icon: <Mail size={32} />,
      title: 'Email Support',
      description: 'Get detailed responses',
      availability: '24/7 Response',
      color: 'bg-purple-500',
      actionText: 'support@torgids.com',
      action: () => {
        window.location.href = 'mailto:support@torgids.com?subject=Support%20Request&body=Hello%20TORGIDS%20Support,';
      }
    }
  ];

  const filteredFaqs = faqItems.filter(item => 
    activeCategory === 'all' || item.category === activeCategory
  ).filter(item =>
    item.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
    item.answer.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (item.extendedAnswer && item.extendedAnswer.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const handleReadMore = (faqId: number) => {
    if (expandedFaq === faqId) {
      setExpandedFaq(null);
    } else {
      setExpandedFaq(faqId);
    }
  };

  const handleClearSearch = () => {
    setSearchQuery('');
    setExpandedFaq(null);
  };

  const handleContactSupport = () => {
    alert('Redirecting to contact support form...');
    window.location.href = '/contact/support';
  };

  const handleCreateTicket = () => {
    alert('Opening support ticket form...');
    window.location.href = '/support/ticket';
  };

  const handleTechSupport = () => {
    alert('Opening technical support form...');
    window.location.href = '/support/technical';
  };

  return (
    <div className="w-full min-h-screen bg-gray-50">
      {/* Live Chat Widget - Added here */}
      <LiveChatWidget />
      
      {/* Hero Section */}
      <div className="w-full bg-gradient-to-r from-blue-900 to-blue-700 text-white py-16">
        <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center w-full">
            <h1 className="text-4xl md:text-5xl font-bold mb-4">How can we help you?</h1>
            <p className="text-xl md:text-2xl mb-8">
              Find answers to common questions or get in touch with our support team
            </p>
            
            {/* Search Bar */}
            <div className="max-w-2xl mx-auto w-full">
              <div className="relative w-full">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Search className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search for answers..."
                  className="w-full pl-10 pr-4 py-4 rounded-lg border-0 focus:ring-2 focus:ring-blue-500 text-gray-900"
                />
                {searchQuery && (
                  <button
                    onClick={handleClearSearch}
                    className="absolute inset-y-0 right-16 pr-3 flex items-center"
                  >
                    <X className="h-5 w-5 text-gray-400 hover:text-gray-600" />
                  </button>
                )}
                <div className="absolute inset-y-0 right-0 pr-3 flex items-center">
                  <span className="text-gray-400 text-sm">{filteredFaqs.length} results</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Support Channels */}
      <div className="w-full py-12">
        <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full">
            {supportChannels.map((channel) => (
              <div key={channel.id} className="w-full bg-white rounded-xl shadow-lg p-6 text-center hover:shadow-xl transition-shadow">
                <div className={`${channel.color} w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 text-white`}>
                  {channel.icon}
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">{channel.title}</h3>
                <p className="text-gray-600 mb-3">{channel.description}</p>
                <div className="flex items-center justify-center gap-2 text-sm text-gray-500 mb-4">
                  <Clock size={16} />
                  <span>{channel.availability}</span>
                </div>
                <button 
                  onClick={channel.action}
                  className="w-full py-2 bg-gray-100 hover:bg-gray-200 rounded-lg font-medium transition-colors cursor-pointer"
                >
                  {channel.actionText}
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="w-full py-12">
        <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row gap-8 w-full">
            {/* Left Sidebar - Categories */}
            <div className="lg:w-1/4 w-full">
              <div className="sticky top-24">
                <h2 className="text-2xl font-bold text-gray-900 mb-6">Browse by Category</h2>
                <div className="space-y-2 w-full">
                  <button
                    onClick={() => {
                      setActiveCategory('all');
                      setExpandedFaq(null);
                    }}
                    className={`w-full flex items-center justify-between p-4 rounded-lg text-left transition-colors cursor-pointer ${
                      activeCategory === 'all' 
                        ? 'bg-blue-50 text-blue-700 border-l-4 border-blue-500' 
                        : 'bg-white hover:bg-gray-50'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <HelpCircle size={20} />
                      <span className="font-medium">All Questions</span>
                    </div>
                    <span className="bg-gray-100 text-gray-600 text-sm px-2 py-1 rounded">
                      {faqItems.length}
                    </span>
                  </button>
                  
                  {faqCategories.map((category) => (
                    <button
                      key={category.id}
                      onClick={() => {
                        setActiveCategory(category.id);
                        setExpandedFaq(null);
                      }}
                      className={`w-full flex items-center justify-between p-4 rounded-lg text-left transition-colors cursor-pointer ${
                        activeCategory === category.id 
                          ? 'bg-blue-50 text-blue-700 border-l-4 border-blue-500' 
                          : 'bg-white hover:bg-gray-50'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        {category.icon}
                        <span className="font-medium">{category.label}</span>
                      </div>
                      <span className="bg-gray-100 text-gray-600 text-sm px-2 py-1 rounded">
                        {category.count}
                      </span>
                    </button>
                  ))}
                </div>

                {/* Quick Guides */}
                <div className="mt-8 w-full">
                  <h3 className="text-xl font-bold text-gray-900 mb-4">Quick Guides</h3>
                  <div className="space-y-3 w-full">
                    {guides.map((guide, index) => (
                      <button
                        key={index}
                        onClick={guide.action}
                        className="w-full flex items-center gap-3 p-3 bg-white rounded-lg hover:bg-gray-50 transition-colors cursor-pointer group text-left"
                      >
                        <div className="text-blue-600">
                          {guide.icon}
                        </div>
                        <div className="flex-1">
                          <h4 className="font-medium text-gray-900 group-hover:text-blue-600">{guide.title}</h4>
                          <p className="text-sm text-gray-500">{guide.description}</p>
                        </div>
                        <ExternalLink size={20} className="text-gray-400 group-hover:text-blue-600" />
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Right Content - FAQs */}
            <div className="lg:w-3/4 w-full">
              <div className="mb-8">
                <h2 className="text-2xl font-bold text-gray-900 mb-2">
                  {activeCategory === 'all' ? 'Frequently Asked Questions' : 
                   faqCategories.find(c => c.id === activeCategory)?.label}
                </h2>
                <p className="text-gray-600">
                  {filteredFaqs.length} questions found {searchQuery && `for "${searchQuery}"`}
                </p>
              </div>

              {filteredFaqs.length === 0 ? (
                <div className="w-full bg-white rounded-xl shadow p-8 text-center">
                  <AlertCircle className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-xl font-bold text-gray-900 mb-2">No results found</h3>
                  <p className="text-gray-600 mb-4">Try a different search term or browse by category</p>
                  <button
                    onClick={handleClearSearch}
                    className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors cursor-pointer"
                  >
                    Clear Search
                  </button>
                </div>
              ) : (
                <div className="space-y-4 w-full">
                  {filteredFaqs.map((faq) => (
                    <div key={faq.id} className="w-full bg-white rounded-xl shadow-lg overflow-hidden">
                      <div className="p-6 w-full">
                        <div className="flex items-start justify-between mb-3">
                          <div className="flex items-center gap-2">
                            <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                              faq.popular 
                                ? 'bg-green-100 text-green-800' 
                                : 'bg-gray-100 text-gray-800'
                            }`}>
                              {faq.popular ? 'Popular' : 'General'}
                            </span>
                            <span className="text-sm text-gray-500">
                              {faqCategories.find(c => c.id === faq.category)?.label}
                            </span>
                          </div>
                          {faq.popular && (
                            <CheckCircle size={20} className="text-green-500" />
                          )}
                        </div>
                        
                        <h3 className="text-lg font-bold text-gray-900 mb-3">{faq.question}</h3>
                        <p className="text-gray-600 leading-relaxed mb-3">{faq.answer}</p>
                        
                        {expandedFaq === faq.id && (
                          <div className="mt-4 p-4 bg-blue-50 rounded-lg border border-blue-100">
                            <h4 className="font-semibold text-blue-800 mb-2">Additional Details:</h4>
                            <p className="text-gray-700 mb-4">{faq.extendedAnswer}</p>
                            
                            {faq.relatedLinks && faq.relatedLinks.length > 0 && (
                              <div>
                                <h5 className="font-medium text-blue-800 mb-2">Related Links:</h5>
                                <div className="flex flex-wrap gap-2">
                                  {faq.relatedLinks.map((link, index) => (
                                    <a
                                      key={index}
                                      href={link.url}
                                      className="inline-flex items-center gap-1 px-3 py-1 bg-white text-blue-600 rounded-md hover:bg-blue-50 border border-blue-200 text-sm"
                                      target="_blank"
                                      rel="noopener noreferrer"
                                    >
                                      {link.text}
                                      <ExternalLink size={12} />
                                    </a>
                                  ))}
                                </div>
                              </div>
                            )}
                          </div>
                        )}
                        
                        <div className="mt-4 pt-4 border-t border-gray-100 flex justify-between items-center">
                          <button 
                            onClick={() => handleReadMore(faq.id)}
                            className="text-blue-600 hover:text-blue-800 font-medium flex items-center gap-1 cursor-pointer"
                          >
                            <span>{expandedFaq === faq.id ? 'Show less' : 'Read more'}</span>
                            <ChevronRight size={16} className={expandedFaq === faq.id ? 'rotate-90' : ''} />
                          </button>
                          <button 
                            onClick={() => {
                              if (faq.category === 'technical') {
                                handleTechSupport();
                              } else {
                                handleContactSupport();
                              }
                            }}
                            className="text-sm text-gray-500 hover:text-blue-600 cursor-pointer"
                          >
                            Still have questions?
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Still Need Help Section */}
              <div className="w-full mt-8 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl p-8">
                <div className="text-center w-full">
                  <h3 className="text-2xl font-bold text-gray-900 mb-3">Still need help?</h3>
                  <p className="text-gray-600 mb-6">
                    Can't find what you're looking for? Our support team is ready to assist you with any questions.
                  </p>
                  <div className="flex flex-wrap gap-4 justify-center">
                    <button 
                      onClick={handleContactSupport}
                      className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium cursor-pointer"
                    >
                      Contact Support
                    </button>
                    <button 
                      onClick={handleCreateTicket}
                      className="px-6 py-3 bg-white text-blue-600 border border-blue-200 rounded-lg hover:bg-blue-50 transition-colors font-medium cursor-pointer"
                    >
                      Create Support Ticket
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Tips Section */}
      <div className="w-full py-12 bg-white border-t border-gray-200">
        <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-center text-gray-900 mb-10">Quick Tips & Best Practices</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 w-full">
            <div className="w-full bg-gray-50 rounded-xl p-6 hover:shadow-md transition-shadow cursor-pointer">
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center text-blue-600 mb-4">
                <Car size={24} />
              </div>
              <h3 className="text-lg font-bold text-gray-900 mb-2">Vehicle Inspection</h3>
              <p className="text-gray-600">Always inspect the vehicle before and after rental, documenting any existing damage with photos.</p>
            </div>
            
            <div className="w-full bg-gray-50 rounded-xl p-6 hover:shadow-md transition-shadow cursor-pointer">
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center text-green-600 mb-4">
                <CreditCard size={24} />
              </div>
              <h3 className="text-lg font-bold text-gray-900 mb-2">Payment Security</h3>
              <p className="text-gray-600">Use secure payment methods and never share your credit card details via email or chat.</p>
            </div>
            
            <div className="w-full bg-gray-50 rounded-xl p-6 hover:shadow-md transition-shadow cursor-pointer">
              <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center text-purple-600 mb-4">
                <Shield size={24} />
              </div>
              <h3 className="text-lg font-bold text-gray-900 mb-2">Safety First</h3>
              <p className="text-gray-600">Always wear seatbelts, follow traffic rules, and never drive under the influence of alcohol.</p>
            </div>
            
            <div className="w-full bg-gray-50 rounded-xl p-6 hover:shadow-md transition-shadow cursor-pointer">
              <div className="w-12 h-12 bg-yellow-100 rounded-lg flex items-center justify-center text-yellow-600 mb-4">
                <Clock size={24} />
              </div>
              <h3 className="text-lg font-bold text-gray-900 mb-2">Timely Returns</h3>
              <p className="text-gray-600">Return vehicles on time to avoid late fees and ensure availability for other customers.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Help;