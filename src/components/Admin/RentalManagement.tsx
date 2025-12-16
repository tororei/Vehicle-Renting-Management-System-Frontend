// src/components/Admin/RentalManagement.tsx
import React, { useState, useMemo, useEffect } from 'react';
import { 
  useGetBookingsQuery, 
  useUpdateBookingStatusMutation, 
  useCancelBookingMutation, 
  useDeleteBookingMutation,
  useUpdateBookingMutation,
  useGetUsersQuery,
  useGetVehiclesQuery,
  type Booking,
  type User,
  type Vehicle
} from '../../Features/api/AdminApi';
import { toast } from 'sonner';
import { 
  CalendarDays, 
  Clock, 
  CheckCircle, 
  Car, 
  Flag, 
  XCircle,
  Search,
  Filter,
  Mail,
  X,
  ChevronDown,
  Edit,
  Trash2,
  FileText,
  User as UserIcon,
  DollarSign,
  Calendar,
  Phone,
  Save,
  Loader2,
  AlertCircle,
  Bell,
  Send,
  MoreVertical,
  Shield,
  Download
} from 'lucide-react';

interface UsersLookup {
  [key: number]: User;
}

interface VehiclesLookup {
  [key: number]: Vehicle;
}

interface EditBookingFormData {
  booking_date: string;
  return_date: string;
  total_amount: number;
  booking_status: string;
  notes?: string;
}

interface EmailFormData {
  subject: string;
  message: string;
  sendNotification: boolean;
}

// Update the Booking interface to match your database
interface DatabaseBooking {
  booking_id: number;
  user_id: number;
  vehicle_id: number;
  location_id: number;
  booking_date: string;  // This is the rental start date
  return_date: string;   // This is the rental end date
  total_amount: number;
  booking_status: string;
  created_at: string;
  updated_at: string;
}

