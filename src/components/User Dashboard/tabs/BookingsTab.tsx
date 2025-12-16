// src/Components/UserDashboard/tabs/BookingsTab.tsx
import React, { useState, useMemo, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  Search, 
  Download, 
  AlertCircle, 
  Calendar,
  Car,
  MapPin,
  CheckCircle,
  Clock,
  XCircle,
  Eye,
  RefreshCw,
  X,
  Image as ImageIcon,
  Fuel,
  Users,
  Settings,
  Palette,
  Zap
} from 'lucide-react';
import { useSelector } from 'react-redux';
import { useGetUserBookingsQuery, useCancelBookingMutation } from '../../../Features/api/UserApi';
import { useGetAllVehiclesQuery } from '../../../Features/api/VehiclesApi';
import type { RootState, Booking, Vehicle } from '../../../Types/Types';
import '../../../Styles/UserDashboard/BookingsTab.css';

const BookingsTab: React.FC = () => {
  const user = useSelector((state: RootState) => state.auth.user);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
  const [isCancelModalOpen, setIsCancelModalOpen] = useState(false);
  const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false);

  const { 
    data: bookingsData, 
    isLoading: bookingsLoading, 
    error: bookingsError,
    refetch: refetchBookings,
    isFetching: isRefetching
  } = useGetUserBookingsQuery(user?.user_id?.toString() || '', {
    skip: !user?.user_id,
    refetchOnMountOrArgChange: true
  });

  // Fetch all vehicles to get the vehicle data
  const { 
    data: vehiclesData, 
    isLoading: vehiclesLoading,
    error: vehiclesError 
  } = useGetAllVehiclesQuery(undefined, {
    skip: !bookingsData || bookingsData.length === 0
  });

  const [cancelBooking, { isLoading: isCancelling }] = useCancelBookingMutation();

  // State to store enriched bookings with vehicle data
  const [enrichedBookings, setEnrichedBookings] = useState<Booking[]>([]);

  // Effect to combine bookings with vehicle data
  useEffect(() => {
    if (bookingsData && vehiclesData) {
      console.log('Combining bookings with vehicle data...');
      console.log('Bookings:', bookingsData);
      console.log('Vehicles:', vehiclesData);
      
      const enriched = bookingsData.map((booking: Booking) => {
        // Find the vehicle that matches this booking's vehicle_id
        const vehicle = vehiclesData.find((v: Vehicle) => v.vehicle_id === booking.vehicle_id);
        console.log(`Booking ${booking.booking_id} - vehicle_id: ${booking.vehicle_id}, Found vehicle:`, vehicle);
        
        return {
          ...booking,
          vehicle: vehicle || null
        };
      });
      
      setEnrichedBookings(enriched);
      console.log('Enriched bookings:', enriched);
    } else if (bookingsData) {
      console.log('No vehicles data available, using raw bookings');
      setEnrichedBookings(bookingsData);
    }
  }, [bookingsData, vehiclesData]);

  // Robust helper function to get vehicle images
  const getVehicleImages = (booking: Booking): string[] => {
    if (!booking.vehicle) {
      console.log('No vehicle found in booking:', booking.booking_id, 'vehicle_id:', booking.vehicle_id);
      return [];
    }
    
    const images: string[] = [];
    
    // Check direct image fields on vehicle (image1, image2, image3)
    const directImageFields = ['image1', 'image2', 'image3'] as const;
    
    directImageFields.forEach(field => {
      const imageUrl = booking.vehicle?.[field];
      if (imageUrl && typeof imageUrl === 'string' && imageUrl.trim() !== '') {
        images.push(imageUrl);
      }
    });
    
    // Check in vehicle_specification for exterior_image, interior_image, additional_image
    if (booking.vehicle.vehicle_specification) {
      const specImageFields = ['exterior_image', 'interior_image', 'additional_image'] as const;
      
      specImageFields.forEach(field => {
        const imageUrl = booking.vehicle?.vehicle_specification?.[field];
        if (imageUrl && typeof imageUrl === 'string' && imageUrl.trim() !== '') {
          images.push(imageUrl);
        }
      });
    }
    
    console.log(`Found ${images.length} images for booking ${booking.booking_id}:`, images);
    
    // If no images found, create a placeholder based on vehicle info
    if (images.length === 0) {
      const specs = getVehicleSpecifications(booking);
      const placeholderUrl = `https://via.placeholder.com/400x300/3B82F6/FFFFFF?text=${encodeURIComponent(specs.manufacturer + ' ' + specs.model)}`;
      images.push(placeholderUrl);
    }
    
    return images;
  };

  // Get primary image for display
  const getPrimaryImage = (booking: Booking): string => {
    const images = getVehicleImages(booking);
    return images[0] || '';
  };

  // Robust helper function to get vehicle specifications based on your database schema
  const getVehicleSpecifications = (booking: Booking) => {
    if (!booking.vehicle) {
      // If no vehicle data, try to create basic info from booking data
      return {
        manufacturer: 'Vehicle',
        model: `#${booking.vehicle_id}`,
        year: '',
        fuel_type: 'Not specified',
        engine_capacity: '',
        transmission: 'Not specified',
        seating_capacity: 'Not specified',
        color: 'Not specified',
        features: []
      };
    }
    
    // Use the vehicle_specification directly from the vehicle
    const spec = booking.vehicle.vehicle_specification;
    
    if (!spec) {
      return {
        manufacturer: 'Unknown Manufacturer',
        model: 'Unknown Model',
        year: '',
        fuel_type: 'Not specified',
        engine_capacity: '',
        transmission: 'Not specified',
        seating_capacity: 'Not specified',
        color: 'Not specified',
        features: []
      };
    }
    
    // Use only the fields that exist in your database schema
    const specifications = {
      manufacturer: spec.manufacturer || 'Unknown Manufacturer',
      model: spec.model || 'Unknown Model',
      year: spec.year?.toString() || '',
      fuel_type: spec.fuel_type || 'Not specified',
      engine_capacity: spec.engine_capacity?.toString() || '',
      transmission: spec.transmission || 'Not specified',
      seating_capacity: spec.seating_capacity?.toString() || 'Not specified',
      color: spec.color || 'Not specified',
      features: getVehicleFeatures(booking)
    };
    
    console.log('Specifications for booking', booking.booking_id, ':', specifications);
    return specifications;
  };

  // Helper function to get vehicle features
  const getVehicleFeatures = (booking: Booking): string[] => {
    if (!booking.vehicle?.vehicle_specification?.features) return [];
    
    const features = booking.vehicle.vehicle_specification.features;
    
    if (Array.isArray(features)) {
      return features;
    }
    if (typeof features === 'string') {
      try {
        const parsed = JSON.parse(features);
        if (Array.isArray(parsed)) return parsed;
      } catch {
        return features.split(',').map(f => f.trim()).filter(f => f);
      }
    }
    
    return [];
  };

  const bookings: Booking[] = enrichedBookings;

  const filteredBookings = useMemo(() => {
    return bookings.filter((booking: Booking) => {
      const vehicleSpecs = getVehicleSpecifications(booking);
      const searchText = searchTerm.toLowerCase();
      
      const matchesSearch = searchTerm === '' || 
        vehicleSpecs.manufacturer.toLowerCase().includes(searchText) ||
        vehicleSpecs.model.toLowerCase().includes(searchText) ||
        booking.booking_id?.toString().includes(searchTerm) ||
        vehicleSpecs.fuel_type.toLowerCase().includes(searchText);

      const matchesStatus = statusFilter === 'all' || booking.booking_status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [bookings, searchTerm, statusFilter]);

  const formatCurrency = (amount: number): string => {
    return new Intl.NumberFormat('en-KE', {
      style: 'currency',
      currency: 'KES',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount);
  };

  const formatDate = (dateString: string): string => {
    if (!dateString) return 'N/A';
    try {
      return new Date(dateString).toLocaleDateString('en-KE', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
      });
    } catch {
      return 'Invalid Date';
    }
  };

  const formatDateTime = (dateString: string): string => {
    if (!dateString) return 'N/A';
    try {
      return new Date(dateString).toLocaleDateString('en-KE', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch {
      return 'Invalid Date';
    }
  };

  const getStatusBadge = (status: string) => {
    const statusConfig: { [key: string]: { color: string; icon: React.ReactElement; label: string } } = {
      pending: { 
        color: 'orange', 
        icon: <Clock size={14} />,
        label: 'Pending Review'
      },
      confirmed: { 
        color: 'blue', 
        icon: <CheckCircle size={14} />,
        label: 'Confirmed'
      },
      active: { 
        color: 'green', 
        icon: <Car size={14} />,
        label: 'Active Rental'
      },
      completed: { 
        color: 'gray', 
        icon: <CheckCircle size={14} />,
        label: 'Completed'
      },
      cancelled: { 
        color: 'red', 
        icon: <XCircle size={14} />,
        label: 'Cancelled'
      }
    };

    const config = statusConfig[status] || statusConfig.pending;
    return (
      <span className={`status-badge status-${config.color}`}>
        {config.icon}
        {config.label}
      </span>
    );
  };

  const getPaymentStatusBadge = (status: string) => {
    const statusConfig: { [key: string]: { color: string; label: string } } = {
      pending: { color: 'orange', label: 'Payment Pending' },
      paid: { color: 'green', label: 'Paid' },
      failed: { color: 'red', label: 'Payment Failed' },
      refunded: { color: 'blue', label: 'Refunded' }
    };

    const config = statusConfig[status] || statusConfig.pending;
    return (
      <span className={`status-badge status-${config.color}`}>
        {config.label}
      </span>
    );
  };

  const handleCancelBooking = async () => {
    if (!selectedBooking) return;

    try {
      await cancelBooking(selectedBooking.booking_id.toString()).unwrap();
      setIsCancelModalOpen(false);
      setSelectedBooking(null);
      refetchBookings();
    } catch (error: any) {
      console.error('Cancel booking error:', error);
      alert(`Failed to cancel booking: ${error?.data?.message || 'Unknown error'}`);
    }
  };

  const handleViewDetails = (booking: Booking) => {
    setSelectedBooking(booking);
    setIsDetailsModalOpen(true);
  };

  const handleRefresh = () => {
    refetchBookings();
  };

  const canCancelBooking = (booking: Booking): boolean => {
    return ['pending', 'confirmed'].includes(booking.booking_status) && 
           booking.payment_status !== 'refunded';
  };

  const getDaysUntilPickup = (pickupDate: string): number => {
    if (!pickupDate) return 0;
    try {
      const today = new Date();
      const pickup = new Date(pickupDate);
      const diffTime = pickup.getTime() - today.getTime();
      return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    } catch {
      return 0;
    }
  };

  const getRentalDays = (booking: Booking): number => {
    if (!booking.booking_date || !booking.return_date) return 0;
    try {
      const start = new Date(booking.booking_date);
      const end = new Date(booking.return_date);
      const diffTime = end.getTime() - start.getTime();
      return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    } catch {
      return 0;
    }
  };

  const getSpecificationIcon = (field: string) => {
    switch (field) {
      case 'fuel_type':
      case 'engine_capacity':
        return <Fuel size={16} />;
      case 'seating_capacity':
        return <Users size={16} />;
      case 'transmission':
        return <Settings size={16} />;
      case 'color':
        return <Palette size={16} />;
      case 'year':
        return <Calendar size={16} />;
      default:
        return <Car size={16} />;
    }
  };

  // Combined loading state
  if (bookingsLoading || vehiclesLoading) {
    return (
      <div className="bookings-tab loading-state">
        <div className="loading-spinner large"></div>
        <p>Loading your bookings...</p>
      </div>
    );
  }

  if (bookingsError) {
    const error = bookingsError as any;
    return (
      <div className="bookings-tab error-state">
        <AlertCircle size={48} className="error-icon" />
        <h3>Failed to load bookings</h3>
        <p>We couldn't load your booking information. Please try again.</p>
        <div className="error-details">
          <p>Error: {error?.data?.message || error?.status || 'Unknown error'}</p>
        </div>
        <button 
          className="btn btn-primary" 
          onClick={handleRefresh}
          disabled={isRefetching}
        >
          <RefreshCw size={16} className={isRefetching ? 'spinning' : ''} />
          {isRefetching ? 'Retrying...' : 'Try Again'}
        </button>
      </div>
    );
  }

  return (
    <div className="bookings-tab">
      <div className="bookings-header">
        <div className="header-main">
          <h1>My Bookings</h1>
          <p>Manage and track your vehicle rentals</p>
        </div>
        <div className="header-actions">
          <button 
            className="btn btn-secondary refresh-btn"
            onClick={handleRefresh}
            disabled={isRefetching}
          >
            <RefreshCw size={16} className={isRefetching ? 'spinning' : ''} />
            {isRefetching ? 'Refreshing...' : 'Refresh'}
          </button>
        </div>
      </div>

      <div className="bookings-controls">
        <div className="search-container">
          <Search size={20} className="search-icon" />
          <input
            type="text"
            placeholder="Search by vehicle, model, or booking ID..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="filter-select"
        >
          <option value="all">All Status</option>
          <option value="pending">Pending</option>
          <option value="confirmed">Confirmed</option>
          <option value="active">Active</option>
          <option value="completed">Completed</option>
          <option value="cancelled">Cancelled</option>
        </select>

        <button className="btn btn-secondary export-btn">
          <Download size={16} />
          Export
        </button>
      </div>

      <div className="bookings-stats">
        <div className="stat-card">
          <span className="stat-number">{bookings.length}</span>
          <span className="stat-label">Total Bookings</span>
        </div>
        <div className="stat-card">
          <span className="stat-number">
            {bookings.filter((b: Booking) => 
              ['pending', 'confirmed', 'active'].includes(b.booking_status)
            ).length}
          </span>
          <span className="stat-label">Active</span>
        </div>
        <div className="stat-card">
          <span className="stat-number">
            {bookings.filter((b: Booking) => 
              b.booking_status === 'completed'
            ).length}
          </span>
          <span className="stat-label">Completed</span>
        </div>
      </div>

      {filteredBookings.length > 0 ? (
        <div className="bookings-grid">
          {filteredBookings.map((booking: Booking) => {
            const primaryImage = getPrimaryImage(booking);
            const vehicleFeatures = getVehicleFeatures(booking);
            const vehicleSpecs = getVehicleSpecifications(booking);
            
            // Create display details array
            const displayDetails = [
              vehicleSpecs.seating_capacity !== 'Not specified' && `${vehicleSpecs.seating_capacity} seats`,
              vehicleSpecs.fuel_type !== 'Not specified' && vehicleSpecs.fuel_type,
              vehicleSpecs.transmission !== 'Not specified' && vehicleSpecs.transmission,
              vehicleSpecs.engine_capacity && `${vehicleSpecs.engine_capacity}L`,
              vehicleSpecs.color !== 'Not specified' && vehicleSpecs.color
            ].filter(Boolean);

            return (
              <div key={booking.booking_id} className="booking-card">
                <div className="booking-card-header">
                  <div className="booking-meta">
                    <span className="booking-id">Booking #{booking.booking_id}</span>
                    <span className="booking-date">
                      Created: {formatDateTime(booking.created_at || booking.booking_date)}
                    </span>
                  </div>
                  <div className="booking-status">
                    {getStatusBadge(booking.booking_status)}
                    {getPaymentStatusBadge(booking.payment_status)}
                  </div>
                </div>

                <div className="booking-card-body">
                  <div className="vehicle-section">
                    <div className="vehicle-image-container">
                      {primaryImage ? (
                        <img 
                          src={primaryImage} 
                          alt={`${vehicleSpecs.manufacturer} ${vehicleSpecs.model}`}
                          className="vehicle-image"
                          loading="lazy"
                          onError={(e) => {
                            const target = e.target as HTMLImageElement;
                            target.style.display = 'none';
                            const placeholder = target.nextElementSibling as HTMLElement;
                            if (placeholder) {
                              placeholder.style.display = 'flex';
                              const vehicleName = placeholder.querySelector('.placeholder-text');
                              if (vehicleName) {
                                vehicleName.textContent = `${vehicleSpecs.manufacturer} ${vehicleSpecs.model}`;
                              }
                            }
                          }}
                          onLoad={(e) => {
                            const target = e.target as HTMLImageElement;
                            const placeholder = target.nextElementSibling as HTMLElement;
                            if (placeholder) placeholder.style.display = 'none';
                          }}
                        />
                      ) : null}
                      <div className="vehicle-image-placeholder" style={{ display: primaryImage ? 'none' : 'flex' }}>
                        <Car size={32} />
                        <span className="placeholder-text">
                          {`${vehicleSpecs.manufacturer} ${vehicleSpecs.model}`}
                        </span>
                      </div>
                    </div>
                    <div className="vehicle-info">
                      <h3 className="vehicle-name">
                        {vehicleSpecs.manufacturer} {vehicleSpecs.model} 
                        {vehicleSpecs.year && ` (${vehicleSpecs.year})`}
                      </h3>
                      {displayDetails.length > 0 && (
                        <p className="vehicle-details">
                          {displayDetails.join(' • ')}
                        </p>
                      )}
                      {vehicleFeatures.length > 0 && (
                        <div className="vehicle-features">
                          {vehicleFeatures.slice(0, 3).map((feature: string, index: number) => (
                            <span key={index} className="feature-tag">{feature}</span>
                          ))}
                          {vehicleFeatures.length > 3 && (
                            <span className="feature-tag">+{vehicleFeatures.length - 3} more</span>
                          )}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="booking-details-section">
                    <div className="detail-row">
                      <div className="detail-item">
                        <Calendar size={16} />
                        <div className="detail-content">
                          <span className="detail-label">Pickup Date</span>
                          <span className="detail-value">{formatDate(booking.booking_date)}</span>
                          {booking.booking_status === 'confirmed' && (
                            <span className="detail-note">
                              {getDaysUntilPickup(booking.booking_date)} days until pickup
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="detail-item">
                        <Calendar size={16} />
                        <div className="detail-content">
                          <span className="detail-label">Return Date</span>
                          <span className="detail-value">{formatDate(booking.return_date)}</span>
                        </div>
                      </div>
                    </div>
                    
                    <div className="detail-row">
                      <div className="detail-item">
                        <MapPin size={16} />
                        <div className="detail-content">
                          <span className="detail-label">Pickup Location</span>
                          <span className="detail-value">{booking.location?.name || 'Nairobi Central'}</span>
                        </div>
                      </div>
                      <div className="detail-item">
                        <Car size={16} />
                        <div className="detail-content">
                          <span className="detail-label">Rental Period</span>
                          <span className="detail-value">
                            {getRentalDays(booking)} days
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="booking-card-footer">
                    <div className="booking-total">
                      <span className="total-label">Total Amount</span>
                      <span className="total-amount">{formatCurrency(booking.total_amount)}</span>
                    </div>
                    <div className="booking-actions">
                      <button 
                        className="btn btn-secondary"
                        onClick={() => handleViewDetails(booking)}
                      >
                        <Eye size={16} />
                        View Details
                      </button>
                      {canCancelBooking(booking) && (
                        <button
                          className="btn btn-danger"
                          onClick={() => {
                            setSelectedBooking(booking);
                            setIsCancelModalOpen(true);
                          }}
                          disabled={isCancelling}
                        >
                          <XCircle size={16} />
                          Cancel
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="empty-state">
          <Calendar size={64} className="empty-icon" />
          <h3>No bookings found</h3>
          <p>
            {searchTerm || statusFilter !== 'all' 
              ? "No bookings match your current filters."
              : "You haven't made any bookings yet."
            }
          </p>
          <div className="empty-state-actions">
            <Link to="/vehicles" className="btn btn-primary">
              Browse Vehicles
            </Link>
            {(searchTerm || statusFilter !== 'all') && (
              <button 
                className="btn btn-secondary" 
                onClick={() => {
                  setSearchTerm('');
                  setStatusFilter('all');
                }}
              >
                Clear Filters
              </button>
            )}
          </div>
        </div>
      )}

      {/* Rest of the modals remain the same */}
      {/* View Details Modal */}
      {isDetailsModalOpen && selectedBooking && (
        <div className="modal-overlay active">
          <div className="modal booking-details-modal">
            <div className="modal-header">
              <h2>Booking Details</h2>
              <button 
                className="modal-close"
                onClick={() => setIsDetailsModalOpen(false)}
              >
                <X size={20} />
              </button>
            </div>
            
            <div className="modal-content">
              <div className="booking-details-grid">
                {/* Vehicle Images Section */}
                <div className="details-section">
                  <h3>Vehicle Images</h3>
                  <div className="vehicle-images-grid">
                    {getVehicleImages(selectedBooking).map((image, index) => (
                      <div key={index} className="vehicle-image-item">
                        <img 
                          src={image} 
                          alt={`${getVehicleSpecifications(selectedBooking).manufacturer} ${getVehicleSpecifications(selectedBooking).model} - Image ${index + 1}`}
                          className="details-image"
                          loading="lazy"
                          onError={(e) => {
                            const target = e.target as HTMLImageElement;
                            target.style.display = 'none';
                            const placeholder = target.nextElementSibling as HTMLElement;
                            if (placeholder) placeholder.style.display = 'flex';
                          }}
                        />
                        <div className="image-placeholder">
                          <ImageIcon size={24} />
                          <span>Image {index + 1}</span>
                        </div>
                      </div>
                    ))}
                    {getVehicleImages(selectedBooking).length === 0 && (
                      <div className="vehicle-image-item">
                        <div className="image-placeholder" style={{ display: 'flex' }}>
                          <Car size={32} />
                          <span>No Images Available</span>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Booking Information */}
                <div className="details-section">
                  <h3>Booking Information</h3>
                  <div className="details-grid">
                    <div className="detail-item">
                      <strong>Booking ID:</strong>
                      <span>#{selectedBooking.booking_id}</span>
                    </div>
                    <div className="detail-item">
                      <strong>Status:</strong>
                      {getStatusBadge(selectedBooking.booking_status)}
                    </div>
                    <div className="detail-item">
                      <strong>Payment Status:</strong>
                      {getPaymentStatusBadge(selectedBooking.payment_status)}
                    </div>
                    <div className="detail-item">
                      <strong>Total Amount:</strong>
                      <span className="amount">{formatCurrency(selectedBooking.total_amount)}</span>
                    </div>
                    <div className="detail-item">
                      <strong>Created:</strong>
                      <span>{formatDateTime(selectedBooking.created_at)}</span>
                    </div>
                  </div>
                </div>

                {/* Vehicle Specifications */}
                <div className="details-section">
                  <h3>Vehicle Specifications</h3>
                  <div className="specifications-grid">
                    <div className="spec-item">
                      {getSpecificationIcon('manufacturer')}
                      <div className="spec-content">
                        <span className="spec-label">Manufacturer</span>
                        <span className="spec-value">
                          {getVehicleSpecifications(selectedBooking).manufacturer}
                        </span>
                      </div>
                    </div>
                    <div className="spec-item">
                      {getSpecificationIcon('model')}
                      <div className="spec-content">
                        <span className="spec-label">Model</span>
                        <span className="spec-value">
                          {getVehicleSpecifications(selectedBooking).model}
                        </span>
                      </div>
                    </div>
                    {getVehicleSpecifications(selectedBooking).year && (
                      <div className="spec-item">
                        {getSpecificationIcon('year')}
                        <div className="spec-content">
                          <span className="spec-label">Year</span>
                          <span className="spec-value">
                            {getVehicleSpecifications(selectedBooking).year}
                          </span>
                        </div>
                      </div>
                    )}
                    <div className="spec-item">
                      {getSpecificationIcon('fuel_type')}
                      <div className="spec-content">
                        <span className="spec-label">Fuel Type</span>
                        <span className="spec-value">
                          {getVehicleSpecifications(selectedBooking).fuel_type}
                        </span>
                      </div>
                    </div>
                    {getVehicleSpecifications(selectedBooking).engine_capacity && (
                      <div className="spec-item">
                        {getSpecificationIcon('engine_capacity')}
                        <div className="spec-content">
                          <span className="spec-label">Engine Capacity</span>
                          <span className="spec-value">
                            {getVehicleSpecifications(selectedBooking).engine_capacity}L
                          </span>
                        </div>
                      </div>
                    )}
                    <div className="spec-item">
                      {getSpecificationIcon('transmission')}
                      <div className="spec-content">
                        <span className="spec-label">Transmission</span>
                        <span className="spec-value">
                          {getVehicleSpecifications(selectedBooking).transmission}
                        </span>
                      </div>
                    </div>
                    <div className="spec-item">
                      {getSpecificationIcon('seating_capacity')}
                      <div className="spec-content">
                        <span className="spec-label">Seating Capacity</span>
                        <span className="spec-value">
                          {getVehicleSpecifications(selectedBooking).seating_capacity}
                        </span>
                      </div>
                    </div>
                    {getVehicleSpecifications(selectedBooking).color !== 'Not specified' && (
                      <div className="spec-item">
                        {getSpecificationIcon('color')}
                        <div className="spec-content">
                          <span className="spec-label">Color</span>
                          <span className="spec-value">
                            {getVehicleSpecifications(selectedBooking).color}
                          </span>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Rental Period */}
                <div className="details-section">
                  <h3>Rental Period</h3>
                  <div className="details-grid">
                    <div className="detail-item">
                      <strong>Pickup Date:</strong>
                      <span>{formatDateTime(selectedBooking.booking_date)}</span>
                    </div>
                    <div className="detail-item">
                      <strong>Return Date:</strong>
                      <span>{formatDateTime(selectedBooking.return_date)}</span>
                    </div>
                    <div className="detail-item">
                      <strong>Duration:</strong>
                      <span>{getRentalDays(selectedBooking)} days</span>
                    </div>
                    <div className="detail-item">
                      <strong>Pickup Location:</strong>
                      <span>{selectedBooking.location?.name || 'Nairobi Central'}</span>
                    </div>
                  </div>
                </div>

                {/* Features */}
                {getVehicleFeatures(selectedBooking).length > 0 && (
                  <div className="details-section">
                    <h3>Vehicle Features</h3>
                    <div className="features-list">
                      {getVehicleFeatures(selectedBooking).map((feature, index) => (
                        <span key={index} className="feature-badge">
                          <Zap size={14} />
                          {feature}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="modal-actions">
              <button 
                className="btn btn-secondary" 
                onClick={() => setIsDetailsModalOpen(false)}
              >
                Close
              </button>
              {canCancelBooking(selectedBooking) && (
                <button
                  className="btn btn-danger"
                  onClick={() => {
                    setIsDetailsModalOpen(false);
                    setIsCancelModalOpen(true);
                  }}
                >
                  <XCircle size={16} />
                  Cancel Booking
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Cancel Booking Modal */}
      {isCancelModalOpen && selectedBooking && (
        <div className="modal-overlay active">
          <div className="modal">
            <div className="modal-header">
              <h2>Cancel Booking</h2>
              <button 
                className="modal-close"
                onClick={() => setIsCancelModalOpen(false)}
              >
                <X size={20} />
              </button>
            </div>
            
            <div className="modal-content">
              <div className="warning-section">
                <AlertCircle size={48} className="warning-icon" />
                <h3>Are you sure you want to cancel this booking?</h3>
              </div>
              
              <div className="booking-preview">
                <h4>Booking Details</h4>
                <div className="preview-details">
                  <div className="preview-item">
                    <span className="preview-label">Vehicle:</span>
                    <span className="preview-value">
                      {getVehicleSpecifications(selectedBooking).manufacturer} {' '}
                      {getVehicleSpecifications(selectedBooking).model}
                    </span>
                  </div>
                  <div className="preview-item">
                    <span className="preview-label">Dates:</span>
                    <span className="preview-value">
                      {formatDate(selectedBooking.booking_date)} - {formatDate(selectedBooking.return_date)}
                    </span>
                  </div>
                  <div className="preview-item">
                    <span className="preview-label">Total Amount:</span>
                    <span className="preview-value">{formatCurrency(selectedBooking.total_amount)}</span>
                  </div>
                </div>
              </div>

              <div className="cancellation-policy">
                <h4>Cancellation Policy</h4>
                <ul>
                  <li>Free cancellation up to 24 hours before pickup</li>
                  <li>50% refund if cancelled less than 24 hours before</li>
                  <li>No refund for no-shows</li>
                </ul>
              </div>
            </div>

            <div className="modal-actions">
              <button 
                className="btn btn-secondary" 
                onClick={() => setIsCancelModalOpen(false)}
              >
                Keep Booking
              </button>
              <button 
                className="btn btn-danger" 
                onClick={handleCancelBooking}
                disabled={isCancelling}
              >
                {isCancelling ? 'Cancelling...' : 'Cancel Booking'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default BookingsTab;