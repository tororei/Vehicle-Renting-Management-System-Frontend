import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Play, 
  Pause,
  Shield, 
  Zap, 
  Clock, 
  MapPin,
  ArrowRight,
  Car,
  type LucideIcon
} from 'lucide-react';
import { useGetAllVehiclesQuery } from '../Features/api/VehiclesApi';

// Types
interface Vehicle {
  vehicle_id: string;
  rental_rate: number;
  availability: string;
  image1: string;
  vehicle_specification: {
    manufacturer: string;
    model: string;
    fuel_type: string;
    transmission: string;
    seating_capacity: number;
  };
}

interface HeroSlide {
  image: string;
  title: string;
  subtitle: string;
}

interface Feature {
  icon: LucideIcon;
  title: string;
  description: string;
}

// Modern Vehicle Card Component
const ModernVehicleCard: React.FC<{ vehicle: Vehicle; onBookNow: (vehicle: Vehicle) => void }> = ({ 
  vehicle, 
  onBookNow 
}) => {
  const spec = vehicle.vehicle_specification || vehicle;

  return (
    <div 
      className="group relative bg-white rounded-xl overflow-hidden border border-gray-200 shadow-sm hover:shadow-lg transition-all duration-300 hover:-translate-y-1 cursor-pointer"
      onClick={() => onBookNow(vehicle)}
    >
      <div className="aspect-[4/3] overflow-hidden bg-gray-100">
        <img 
          src={vehicle.image1 || '/placeholder-car.jpg'} 
          alt={`${spec.manufacturer} ${spec.model}`}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          loading="lazy"
        />
      </div>
      <div className="p-4">
        <div className="flex justify-between items-start mb-2">
          <div className="flex-1 min-w-0">
            <h3 className="text-lg font-semibold text-gray-900 truncate">
              {spec.manufacturer} {spec.model}
            </h3>
            <p className="text-sm text-gray-500 mt-1">
              {spec.fuel_type} • {spec.transmission} • {spec.seating_capacity} seats
            </p>
          </div>
          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ml-2 flex-shrink-0 ${
            vehicle.availability === 'available' 
              ? 'bg-green-100 text-green-800' 
              : 'bg-red-100 text-red-800'
          }`}>
            {vehicle.availability === 'available' ? 'Available' : 'Booked'}
          </span>
        </div>
        <div className="flex items-center justify-between mt-3 pt-3 border-t border-gray-100">
          <span className="text-sm text-gray-600">Daily rate</span>
          <span className="text-lg font-bold text-blue-600">
            KES {(vehicle.rental_rate * 150).toLocaleString()}
          </span>
        </div>
      </div>
    </div>
  );
};

const ModernHomeHero: React.FC = () => {
  const navigate = useNavigate();
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [currentSlide, setCurrentSlide] = useState<number>(0);
  const { data: vehicles = [] } = useGetAllVehiclesQuery();

  const heroSlides: HeroSlide[] = [
    {
      image: "https://images.unsplash.com/photo-1494976388531-d1058494cdd8?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1170&q=80",
      title: "Premium Car Rental",
      subtitle: "Experience luxury with our premium fleet"
    },
    {
      image: "https://images.unsplash.com/photo-1503376780353-7e6692767b70?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1170&q=80",
      title: "Anywhere, Anytime",
      subtitle: "24/7 service across multiple locations"
    },
    {
      image: "https://images.unsplash.com/photo-1549399542-7e3f8b79c341?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1074&q=80",
      title: "Best Rates Guaranteed",
      subtitle: "Competitive pricing with no hidden fees"
    }
  ];

  const features = [
    {
      icon: Zap,
      title: "Instant Booking",
      description: "Book your vehicle in minutes with our streamlined online system."
    },
    {
      icon: Shield,
      title: "Fully Insured",
      description: "Comprehensive coverage for peace of mind on every journey."
    },
    {
      icon: Clock,
      title: "24/7 Support",
      description: "Round-the-clock customer support and assistance."
    },
    {
      icon: MapPin,
      title: "Multiple Locations",
      description: "Convenient pickup and drop-off points nationwide."
    }
  ];

  useEffect(() => {
    let interval: number;
    if (isPlaying) {
      interval = window.setInterval(() => {
        setCurrentSlide((prev) => (prev + 1) % heroSlides.length);
      }, 5000);
    }
    return () => window.clearInterval(interval);
  }, [isPlaying, heroSlides.length]);

  const handleBookNow = () => navigate('/vehicles');
  const featuredVehicles = vehicles.slice(0, 4);

  return (
    <>
      {/* Custom CSS */}
      <style>{`
        @keyframes slideIn {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        
        .animate-slide-in {
          animation: slideIn 0.6s ease-out;
        }
        
        .hero-gradient {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        }
        
        .card-hover {
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        }
        
        .card-hover:hover {
          transform: translateY(-4px);
          box-shadow: 0 20px 40px rgba(0, 0, 0, 0.1);
        }
        
        .feature-icon {
          transition: all 0.3s ease;
        }
        
        .feature-card:hover .feature-icon {
          transform: scale(1.1) rotate(5deg);
        }
      `}</style>

      <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white">
        {/* Hero Section */}
        <section className="relative h-[85vh] min-h-[600px] overflow-hidden">
          {/* Background Slides */}
          <div className="absolute inset-0">
            {heroSlides.map((slide, index) => (
              <div
                key={index}
                className={`absolute inset-0 transition-opacity duration-1000 ${
                  index === currentSlide ? 'opacity-100' : 'opacity-0'
                }`}
              >
                <div 
                  className="absolute inset-0 bg-cover bg-center bg-no-repeat"
                  style={{ backgroundImage: `url(${slide.image})` }}
                />
                <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-black/50 to-black/70" />
              </div>
            ))}
          </div>

          {/* Content */}
          <div className="relative h-full flex items-center">
            <div className="container mx-auto px-4 sm:px-6 lg:px-8">
              <div className="max-w-3xl animate-slide-in">
                <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-white mb-4 leading-tight tracking-tight">
                  {heroSlides[currentSlide].title}
                </h1>
                <p className="text-lg sm:text-xl text-gray-200 mb-8 max-w-2xl leading-relaxed">
                  {heroSlides[currentSlide].subtitle}
                </p>
                <div className="flex flex-col sm:flex-row gap-3">
                  <button 
                    onClick={handleBookNow}
                    className="inline-flex items-center justify-center px-6 sm:px-8 py-3 sm:py-4 bg-white text-gray-900 font-semibold rounded-lg hover:bg-gray-100 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-xl focus:outline-none focus:ring-2 focus:ring-white/50"
                  >
                    <Car className="mr-2" size={20} />
                    Book Your Ride
                    <ArrowRight className="ml-2" size={20} />
                  </button>
                  <button 
                    onClick={() => navigate('/vehicles')}
                    className="inline-flex items-center justify-center px-6 sm:px-8 py-3 sm:py-4 bg-transparent text-white font-semibold rounded-lg border-2 border-white/30 hover:bg-white/10 transition-all duration-300 hover:border-white/50 focus:outline-none focus:ring-2 focus:ring-white/50"
                  >
                    View All Vehicles
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Controls */}
          <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 flex items-center gap-3">
            <button 
              onClick={() => setIsPlaying(!isPlaying)}
              className="w-9 h-9 rounded-full bg-white/20 backdrop-blur-sm border border-white/30 text-white flex items-center justify-center hover:bg-white/30 transition-all focus:outline-none focus:ring-2 focus:ring-white/50"
              aria-label={isPlaying ? "Pause slideshow" : "Play slideshow"}
            >
              {isPlaying ? <Pause size={16} /> : <Play size={16} />}
            </button>
            <div className="flex gap-2">
              {heroSlides.map((_, index) => (
                <button
                  key={index}
                  onClick={() => setCurrentSlide(index)}
                  className={`w-2 h-2 rounded-full transition-all focus:outline-none focus:ring-2 focus:ring-white/50 ${
                    index === currentSlide 
                      ? 'bg-white w-6' 
                      : 'bg-white/50 hover:bg-white/70'
                  }`}
                  aria-label={`Go to slide ${index + 1}`}
                />
              ))}
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section className="py-16 sm:py-20 lg:py-24">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12 lg:mb-16 animate-slide-in">
              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-gray-900 mb-3">
                Why Choose Us
              </h2>
              <p className="text-lg text-gray-600 max-w-2xl mx-auto">
                Premium service designed for your comfort and convenience
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {features.map((feature, index) => {
                const Icon = feature.icon;
                return (
                  <div 
                    key={index}
                    className="feature-card bg-white rounded-xl p-6 border border-gray-100 shadow-sm hover:shadow-md card-hover animate-slide-in"
                    style={{ animationDelay: `${index * 100}ms` }}
                  >
                    <div className="feature-icon w-12 h-12 bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg flex items-center justify-center mb-5">
                      <Icon className="text-white" size={22} />
                    </div>
                    <h3 className="text-xl font-semibold text-gray-900 mb-3">
                      {feature.title}
                    </h3>
                    <p className="text-gray-600 leading-relaxed">
                      {feature.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Featured Vehicles */}
        <section className="py-16 sm:py-20 lg:py-24 bg-gray-50">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12 lg:mb-16 animate-slide-in">
              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-gray-900 mb-3">
                Featured Vehicles
              </h2>
              <p className="text-lg text-gray-600">
                Explore our most popular rental options
              </p>
            </div>

            {featuredVehicles.length > 0 ? (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
                  {featuredVehicles.map((vehicle, index) => (
                    <div 
                      key={vehicle.vehicle_id}
                      className="animate-slide-in"
                      style={{ animationDelay: `${index * 100}ms` }}
                    >
                      <ModernVehicleCard
                        vehicle={vehicle}
                        onBookNow={handleBookNow}
                      />
                    </div>
                  ))}
                </div>
                
                <div className="text-center animate-slide-in">
                  <button 
                    onClick={() => navigate('/vehicles')}
                    className="inline-flex items-center justify-center px-8 py-4 bg-gradient-to-r from-blue-600 to-blue-700 text-white font-semibold rounded-lg hover:from-blue-700 hover:to-blue-800 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-xl focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                  >
                    Browse All Vehicles
                    <ArrowRight className="ml-2" size={20} />
                  </button>
                </div>
              </>
            ) : (
              <div className="text-center py-12 animate-slide-in">
                <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-100 rounded-full mb-4">
                  <Car className="text-blue-500" size={28} />
                </div>
                <p className="text-gray-600">Loading featured vehicles...</p>
              </div>
            )}
          </div>
        </section>
      </div>
    </>
  );
};

export default ModernHomeHero;