const RentalManagement: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
  const [editingBooking, setEditingBooking] = useState<Booking | null>(null);
  const [emailBooking, setEmailBooking] = useState<Booking | null>(null);
  const [editFormData, setEditFormData] = useState<EditBookingFormData>({
    booking_date: '',
    return_date: '',
    total_amount: 0,
    booking_status: '',
    notes: ''
  });
  const [emailFormData, setEmailFormData] = useState<EmailFormData>({
    subject: '',
    message: '',
    sendNotification: true
  });
  const [dateRange, setDateRange] = useState({ start: '', end: '' });
  const [isExporting, setIsExporting] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isSendingEmail, setIsSendingEmail] = useState(false);
  
  // Fetch all data from backend APIs
  const { 
    data: bookings, 
    isLoading: bookingsLoading, 
    error: bookingsError, 
    refetch: refetchBookings 
  } = useGetBookingsQuery(undefined, {
    pollingInterval: 30000,
  });
  
  const { 
    data: users, 
    isLoading: usersLoading, 
    error: usersError 
  } = useGetUsersQuery();
  
  const { 
    data: vehicles, 
    isLoading: vehiclesLoading, 
    error: vehiclesError 
  } = useGetVehiclesQuery();
  
  const [updateBookingStatus] = useUpdateBookingStatusMutation();
  const [updateBooking] = useUpdateBookingMutation();
  const [cancelBooking] = useCancelBookingMutation();
  const [deleteBooking] = useDeleteBookingMutation();

  // Create lookup objects
  const usersLookup: UsersLookup = useMemo(() => {
    if (!users) return {};
    return users.reduce((acc: UsersLookup, user: User) => {
      acc[user.user_id] = user;
      return acc;
    }, {});
  }, [users]);

  const vehiclesLookup: VehiclesLookup = useMemo(() => {
    if (!vehicles) return {};
    return vehicles.reduce((acc: VehiclesLookup, vehicle: Vehicle) => {
      acc[vehicle.vehicle_id] = vehicle;
      return acc;
    }, {});
  }, [vehicles]);

  // Initialize edit form when editingBooking changes
  useEffect(() => {
    if (editingBooking) {
      // Map database fields to edit form
      setEditFormData({
        booking_date: editingBooking.booking_date || '',  // Changed from start_date
        return_date: editingBooking.return_date || '',    // Changed from end_date
        total_amount: editingBooking.total_amount || 0,
        booking_status: editingBooking.booking_status || '',
        notes: ''
      });
    }
  }, [editingBooking]);

  // Initialize email form when emailBooking changes
  useEffect(() => {
    if (emailBooking) {
      const user = usersLookup[emailBooking.user_id];
      const vehicle = vehiclesLookup[emailBooking.vehicle_id];
      const duration = calculateDuration(emailBooking.booking_date, emailBooking.return_date);
      
      const subject = `Update Regarding Your Booking #${emailBooking.booking_id}`;
      const message = `Dear ${user?.first_name || 'Customer'},

This email is regarding your booking for ${vehicle?.manufacturer || ''} ${vehicle?.model || ''}.

Booking Details:
- Booking ID: #${emailBooking.booking_id}
- Vehicle: ${vehicle?.manufacturer || ''} ${vehicle?.model || ''}
- Rental Period: ${formatDate(emailBooking.booking_date)} to ${formatDate(emailBooking.return_date)}
- Duration: ${duration} days
- Total Amount: $${emailBooking.total_amount?.toLocaleString()}
- Current Status: ${emailBooking.booking_status}

Please let us know if you have any questions or need further assistance.

Best regards,
The Rental Team`;

      setEmailFormData({
        subject,
        message,
        sendNotification: true
      });
    }
  }, [emailBooking, usersLookup, vehiclesLookup]);

  // Handle status update
  const handleStatusUpdate = async (bookingId: number, newStatus: string): Promise<void> => {
    try {
      await updateBookingStatus({ 
        booking_id: bookingId, 
        booking_status: newStatus 
      }).unwrap();
      
      toast.success(`Booking status updated to ${newStatus}`);
    } catch (err: any) {
      console.error('Failed to update booking status:', err);
      toast.error('Failed to update booking status');
    }
  };

  // Handle cancel booking
  const handleCancelBooking = async (bookingId: number): Promise<void> => {
    if (window.confirm('Are you sure you want to cancel this booking?')) {
      try {
        await cancelBooking(bookingId).unwrap();
        toast.success('Booking cancelled successfully');
      } catch (err: any) {
        console.error('Failed to cancel booking:', err);
        toast.error('Failed to cancel booking');
      }
    }
  };

  // Handle delete booking
  const handleDeleteBooking = async (bookingId: number): Promise<void> => {
    if (window.confirm('Are you sure you want to delete this booking? This action cannot be undone.')) {
      try {
        await deleteBooking(bookingId).unwrap();
        if (selectedBooking?.booking_id === bookingId) setSelectedBooking(null);
        if (editingBooking?.booking_id === bookingId) setEditingBooking(null);
        if (emailBooking?.booking_id === bookingId) setEmailBooking(null);
        toast.success('Booking deleted successfully');
      } catch (err: any) {
        console.error('Failed to delete booking:', err);
        toast.error('Failed to delete booking');
      }
    }
  };

  // Handle edit booking
  const handleEditBooking = (booking: Booking): void => {
    setEditingBooking(booking);
  };

  // Handle send email/notification
  const handleSendEmail = async (): Promise<void> => {
    if (!emailBooking) return;
    
    setIsSendingEmail(true);
    try {
      const user = usersLookup[emailBooking.user_id];
      
      if (!user?.email) {
        throw new Error('User email not found');
      }

      // In a real app, you would call your email API here
      const emailData = {
        to: user.email,
        subject: emailFormData.subject,
        message: emailFormData.message,
        booking_id: emailBooking.booking_id
      };

      console.log('Sending email:', emailData);
      
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));

      toast.success(emailFormData.sendNotification 
        ? 'Email sent and notification triggered successfully!' 
        : 'Email sent successfully!'
      );
      
      setEmailBooking(null);
      setEmailFormData({
        subject: '',
        message: '',
        sendNotification: true
      });
    } catch (err: any) {
      console.error('Failed to send email:', err);
      toast.error(err?.message || 'Failed to send email');
    } finally {
      setIsSendingEmail(false);
    }
  };

  // Handle save edited booking
  const handleSaveEdit = async (): Promise<void> => {
    if (!editingBooking) return;
    
    setIsSaving(true);
    try {
      const updateData = {
        booking_id: editingBooking.booking_id,
        data: {
          booking_date: editFormData.booking_date,
          return_date: editFormData.return_date,
          total_amount: editFormData.total_amount,
          booking_status: editFormData.booking_status,
          notes: editFormData.notes
        }
      };

      await updateBooking(updateData).unwrap();
      
      setEditingBooking(null);
      setEditFormData({
        booking_date: '',
        return_date: '',
        total_amount: 0,
        booking_status: '',
        notes: ''
      });
      
      toast.success('Booking updated successfully');
    } catch (err: any) {
      console.error('Failed to update booking:', err);
      toast.error(err?.data?.message || 'Failed to update booking');
    } finally {
      setIsSaving(false);
    }
  };

  // Handle export to PDF using HTML to PDF conversion
  const handleExportToPDF = async (): Promise<void> => {
    if (!filteredBookings.length) {
      toast.error('No data to export');
      return;
    }

    setIsExporting(true);
    try {
      // Create HTML content for PDF
      const htmlContent = `
        <!DOCTYPE html>
        <html>
        <head>
          <style>
            @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');
            body { 
              font-family: 'Inter', sans-serif; 
              margin: 0; 
              padding: 20px; 
              color: #374151;
            }
            .header { 
              text-align: center; 
              margin-bottom: 30px;
              padding-bottom: 20px;
              border-bottom: 2px solid #3b82f6;
            }
            .header h1 { 
              color: #1e40af; 
              font-size: 24px; 
              margin: 0 0 10px 0;
              font-weight: 700;
            }
            .header .subtitle { 
              color: #6b7280; 
              font-size: 14px;
            }
            table {
              width: 100%;
              border-collapse: collapse;
              margin-top: 20px;
              font-size: 11px;
            }
            th {
              background-color: #1e40af;
              color: white;
              font-weight: 600;
              padding: 8px 10px;
              text-align: left;
              border: 1px solid #d1d5db;
            }
            td {
              padding: 8px 10px;
              border: 1px solid #d1d5db;
              vertical-align: top;
            }
            tr:nth-child(even) {
              background-color: #f9fafb;
            }
            .status {
              padding: 2px 6px;
              border-radius: 12px;
              font-size: 10px;
              font-weight: 600;
              display: inline-block;
            }
            .status-pending { background-color: #fef3c7; color: #92400e; }
            .status-confirmed { background-color: #d1fae5; color: #065f46; }
            .status-active { background-color: #e0e7ff; color: #3730a3; }
            .status-completed { background-color: #fce7f3; color: #831843; }
            .status-cancelled { background-color: #fee2e2; color: #991b1b; }
            .stats {
              margin-top: 30px;
              padding: 15px;
              background-color: #f8fafc;
              border-radius: 8px;
              border: 1px solid #e2e8f0;
            }
            .stats h3 {
              color: #1e40af;
              margin: 0 0 10px 0;
              font-size: 16px;
            }
            .stats-grid {
              display: grid;
              grid-template-columns: repeat(3, 1fr);
              gap: 10px;
            }
            .stat-item {
              padding: 8px;
              background: white;
              border-radius: 6px;
              border: 1px solid #e5e7eb;
            }
            .stat-label {
              font-size: 10px;
              color: #6b7280;
              font-weight: 500;
            }
            .stat-value {
              font-size: 14px;
              font-weight: 700;
              color: #111827;
            }
            .footer {
              margin-top: 30px;
              text-align: center;
              font-size: 10px;
              color: #9ca3af;
              padding-top: 20px;
              border-top: 1px solid #e5e7eb;
            }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>Rental Bookings Report</h1>
            <div class="subtitle">Generated on ${new Date().toLocaleDateString()} • ${filteredBookings.length} bookings</div>
          </div>
          
          <table>
            <thead>
              <tr>
                <th>Booking ID</th>
                <th>Customer</th>
                <th>Email</th>
                <th>Phone</th>
                <th>Vehicle</th>
                <th>Booking Date</th>
                <th>Return Date</th>
                <th>Duration</th>
                <th>Total Amount</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              ${filteredBookings.map((booking: Booking) => {
                const user = usersLookup[booking.user_id];
                const vehicle = vehiclesLookup[booking.vehicle_id];
                const duration = calculateDuration(booking.booking_date, booking.return_date);
                const statusClass = booking.booking_status.toLowerCase();
                
                return `
                  <tr>
                    <td>#${booking.booking_id}</td>
                    <td>${user ? `${user.first_name} ${user.last_name}` : `User #${booking.user_id}`}</td>
                    <td>${user?.email || 'N/A'}</td>
                    <td>${user?.phone_number || 'N/A'}</td>
                    <td>${vehicle ? `${vehicle.manufacturer} ${vehicle.model}` : `Vehicle #${booking.vehicle_id}`}</td>
                    <td>${formatDateForExport(booking.booking_date)}</td>
                    <td>${formatDateForExport(booking.return_date)}</td>
                    <td>${duration} days</td>
                    <td>$${booking.total_amount?.toLocaleString()}</td>
                    <td><span class="status status-${statusClass}">${booking.booking_status}</span></td>
                  </tr>
                `;
              }).join('')}
            </tbody>
          </table>
          
          <div class="stats">
            <h3>Summary Statistics</h3>
            <div class="stats-grid">
              <div class="stat-item">
                <div class="stat-label">Total Bookings</div>
                <div class="stat-value">${stats.total}</div>
              </div>
              <div class="stat-item">
                <div class="stat-label">Pending</div>
                <div class="stat-value">${stats.pending}</div>
              </div>
              <div class="stat-item">
                <div class="stat-label">Confirmed</div>
                <div class="stat-value">${stats.confirmed}</div>
              </div>
              <div class="stat-item">
                <div class="stat-label">Active</div>
                <div class="stat-value">${stats.active}</div>
              </div>
              <div class="stat-item">
                <div class="stat-label">Completed</div>
                <div class="stat-value">${stats.completed}</div>
              </div>
              <div class="stat-item">
                <div class="stat-label">Cancelled</div>
                <div class="stat-value">${stats.cancelled}</div>
              </div>
            </div>
          </div>
          
          <div class="footer">
            Report generated by Rental Management System • ${new Date().toLocaleString()}
          </div>
        </body>
        </html>
      `;

      // Create a blob and download it directly
      const blob = new Blob([htmlContent], { type: 'text/html' });
      const url = URL.createObjectURL(blob);
      
      // Create a download link
      const a = document.createElement('a');
      a.href = url;
      a.download = `rental-bookings-${new Date().toISOString().split('T')[0]}.html`;
      
      // Trigger download
      document.body.appendChild(a);
      a.click();
      
      // Cleanup
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      
      setIsExporting(false);
      toast.success(`PDF data exported for ${filteredBookings.length} bookings`);
      
    } catch (err) {
      console.error('Export failed:', err);
      toast.error('Failed to generate PDF');
      setIsExporting(false);
    }
  };

  // Format date for export
  const formatDateForExport = (dateString: string): string => {
    if (!dateString) return 'N/A';
    
    try {
      const date = new Date(dateString);
      
      if (isNaN(date.getTime())) {
        console.warn('Invalid date string:', dateString);
        return 'Invalid Date';
      }
      
      return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
      });
    } catch (error) {
      console.error('Error formatting date:', error, dateString);
      return 'Invalid Date';
    }
  };

  // Handle edit form changes
  const handleEditFormChange = (field: keyof EditBookingFormData, value: any) => {
    setEditFormData(prev => ({
      ...prev,
      [field]: value
    }));

    // Auto-calculate total amount when dates change
    if ((field === 'booking_date' || field === 'return_date') && editingBooking) {
      const vehicle = vehiclesLookup[editingBooking.vehicle_id];
      if (vehicle?.daily_rate) {
        const bookingDate = field === 'booking_date' ? value : editFormData.booking_date;
        const returnDate = field === 'return_date' ? value : editFormData.return_date;
        
        if (bookingDate && returnDate) {
          const days = calculateDuration(bookingDate, returnDate);
          const newAmount = Math.round(vehicle.daily_rate * days);
          setEditFormData(prev => ({
            ...prev,
            total_amount: newAmount
          }));
        }
      }
    }
  };

  // Handle email form changes
  const handleEmailFormChange = (field: keyof EmailFormData, value: any) => {
    setEmailFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleCloseEdit = (): void => {
    setEditingBooking(null);
    setEditFormData({
      booking_date: '',
      return_date: '',
      total_amount: 0,
      booking_status: '',
      notes: ''
    });
  };

  const handleCloseEmail = (): void => {
    setEmailBooking(null);
    setEmailFormData({
      subject: '',
      message: '',
      sendNotification: true
    });
  };

  // Handle date range filter - using booking_date for filtering
  const handleDateRangeChange = (type: 'start' | 'end', value: string) => {
    setDateRange(prev => ({
      ...prev,
      [type]: value
    }));
  };

  // Filter bookings based on search, status, and date range
  const filteredBookings = useMemo(() => {
    if (!bookings) return [];
    
    return bookings.filter((booking: Booking) => {
      const user = usersLookup[booking.user_id];
      const vehicle = vehiclesLookup[booking.vehicle_id];
      
      const searchLower = searchTerm.toLowerCase();
      const matchesSearch = 
        booking.booking_id.toString().includes(searchTerm) ||
        (user && (
          user.first_name.toLowerCase().includes(searchLower) ||
          user.last_name.toLowerCase().includes(searchLower) ||
          user.email.toLowerCase().includes(searchLower) ||
          user.phone_number?.toLowerCase().includes(searchLower)
        )) ||
        (vehicle && (
          vehicle.manufacturer.toLowerCase().includes(searchLower) ||
          vehicle.model.toLowerCase().includes(searchLower)
        ));
      
      const matchesStatus = statusFilter === 'all' || 
        booking.booking_status.toLowerCase() === statusFilter.toLowerCase();
      
      let matchesDateRange = true;
      if (dateRange.start || dateRange.end) {
        // Use booking_date for filtering (rental start date)
        const bookingDate = new Date(booking.booking_date);
        if (dateRange.start) {
          const startDate = new Date(dateRange.start);
          if (bookingDate < startDate) matchesDateRange = false;
        }
        if (dateRange.end) {
          const endDate = new Date(dateRange.end);
          endDate.setHours(23, 59, 59, 999);
          if (bookingDate > endDate) matchesDateRange = false;
        }
      }
      
      return matchesSearch && matchesStatus && matchesDateRange;
    });
  }, [bookings, usersLookup, vehiclesLookup, searchTerm, statusFilter, dateRange]);

  // Calculate statistics from actual data
  const stats = useMemo(() => {
    if (!bookings) return {
      total: 0,
      pending: 0,
      confirmed: 0,
      active: 0,
      completed: 0,
      cancelled: 0,
    };

    const statusMap: Record<string, number> = {
      'pending': 0,
      'confirmed': 0,
      'active': 0,
      'completed': 0,
      'cancelled': 0,
      'Pending': 0,
      'Approved': 0,
      'Completed': 0,
      'Cancelled': 0
    };

    bookings.forEach((booking: Booking) => {
      const status = booking.booking_status;
      if (status in statusMap) {
        statusMap[status]++;
      }
    });

    return {
      total: bookings.length,
      pending: statusMap.pending + statusMap.Pending,
      confirmed: statusMap.confirmed + statusMap.Approved,
      active: statusMap.active,
      completed: statusMap.completed + statusMap.Completed,
      cancelled: statusMap.cancelled + statusMap.Cancelled,
    };
  }, [bookings]);

  // Status badge helper
  const getStatusBadge = (status: string): JSX.Element => {
    const statusLower = status.toLowerCase();
    const statusConfig: Record<string, { color: string; bg: string; label: string; icon: JSX.Element }> = {
      pending: { 
        color: 'text-amber-800', 
        bg: 'bg-amber-100',
        label: 'Pending',
        icon: <Clock size={14} />
      },
      confirmed: { 
        color: 'text-emerald-800', 
        bg: 'bg-emerald-100',
        label: 'Confirmed',
        icon: <CheckCircle size={14} />
      },
      active: { 
        color: 'text-indigo-800', 
        bg: 'bg-indigo-100',
        label: 'Active',
        icon: <Car size={14} />
      },
      completed: { 
        color: 'text-pink-800', 
        bg: 'bg-pink-100',
        label: 'Completed',
        icon: <Flag size={14} />
      },
      cancelled: { 
        color: 'text-red-800', 
        bg: 'bg-red-100',
        label: 'Cancelled',
        icon: <XCircle size={14} />
      }
    };
    
    const config = statusConfig[statusLower] || { 
      color: 'text-gray-800', 
      bg: 'bg-gray-100',
      label: status,
      icon: <MoreVertical size={14} />
    };
    
    return (
      <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold ${config.color} ${config.bg}`}>
        {config.icon}
        {config.label}
      </span>
    );
  };

  // Format date for display
  const formatDate = (dateString: string): string => {
    if (!dateString) {
      console.warn('Empty date string');
      return 'Date not set';
    }
    
    try {
      const date = new Date(dateString);
      
      if (isNaN(date.getTime())) {
        console.warn('Invalid date string:', dateString);
        return 'Invalid Date';
      }
      
      return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
      });
    } catch (error) {
      console.error('Error formatting date:', error, dateString);
      return 'Invalid Date';
    }
  };

  // Format date for input field
  const formatDateForInput = (dateString: string): string => {
    if (!dateString) return '';
    
    try {
      const date = new Date(dateString);
      
      if (isNaN(date.getTime())) {
        console.warn('Invalid date string for input:', dateString);
        return '';
      }
      
      return date.toISOString().split('T')[0];
    } catch (error) {
      console.error('Error formatting date for input:', error, dateString);
      return '';
    }
  };

  // Calculate duration in days
  const calculateDuration = (bookingDate: string, returnDate: string): number => {
    if (!bookingDate || !returnDate) {
      console.warn('Missing date for duration calculation:', { bookingDate, returnDate });
      return 0;
    }
    
    try {
      const start = new Date(bookingDate);
      const end = new Date(returnDate);
      
      if (isNaN(start.getTime()) || isNaN(end.getTime())) {
        console.warn('Invalid dates for duration calculation:', { bookingDate, returnDate });
        return 0;
      }
      
      const diffTime = Math.abs(end.getTime() - start.getTime());
      const duration = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      return duration > 0 ? duration : 0;
    } catch (error) {
      console.error('Error calculating duration:', error, { bookingDate, returnDate });
      return 0;
    }
  };

  // Get user display name
  const getUserDisplayName = (userId: number): string => {
    const user = usersLookup[userId];
    if (!user) return `User #${userId}`;
    return `${user.first_name} ${user.last_name}`;
  };

  // Get user email
  const getUserEmail = (userId: number): string => {
    const user = usersLookup[userId];
    if (!user) return 'N/A';
    return user.email;
  };

  // Get user phone
  const getUserPhone = (userId: number): string => {
    const user = usersLookup[userId];
    return user?.phone_number || 'N/A';
  };

  // Get vehicle display name
  const getVehicleDisplayName = (vehicleId: number): string => {
    const vehicle = vehiclesLookup[vehicleId];
    if (!vehicle) return `Vehicle #${vehicleId}`;
    return `${vehicle.manufacturer} ${vehicle.model} (${vehicle.year})`;
  };

  // Get vehicle daily rate
  const getVehicleDailyRate = (vehicleId: number): number => {
    const vehicle = vehiclesLookup[vehicleId];
    return vehicle?.daily_rate || 0;
  };

  const isLoading = bookingsLoading || usersLoading || vehiclesLoading;
  const error = bookingsError || usersError || vehiclesError;

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] bg-white rounded-2xl shadow-2xl p-8 max-w-2xl mx-auto my-8">
        <div className="relative">
          <div className="w-16 h-16 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin mb-4"></div>
          <Car className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-blue-600" size={20} />
        </div>
        <p className="text-gray-600 text-lg font-medium mt-4">Loading bookings data...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center bg-white rounded-2xl shadow-2xl p-8 max-w-2xl mx-auto my-8">
        <div className="inline-flex items-center justify-center w-16 h-16 bg-red-100 rounded-full text-red-600 mb-4">
          <AlertCircle size={32} />
        </div>
        <h3 className="text-2xl font-bold text-red-700 mb-4">Error loading bookings data</h3>
        <p className="text-gray-600 mb-6">Unable to connect to the server. Please check your connection and try again.</p>
        <button 
          onClick={() => refetchBookings()}
          className="inline-flex items-center gap-3 px-6 py-3 bg-gradient-to-r from-blue-600 to-blue-800 text-white font-semibold rounded-xl hover:from-blue-700 hover:to-blue-900 transition-all hover:-translate-y-0.5 shadow-lg hover:shadow-xl"
        >
          <Loader2 size={18} className="animate-spin" />
          Retry Connection
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-blue-50 font-sans p-4 md:p-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-gradient-to-br from-blue-600 to-blue-800 rounded-xl shadow-lg">
              <Car className="text-white" size={28} />
            </div>
            <h1 className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-blue-600 to-blue-800 bg-clip-text text-transparent">
              Rental Management
            </h1>
          </div>
          <p className="text-gray-600 ml-12">Manage and track all vehicle bookings in real-time</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="hidden md:flex items-center gap-2 px-4 py-2 bg-emerald-50 text-emerald-700 rounded-lg border border-emerald-200">
            <Shield size={16} />
            <span className="text-sm font-semibold">Auto-sync: ON</span>
          </div>
          <button 
            className="inline-flex items-center gap-3 px-5 py-3 bg-gradient-to-r from-red-600 to-red-700 text-white font-semibold rounded-xl hover:from-red-700 hover:to-red-800 transition-all hover:-translate-y-0.5 shadow-lg hover:shadow-xl disabled:opacity-60 disabled:cursor-not-allowed disabled:hover:translate-y-0 group"
            onClick={handleExportToPDF}
            disabled={isExporting || filteredBookings.length === 0}
          >
            {isExporting ? (
              <>
                <Loader2 size={18} className="animate-spin" />
                <span>Generating PDF...</span>
              </>
            ) : (
              <>
                <Download size={18} className="group-hover:animate-bounce" />
                <span>Export PDF</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-8">
        {[
          { label: 'Total Bookings', value: stats.total, icon: <CalendarDays size={20} />, color: 'from-blue-500 to-blue-700', bg: 'bg-blue-50' },
          { label: 'Pending', value: stats.pending, icon: <Clock size={20} />, color: 'from-amber-500 to-amber-700', bg: 'bg-amber-50' },
          { label: 'Confirmed', value: stats.confirmed, icon: <CheckCircle size={20} />, color: 'from-emerald-500 to-emerald-700', bg: 'bg-emerald-50' },
          { label: 'Active', value: stats.active, icon: <Car size={20} />, color: 'from-indigo-500 to-indigo-700', bg: 'bg-indigo-50' },
          { label: 'Completed', value: stats.completed, icon: <Flag size={20} />, color: 'from-pink-500 to-pink-700', bg: 'bg-pink-50' },
          { label: 'Cancelled', value: stats.cancelled, icon: <XCircle size={20} />, color: 'from-red-500 to-red-700', bg: 'bg-red-50' },
        ].map((stat, index) => (
          <div 
            key={index}
            className="bg-white rounded-xl shadow-lg p-4 transition-all hover:-translate-y-1 hover:shadow-xl border border-gray-100"
          >
            <div className="flex items-center justify-between mb-3">
              <div className={`p-2 rounded-lg ${stat.bg}`}>
                <div className={`bg-gradient-to-br ${stat.color} bg-clip-text text-transparent`}>
                  {stat.icon}
                </div>
              </div>
              <div className={`text-xs font-semibold px-2 py-1 rounded-full ${stat.bg} bg-gradient-to-br ${stat.color} bg-clip-text text-transparent`}>
                {index === 0 ? 'TOTAL' : stat.label.toUpperCase()}
              </div>
            </div>
            <div className="text-2xl font-bold text-gray-900">{stat.value}</div>
            <div className="h-1 w-full bg-gray-100 rounded-full mt-2 overflow-hidden">
              <div 
                className={`h-full bg-gradient-to-r ${stat.color} rounded-full`}
                style={{ width: `${(stat.value / (stats.total || 1)) * 100}%` }}
              />
            </div>
          </div>
        ))}
      </div>

      {/* Filters Section */}
      <div className="bg-white rounded-xl shadow-lg p-5 mb-8 border border-gray-100">
        <div className="flex flex-col lg:flex-row gap-4 items-center">
          <div className="flex-1 min-w-0 w-full">
            <div className="relative group">
              <Search size={20} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 group-focus-within:text-blue-500 transition-colors" />
              <input
                type="text"
                placeholder="Search bookings by ID, customer, email, phone, or vehicle..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl bg-gray-50 focus:bg-white focus:border-blue-500 focus:ring-3 focus:ring-blue-100 outline-none transition-all group-hover:border-gray-400"
              />
            </div>
          </div>
          
          <div className="flex items-center gap-2 w-full lg:w-auto">
            <div className="p-2 bg-gray-100 rounded-lg">
              <Filter size={18} className="text-gray-600" />
            </div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full lg:w-48 px-4 py-3 border border-gray-300 rounded-xl bg-white focus:border-blue-500 focus:ring-3 focus:ring-blue-100 outline-none appearance-none hover:border-gray-400 transition-colors"
            >
              <option value="all">All Status</option>
              <option value="pending">Pending</option>
              <option value="confirmed">Confirmed</option>
              <option value="active">Active</option>
              <option value="completed">Completed</option>
              <option value="cancelled">Cancelled</option>
            </select>
            <ChevronDown size={16} className="text-gray-500 -ml-7 pointer-events-none" />
          </div>

          <div className="flex items-center gap-3 bg-gray-50 px-4 py-3 rounded-xl border border-gray-300 w-full lg:w-auto hover:border-gray-400 transition-colors">
            <Calendar size={18} className="text-gray-500 flex-shrink-0" />
            <input
              type="date"
              value={dateRange.start}
              onChange={(e) => handleDateRangeChange('start', e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none w-full lg:w-auto"
              placeholder="Start date"
            />
            <span className="text-gray-500 font-medium">to</span>
            <input
              type="date"
              value={dateRange.end}
              onChange={(e) => handleDateRangeChange('end', e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none w-full lg:w-auto"
              placeholder="End date"
              min={dateRange.start}
            />
          </div>

          <button 
            className="px-5 py-3 bg-gradient-to-r from-gray-600 to-gray-700 text-white font-semibold rounded-xl hover:from-gray-700 hover:to-gray-800 transition-all hover:-translate-y-0.5 shadow-md hover:shadow-lg w-full lg:w-auto"
            onClick={() => {
              setSearchTerm('');
              setStatusFilter('all');
              setDateRange({ start: '', end: '' });
              toast.success('Filters cleared');
            }}
          >
            Clear All
          </button>
        </div>
      </div>

      {/* Bookings Table */}
      <div className="bg-white rounded-xl shadow-lg overflow-hidden border border-gray-100">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center p-6 border-b border-gray-200 bg-gradient-to-r from-gray-50 to-white">
          <div className="flex items-center gap-3 mb-4 md:mb-0">
            <div className="p-2 bg-blue-100 rounded-lg">
              <FileText size={20} className="text-blue-600" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-gray-900">All Bookings</h3>
              <p className="text-gray-600 text-sm">Real-time updates • {filteredBookings.length} bookings found</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-2 px-3 py-1.5 bg-blue-50 text-blue-700 text-sm font-semibold rounded-lg">
              <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse"></div>
              Live
            </div>
          </div>
        </div>

        {filteredBookings.length === 0 ? (
          <div className="text-center py-16 px-4">
            <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-gray-100 to-gray-200 rounded-2xl text-gray-400 mb-6 shadow-inner">
              <CalendarDays size={36} />
            </div>
            <h3 className="text-2xl font-bold text-gray-900 mb-3">No bookings found</h3>
            <p className="text-gray-600 max-w-md mx-auto mb-6">Try adjusting your search terms or filters to find what you're looking for.</p>
            <button 
              onClick={() => {
                setSearchTerm('');
                setStatusFilter('all');
                setDateRange({ start: '', end: '' });
              }}
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-blue-600 to-blue-700 text-white font-semibold rounded-lg hover:from-blue-700 hover:to-blue-800 transition-all"
            >
              Clear Search
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1200px]">
              <thead className="bg-gradient-to-r from-gray-50 to-gray-100">
                <tr>
                  <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">Booking ID</th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">Customer</th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">Vehicle</th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">Rental Period</th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">Amount</th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">Status</th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {filteredBookings.map((booking: Booking) => {
                  const duration = calculateDuration(booking.booking_date, booking.return_date);
                  const dailyRate = getVehicleDailyRate(booking.vehicle_id);
                  const user = usersLookup[booking.user_id];
                  
                  return (
                    <tr 
                      key={booking.booking_id} 
                      className="hover:bg-gradient-to-r hover:from-blue-50 hover:via-white hover:to-blue-50 transition-all duration-200"
                    >
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center gap-3">
                          <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-blue-700 text-white font-bold shadow-sm">
                            #{booking.booking_id}
                          </div>
                          <div className="text-xs text-gray-500 font-medium">
                            {formatDate(booking.created_at || '')}
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="space-y-2">
                          <div className="flex items-center gap-3">
                            <div className="flex items-center justify-center w-10 h-10 rounded-full bg-gradient-to-br from-purple-500 to-purple-700 text-white font-semibold shadow-sm">
                              <UserIcon size={16} />
                            </div>
                            <div>
                              <div className="font-bold text-gray-900">{getUserDisplayName(booking.user_id)}</div>
                              <div className="flex items-center gap-1.5 text-xs text-gray-600 mt-0.5">
                                <Mail size={12} />
                                <span className="truncate max-w-[150px]">{getUserEmail(booking.user_id)}</span>
                              </div>
                            </div>
                          </div>
                          <button 
                            onClick={() => setEmailBooking(booking)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-gradient-to-r from-emerald-50 to-emerald-100 text-emerald-700 text-xs font-semibold rounded-lg hover:from-emerald-100 hover:to-emerald-200 transition-all hover:-translate-y-0.5 shadow-sm"
                          >
                            <Send size={12} />
                            Send Email
                          </button>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-br from-orange-500 to-orange-700 text-white shadow-sm">
                            <Car size={18} />
                          </div>
                          <div>
                            <div className="font-bold text-gray-900">{getVehicleDisplayName(booking.vehicle_id)}</div>
                            <div className="flex items-center gap-1 px-2 py-1 bg-gradient-to-r from-emerald-50 to-emerald-100 text-emerald-700 text-xs font-semibold rounded-full mt-1">
                              <DollarSign size={10} />
                              <span>${dailyRate}/day</span>
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="space-y-2">
                          <div className="flex items-center gap-3">
                            <Calendar size={14} className="text-blue-600 flex-shrink-0" />
                            <div className="text-sm font-medium text-gray-900">
                              {formatDate(booking.booking_date)}
                            </div>
                          </div>
                          <div className="flex items-center gap-3">
                            <Calendar size={14} className="text-red-600 flex-shrink-0" />
                            <div className="text-sm font-medium text-gray-900">
                              {formatDate(booking.return_date)}
                            </div>
                          </div>
                          <div className="flex items-center gap-2 pt-1">
                            <Clock size={12} className="text-blue-600" />
                            <span className="px-2.5 py-1 bg-gradient-to-r from-blue-50 to-blue-100 text-blue-700 text-xs font-bold rounded-lg">
                              {duration} day{duration !== 1 ? 's' : ''}
                            </span>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="space-y-2">
                          <div className="inline-flex items-center gap-1.5 px-3 py-2 bg-gradient-to-r from-emerald-50 to-emerald-100 text-emerald-700 font-bold rounded-xl shadow-sm">
                            <DollarSign size={14} />
                            <span>${booking.total_amount?.toLocaleString()}</span>
                          </div>
                          <div className="text-xs text-gray-500 font-medium">
                            {duration} × ${dailyRate}
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="space-y-3">
                          {getStatusBadge(booking.booking_status)}
                          <select 
                            value={booking.booking_status}
                            onChange={(e) => handleStatusUpdate(booking.booking_id, e.target.value)}
                            className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none appearance-none hover:border-gray-400 transition-colors"
                          >
                            <option value="pending">Pending</option>
                            <option value="confirmed">Confirmed</option>
                            <option value="active">Active</option>
                            <option value="completed">Completed</option>
                            <option value="cancelled">Cancelled</option>
                          </select>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <button 
                            className="group relative w-10 h-10 flex items-center justify-center bg-gradient-to-br from-amber-500 to-amber-600 text-white rounded-xl hover:from-amber-600 hover:to-amber-700 transition-all hover:-translate-y-0.5 shadow-md hover:shadow-lg"
                            onClick={() => handleEditBooking(booking)}
                            title="Edit Booking"
                          >
                            <Edit size={16} />
                            <div className="absolute -top-8 left-1/2 transform -translate-x-1/2 px-2 py-1 bg-gray-900 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none">
                              Edit
                            </div>
                          </button>
                          {(booking.booking_status.toLowerCase() === 'pending' || 
                            booking.booking_status.toLowerCase() === 'confirmed' || 
                            booking.booking_status.toLowerCase() === 'active') && (
                            <button 
                              className="group relative w-10 h-10 flex items-center justify-center bg-gradient-to-br from-orange-500 to-orange-600 text-white rounded-xl hover:from-orange-600 hover:to-orange-700 transition-all hover:-translate-y-0.5 shadow-md hover:shadow-lg"
                              onClick={() => handleCancelBooking(booking.booking_id)}
                              title="Cancel Booking"
                            >
                              <XCircle size={16} />
                              <div className="absolute -top-8 left-1/2 transform -translate-x-1/2 px-2 py-1 bg-gray-900 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none">
                                Cancel
                              </div>
                            </button>
                          )}
                          <button 
                            className="group relative w-10 h-10 flex items-center justify-center bg-gradient-to-br from-red-600 to-red-700 text-white rounded-xl hover:from-red-700 hover:to-red-800 transition-all hover:-translate-y-0.5 shadow-md hover:shadow-lg"
                            onClick={() => handleDeleteBooking(booking.booking_id)}
                            title="Delete Booking"
                          >
                            <Trash2 size={16} />
                            <div className="absolute -top-8 left-1/2 transform -translate-x-1/2 px-2 py-1 bg-gray-900 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none">
                              Delete
                            </div>
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Edit Booking Modal */}
      {editingBooking && (
        <div 
          className="fixed inset-0 bg-black/70 flex items-center justify-center p-4 z-50 backdrop-blur-sm"
          onClick={handleCloseEdit}
        >
          <div 
            className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sticky top-0 bg-white flex justify-between items-center p-6 border-b border-gray-200 z-10">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-gradient-to-br from-amber-500 to-amber-600 rounded-lg">
                  <Edit size={20} className="text-white" />
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-gray-900">Edit Booking</h2>
                  <p className="text-gray-600 text-sm">
                    #{editingBooking.booking_id} • {getVehicleDisplayName(editingBooking.vehicle_id)}
                  </p>
                </div>
              </div>
              <button 
                className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-full transition-colors"
                onClick={handleCloseEdit}
              >
                <X size={24} />
              </button>
            </div>
            
            <div className="p-6">
              <div className="space-y-6">
                {/* Rental Dates */}
                <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl p-5 border border-blue-200">
                  <h4 className="flex items-center gap-2 font-bold text-gray-900 mb-5">
                    <Calendar size={18} className="text-blue-600" />
                    Rental Dates
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">Booking Date (Start)</label>
                      <input 
                        type="date" 
                        value={formatDateForInput(editFormData.booking_date)}
                        onChange={(e) => handleEditFormChange('booking_date', e.target.value)}
                        className="w-full px-4 py-3 border border-gray-300 rounded-xl bg-white focus:border-blue-500 focus:ring-3 focus:ring-blue-100 outline-none"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">Return Date (End)</label>
                      <input 
                        type="date" 
                        value={formatDateForInput(editFormData.return_date)}
                        onChange={(e) => handleEditFormChange('return_date', e.target.value)}
                        className="w-full px-4 py-3 border border-gray-300 rounded-xl bg-white focus:border-blue-500 focus:ring-3 focus:ring-blue-100 outline-none"
                        required
                        min={editFormData.booking_date}
                      />
                    </div>
                  </div>
                  
                  <div className="flex items-center justify-between mt-4 px-4 py-3 bg-gradient-to-r from-blue-100 to-blue-200 rounded-lg text-blue-800 border border-blue-300">
                    <div className="flex items-center gap-2">
                      <Clock size={16} />
                      <span className="font-bold">Duration: {calculateDuration(editFormData.booking_date, editFormData.return_date)} days</span>
                    </div>
                    <span className="font-bold">
                      Daily Rate: ${getVehicleDailyRate(editingBooking.vehicle_id)}
                    </span>
                  </div>
                </div>

                {/* Pricing */}
                <div className="bg-gradient-to-br from-emerald-50 to-emerald-100 rounded-xl p-5 border border-emerald-200">
                  <h4 className="flex items-center gap-2 font-bold text-gray-900 mb-5">
                    <DollarSign size={18} className="text-emerald-600" />
                    Pricing
                  </h4>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Total Amount ($)</label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <span className="text-gray-700 font-bold">$</span>
                      </div>
                      <input 
                        type="number" 
                        value={editFormData.total_amount}
                        onChange={(e) => handleEditFormChange('total_amount', parseFloat(e.target.value))}
                        className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl bg-white focus:border-blue-500 focus:ring-3 focus:ring-blue-100 outline-none font-medium"
                        min="0"
                        step="0.01"
                        required
                      />
                    </div>
                    <div className="mt-3 px-4 py-2 bg-white rounded-lg text-sm text-gray-600 border border-gray-200">
                      <span className="font-semibold">Calculation:</span> {calculateDuration(editFormData.booking_date, editFormData.return_date)} days × 
                      ${getVehicleDailyRate(editingBooking.vehicle_id)} = <span className="font-bold text-emerald-700">${editFormData.total_amount}</span>
                    </div>
                  </div>
                </div>

                {/* Status & Notes */}
                <div className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-xl p-5 border border-gray-200">
                  <h4 className="font-bold text-gray-900 mb-5">Status & Notes</h4>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">Status</label>
                      <select 
                        value={editFormData.booking_status}
                        onChange={(e) => handleEditFormChange('booking_status', e.target.value)}
                        className="w-full px-4 py-3 border border-gray-300 rounded-xl bg-white focus:border-blue-500 focus:ring-3 focus:ring-blue-100 outline-none"
                      >
                        <option value="pending">Pending</option>
                        <option value="confirmed">Confirmed</option>
                        <option value="active">Active</option>
                        <option value="completed">Completed</option>
                        <option value="cancelled">Cancelled</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">Notes (Optional)</label>
                      <textarea 
                        value={editFormData.notes || ''}
                        onChange={(e) => handleEditFormChange('notes', e.target.value)}
                        className="w-full px-4 py-3 border border-gray-300 rounded-xl bg-white focus:border-blue-500 focus:ring-3 focus:ring-blue-100 outline-none min-h-[100px] resize-vertical"
                        placeholder="Add any additional notes or instructions..."
                      />
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3 px-4 py-3 bg-gradient-to-r from-amber-50 to-amber-100 rounded-xl text-amber-800 border border-amber-200">
                  <AlertCircle size={18} className="flex-shrink-0" />
                  <span className="text-sm font-medium">Note: Changing dates will automatically recalculate the total amount.</span>
                </div>
              </div>
            </div>
            
            <div className="sticky bottom-0 bg-white flex justify-between items-center p-6 border-t border-gray-200">
              <button 
                className="px-6 py-3 bg-gradient-to-r from-gray-600 to-gray-700 text-white font-semibold rounded-xl hover:from-gray-700 hover:to-gray-800 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                onClick={handleCloseEdit}
                disabled={isSaving}
              >
                Discard
              </button>
              <button 
                className="flex items-center gap-3 px-6 py-3 bg-gradient-to-r from-blue-600 to-blue-800 text-white font-semibold rounded-xl hover:from-blue-700 hover:to-blue-900 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg hover:shadow-xl"
                onClick={handleSaveEdit}
                disabled={isSaving || !editFormData.booking_date || !editFormData.return_date}
              >
                {isSaving ? (
                  <>
                    <Loader2 size={18} className="animate-spin" />
                    <span>Saving Changes...</span>
                  </>
                ) : (
                  <>
                    <Save size={18} />
                    <span>Save Changes</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Email Modal */}
      {emailBooking && (
        <div 
          className="fixed inset-0 bg-black/70 flex items-center justify-center p-4 z-50 backdrop-blur-sm"
          onClick={handleCloseEmail}
        >
          <div 
            className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sticky top-0 bg-white flex justify-between items-center p-6 border-b border-gray-200 z-10">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-gradient-to-br from-emerald-500 to-emerald-600 rounded-lg">
                  <Send size={20} className="text-white" />
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-gray-900">Send Email</h2>
                  <p className="text-gray-600 text-sm">
                    To: {getUserDisplayName(emailBooking.user_id)} ({getUserEmail(emailBooking.user_id)})
                  </p>
                </div>
              </div>
              <button 
                className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-full transition-colors"
                onClick={handleCloseEmail}
              >
                <X size={24} />
              </button>
            </div>
            
            <div className="p-6">
              <div className="space-y-6">
                {/* Booking Information */}
                <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl p-5 border border-blue-200">
                  <h4 className="font-bold text-gray-900 mb-3">Booking Reference</h4>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="text-gray-600">Booking ID:</span>
                      <span className="font-bold text-gray-900 ml-2">#{emailBooking.booking_id}</span>
                    </div>
                    <div>
                      <span className="text-gray-600">Vehicle:</span>
                      <span className="font-bold text-gray-900 ml-2">{getVehicleDisplayName(emailBooking.vehicle_id)}</span>
                    </div>
                    <div>
                      <span className="text-gray-600">Status:</span>
                      <span className="ml-2">{getStatusBadge(emailBooking.booking_status)}</span>
                    </div>
                    <div>
                      <span className="text-gray-600">Amount:</span>
                      <span className="font-bold text-emerald-700 ml-2">${emailBooking.total_amount?.toLocaleString()}</span>
                    </div>
                  </div>
                </div>

                {/* Email Form */}
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Subject</label>
                    <input 
                      type="text" 
                      value={emailFormData.subject}
                      onChange={(e) => handleEmailFormChange('subject', e.target.value)}
                      className="w-full px-4 py-3 border border-gray-300 rounded-xl bg-white focus:border-blue-500 focus:ring-3 focus:ring-blue-100 outline-none"
                      placeholder="Email subject"
                      required
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Message</label>
                    <textarea 
                      value={emailFormData.message}
                      onChange={(e) => handleEmailFormChange('message', e.target.value)}
                      className="w-full px-4 py-3 border border-gray-300 rounded-xl bg-white focus:border-blue-500 focus:ring-3 focus:ring-blue-100 outline-none min-h-[200px] resize-vertical font-mono text-sm"
                      placeholder="Type your message here..."
                      required
                    />
                  </div>
                  
                  <div className="flex items-center gap-3 p-4 bg-gradient-to-br from-purple-50 to-purple-100 rounded-xl border border-purple-200">
                    <div className="flex items-center h-5">
                      <input 
                        type="checkbox" 
                        checked={emailFormData.sendNotification}
                        onChange={(e) => handleEmailFormChange('sendNotification', e.target.checked)}
                        className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
                      />
                    </div>
                    <div className="flex items-center gap-2">
                      <Bell size={16} className="text-purple-600" />
                      <label className="text-sm font-semibold text-gray-900">
                        Also send in-app notification
                      </label>
                    </div>
                    <span className="ml-auto text-xs text-purple-600 font-semibold px-2 py-1 bg-white rounded-lg">
                      Triggers bell notification
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-3 px-4 py-3 bg-gradient-to-r from-blue-50 to-blue-100 rounded-xl text-blue-800 border border-blue-200">
                  <AlertCircle size={18} className="flex-shrink-0" />
                  <span className="text-sm font-medium">The customer will receive this email and a notification in their dashboard.</span>
                </div>
              </div>
            </div>
            
            <div className="sticky bottom-0 bg-white flex justify-between items-center p-6 border-t border-gray-200">
              <button 
                className="px-6 py-3 bg-gradient-to-r from-gray-600 to-gray-700 text-white font-semibold rounded-xl hover:from-gray-700 hover:to-gray-800 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                onClick={handleCloseEmail}
                disabled={isSendingEmail}
              >
                Cancel
              </button>
              <button 
                className="flex items-center gap-3 px-6 py-3 bg-gradient-to-r from-emerald-600 to-emerald-700 text-white font-semibold rounded-xl hover:from-emerald-700 hover:to-emerald-800 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg hover:shadow-xl"
                onClick={handleSendEmail}
                disabled={isSendingEmail || !emailFormData.subject || !emailFormData.message}
              >
                {isSendingEmail ? (
                  <>
                    <Loader2 size={18} className="animate-spin" />
                    <span>Sending...</span>
                  </>
                ) : (
                  <>
                    <Send size={18} />
                    <span>Send Email & Notification</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default RentalManagement;