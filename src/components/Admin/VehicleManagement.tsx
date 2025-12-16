// src/components/Admin/VehicleManagement.tsx
import React, { useState, useEffect, useRef } from 'react';
import { toast } from 'sonner';
import { 
  useGetAllVehiclesQuery,
  useUpdateVehicleMutation,
  useCreateVehicleMutation,
  useDeleteVehicleMutation
} from '../../Features/api/VehiclesApi';

// Import Lucide icons
import { 
  Car, 
  Calendar, 
  Fuel, 
  Settings, 
  Users, 
  Palette,
  DollarSign,
  Wrench,
  CheckCircle,
  XCircle,
  Clock,
  Plus,
  Edit,
  Trash2,
  Image as ImageIcon,
  Camera,
  Search,
  Filter,
  ChevronDown,
  Upload,
  Briefcase,
  Star,
  AlertCircle,
  Shield,
  Loader2,
  X,
  Gauge,
  Music,
  Navigation,
  Thermometer,
  ShieldCheck,
  Radio,
  ExternalLink
} from 'lucide-react';

interface VehicleSpecification {
  vehicleSpec_id: number;
  manufacturer: string;
  model: string;
  year: number;
  fuel_type: string;
  engine_capacity: number;
  transmission: string;
  seating_capacity: number;
  color: string;
  features: string;
}

interface Vehicle {
  vehicle_id: number;
  vehicle_spec_id: number;
  rental_rate: number;
  availability: string;
  created_at: string;
  updated_at: string;
  image1: string | null;
  image2: string | null;
  image3: string | null;
  vehicle_specification: VehicleSpecification;
}

interface VehicleFormData {
  vehicle_id: number;
  manufacturer: string;
  model: string;
  year: number;
  fuel_type: string;
  engine_capacity: number;
  transmission: string;
  seating_capacity: number;
  color: string;
  features: string;
  amount: string;
  availability: string;
  vehicle_spec_id: number;
  image1: string;
  image2: string;
  image3: string;
}

// Helper function to get all vehicle specifications
const getAllVehicleSpecs = async () => {
  const token = localStorage.getItem('token');
  console.log('📡 Fetching all vehicle specifications...');
  
  try {
    const response = await fetch('http://localhost:3000/api/vehicle-specs', {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });
    
    if (!response.ok) {
      const errorText = await response.text();
      console.error('Get all vehicle specs error response:', errorText);
      throw new Error(`Failed to get vehicle specifications: ${response.status}`);
    }
    
    const result = await response.json();
    console.log('✅ Fetched vehicle specs:', result);
    return result;
  } catch (error) {
    console.error('❌ Error fetching vehicle specs:', error);
    throw error;
  }
};

// Helper function to get vehicle specification by ID
const getVehicleSpecification = async (specId: number) => {
  const token = localStorage.getItem('token');
  const response = await fetch(`http://localhost:3000/api/vehicle-specs/${specId}`, {
    method: 'GET',
    headers: {
      'Authorization': `Bearer ${token}`
    }
  });
  
  if (!response.ok) {
    const errorText = await response.text();
    console.error('Get vehicle spec error response:', errorText);
    throw new Error(`Failed to get vehicle specification: ${response.status} ${response.statusText}`);
  }
  
  return response.json();
};

// API functions for vehicle specifications
const createVehicleSpecification = async (specData: any) => {
  const token = localStorage.getItem('token');
  
  const cleanSpecData = {
    manufacturer: specData.manufacturer,
    model: specData.model,
    year: specData.year,
    fuel_type: specData.fuel_type,
    engine_capacity: specData.engine_capacity,
    transmission: specData.transmission,
    seating_capacity: specData.seating_capacity,
    color: specData.color,
    features: specData.features
  };
  
  console.log('🔧 Creating vehicle specification:', cleanSpecData);
  
  const response = await fetch('http://localhost:3000/api/vehicle-specs', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    },
    body: JSON.stringify(cleanSpecData)
  });
  
  if (!response.ok) {
    let errorData;
    try {
      errorData = await response.json();
    } catch (e) {
      const errorText = await response.text();
      console.error('❌ Create vehicle spec error (raw):', errorText);
      throw new Error(`Failed to create vehicle specification: ${response.status} ${response.statusText}`);
    }
    console.error('❌ Create vehicle spec error:', errorData);
    throw new Error(errorData.error || errorData.message || 'Failed to create vehicle specification');
  }
  
  const result = await response.json();
  console.log('✅ Create vehicle spec result:', result);
  return result;
};

const updateVehicleSpecification = async (specId: number, specData: any) => {
  const token = localStorage.getItem('token');
  
  try {
    // First, get the current specification to preserve any existing data
    console.log(`📋 Getting current spec for ID: ${specId}`);
    const currentSpec = await getVehicleSpecification(specId);
    console.log('📋 Current spec:', currentSpec);
    
    // Create the update data - only update fields that have changed
    const updateData = {
      manufacturer: specData.manufacturer,
      model: specData.model,
      year: specData.year,
      fuel_type: specData.fuel_type,
      engine_capacity: specData.engine_capacity,
      transmission: specData.transmission,
      seating_capacity: specData.seating_capacity,
      color: specData.color,
      features: specData.features
    };
    
    console.log('🔧 Updating vehicle specification with data:', updateData);
    
    const response = await fetch(`http://localhost:3000/api/vehicle-specs/${specId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(updateData)
    });
    
    if (!response.ok) {
      let errorData;
      try {
        errorData = await response.json();
      } catch (e) {
        const errorText = await response.text();
        console.error('❌ Update vehicle spec error (raw):', errorText);
        throw new Error(`Failed to update vehicle specification: ${response.status} ${response.statusText}`);
      }
      console.error('❌ Update vehicle spec error:', errorData);
      throw new Error(errorData.error || errorData.message || 'Failed to update vehicle specification');
    }
    
    const result = await response.json();
    console.log('✅ Update vehicle spec result:', result);
    return result;
  } catch (error) {
    console.error('❌ Error in updateVehicleSpecification:', error);
    throw error;
  }
};

const VehicleManagement: React.FC = () => {
  const { data: vehicles = [], isLoading, refetch } = useGetAllVehiclesQuery();
  const [updateVehicle, { isLoading: isUpdating }] = useUpdateVehicleMutation();
  const [createVehicle, { isLoading: isCreating }] = useCreateVehicleMutation();
  const [deleteVehicle, { isLoading: isDeleting }] = useDeleteVehicleMutation();
  
  const [editingVehicle, setEditingVehicle] = useState<VehicleFormData | null>(null);
  const [isAddMode, setIsAddMode] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [availabilityFilter, setAvailabilityFilter] = useState('all');
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  
  const isProcessing = isCreating || isUpdating || isDeleting;
  const isMounted = useRef(true);

  // Predefined options for dropdowns
  const manufacturers = [
    'Toyota', 'Honda', 'Ford', 'BMW', 'Mercedes-Benz', 'Audi',
    'Tesla', 'Nissan', 'Hyundai', 'Kia', 'Volkswagen', 'Chevrolet',
    'Mazda', 'Subaru', 'Lexus', 'Jeep', 'Land Rover', 'Porsche',
    'Acura', 'Volvo', 'Test Brand'
  ];

  const fuelTypes = [
    'Gasoline', 'Diesel', 'Electric', 'Hybrid', 'CNG', 'Hydrogen', 'Petrol'
  ];

  const transmissions = [
    'Automatic', 'Manual', 'CVT', 'Semi-Automatic', 'Dual-Clutch'
  ];

  const colors = [
    'Black', 'White', 'Silver', 'Gray', 'Red', 'Blue',
    'Green', 'Yellow', 'Orange', 'Brown', 'Purple', 'Gold',
    'Midnight Black'
  ];

  const availabilityOptions = [
    { value: 'available', label: 'Available', icon: CheckCircle, color: 'text-emerald-600 bg-emerald-100 border-emerald-200' },
    { value: 'rented', label: 'Rented', icon: Clock, color: 'text-blue-600 bg-blue-100 border-blue-200' },
    { value: 'maintenance', label: 'Maintenance', icon: Wrench, color: 'text-amber-600 bg-amber-100 border-amber-200' },
    { value: 'unavailable', label: 'Unavailable', icon: XCircle, color: 'text-red-600 bg-red-100 border-red-200' }
  ];

  const years = Array.from({ length: 25 }, (_, i) => new Date().getFullYear() - i);
  const seatingOptions = Array.from({ length: 10 }, (_, i) => i + 1);
  const engineSizes = ['0.0', '1.0', '1.2', '1.5', '1.6', '1.8', '2.0', '2.2', '2.5', '3.0', '3.5', '4.0', '5.0'];

  // Common features for suggestions
  const featureSuggestions = [
    'Bluetooth', 'GPS Navigation', 'Sunroof', 'Leather Seats', 'Heated Seats',
    'Rear Camera', 'Parking Sensors', 'Apple CarPlay', 'Android Auto',
    'Cruise Control', 'Keyless Entry', 'Push Button Start', 'Climate Control',
    'Premium Sound System', 'LED Headlights', 'Alloy Wheels', 'Third Row Seating',
    'Towing Package', '4WD/AWD', 'Panoramic Roof', 'Wireless Charging'
  ];

  // Sample Unsplash URLs for testing
  const sampleUnsplashUrls = [
    'https://images.unsplash.com/photo-1549399542-7e3f8b79c341?q=80&w=1287&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1503376780353-7e6692767b70?q=80&w=1170&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1553440569-bcc63803a83d?q=80&w=1225&auto=format&fit=crop'
  ];

  useEffect(() => {
    isMounted.current = true;
    return () => {
      isMounted.current = false;
    };
  }, []);

  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && showModal) {
        handleCancel();
      }
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [showModal]);

  // Filter vehicles based on search and availability
  const filteredVehicles = React.useMemo(() => {
    return vehicles.filter((vehicle: Vehicle) => {
      const vehicleSpec = vehicle.vehicle_specification;
      const matchesSearch = searchTerm === '' || 
        (vehicleSpec.manufacturer?.toLowerCase().includes(searchTerm.toLowerCase()) ||
         vehicleSpec.model?.toLowerCase().includes(searchTerm.toLowerCase()) ||
         vehicleSpec.color?.toLowerCase().includes(searchTerm.toLowerCase()));
      
      const matchesAvailability = availabilityFilter === 'all' || 
        vehicle.availability === availabilityFilter;
      
      return matchesSearch && matchesAvailability;
    });
  }, [vehicles, searchTerm, availabilityFilter]);

  // Calculate statistics
  const stats = React.useMemo(() => {
    const available = vehicles.filter(v => v.availability === 'available').length;
    const rented = vehicles.filter(v => v.availability === 'rented').length;
    const maintenance = vehicles.filter(v => v.availability === 'maintenance').length;
    const unavailable = vehicles.filter(v => v.availability === 'unavailable').length;
    const totalRate = vehicles.reduce((sum, v) => sum + (v.rental_rate || 0), 0);
    const averageRate = vehicles.length > 0 ? Math.round(totalRate / vehicles.length) : 0;

    return {
      total: vehicles.length,
      available,
      rented,
      maintenance,
      unavailable,
      averageRate
    };
  }, [vehicles]);

  // Function to fetch latest vehicle specification ID
  const fetchLatestVehicleSpecId = async (): Promise<number> => {
    try {
      console.log('🔍 Fetching latest vehicle specification ID...');
      
      // Fetch all vehicle specifications
      const specsResponse = await getAllVehicleSpecs();
      
      let specsArray = [];
      
      // Handle different response formats
      if (specsResponse && typeof specsResponse === 'object') {
        if (Array.isArray(specsResponse)) {
          specsArray = specsResponse;
        } else if ('data' in specsResponse && Array.isArray(specsResponse.data)) {
          specsArray = specsResponse.data;
        }
      }
      
      console.log('📊 Fetched specs array:', specsArray);
      
      if (specsArray.length === 0) {
        console.log('⚠️ No vehicle specs found, starting from ID 1');
        return 1; // Start from 1 if no specs exist
      }
      
      // Find the spec with the highest vehicleSpec_id
      let latestId = 1;
      for (const spec of specsArray) {
        const specId = spec.vehicleSpec_id || spec.id;
        if (specId && specId > latestId) {
          latestId = specId;
        }
      }
      
      console.log('✅ Latest vehicle spec ID found:', latestId);
      return latestId;
      
    } catch (error) {
      console.error('❌ Error fetching latest vehicle spec ID:', error);
      throw new Error('Failed to fetch latest vehicle specification ID');
    }
  };

  const handleEditClick = (vehicle: Vehicle, e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    
    const vehicleSpec = vehicle.vehicle_specification;
    
    const vehicleWithDefaults: VehicleFormData = {
      vehicle_id: vehicle.vehicle_id,
      vehicle_spec_id: vehicle.vehicle_spec_id,
      manufacturer: vehicleSpec.manufacturer || '',
      model: vehicleSpec.model || '',
      year: vehicleSpec.year || new Date().getFullYear(),
      fuel_type: vehicleSpec.fuel_type || '',
      engine_capacity: vehicleSpec.engine_capacity || 0,
      transmission: vehicleSpec.transmission || '',
      seating_capacity: vehicleSpec.seating_capacity || 5,
      color: vehicleSpec.color || '',
      features: vehicleSpec.features || '',
      amount: vehicle.rental_rate ? vehicle.rental_rate.toString() : '',
      availability: vehicle.availability || 'available',
      image1: vehicle.image1 || '',
      image2: vehicle.image2 || '',
      image3: vehicle.image3 || ''
    };
    
    console.log('📝 Editing vehicle:', vehicleWithDefaults);
    console.log('📸 Vehicle images:', {
      image1: vehicle.image1,
      image2: vehicle.image2,
      image3: vehicle.image3
    });
    
    setEditingVehicle(vehicleWithDefaults);
    setIsAddMode(false);
    setShowModal(true);
  };

  const handleAddClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    
    const newVehicle: VehicleFormData = {
      vehicle_id: 0,
      vehicle_spec_id: 0,
      manufacturer: '',
      model: '',
      year: new Date().getFullYear(),
      fuel_type: '',
      engine_capacity: 0,
      transmission: '',
      seating_capacity: 5,
      color: '',
      features: '',
      amount: '',
      availability: 'available',
      image1: sampleUnsplashUrls[0],
      image2: sampleUnsplashUrls[1],
      image3: sampleUnsplashUrls[2]
    };
    
    setEditingVehicle(newVehicle);
    setIsAddMode(true);
    setShowModal(true);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>, key: keyof VehicleFormData) => {
    if (!editingVehicle) return;
    
    const value = e.target.value;
    const isNumberField = ['year', 'seating_capacity', 'engine_capacity', 'vehicle_spec_id', 'vehicle_id'].includes(key as string);
    
    if (key === 'amount') {
      // For amount field, keep as string for empty input
      setEditingVehicle({
        ...editingVehicle,
        [key]: value
      });
    } else if (key.startsWith('image')) {
      // For image fields
      setEditingVehicle({
        ...editingVehicle,
        [key]: value
      });
      
      // Update preview if it's image1
      if (key === 'image1') {
        setImagePreview(value);
      }
    } else {
      setEditingVehicle({
        ...editingVehicle,
        [key]: isNumberField ? (value === '' ? 0 : Number(value)) : value,
      });
    }
  };

  const handleSave = async () => {
    if (!editingVehicle || isProcessing) return;
    
    console.log('💾 Starting save process...');
    console.log('📦 Editing Vehicle Data:', editingVehicle);
    console.log('📸 Image URLs in form:');
    console.log('  - image1:', editingVehicle.image1);
    console.log('  - image2:', editingVehicle.image2);
    console.log('  - image3:', editingVehicle.image3);
    
    // Validate required fields
    if (!editingVehicle.manufacturer || !editingVehicle.model) {
      toast.error('Validation Error', {
        description: 'Please fill in Manufacturer and Model fields.',
        duration: 4000,
      });
      return;
    }

    // Validate amount is a positive number
    const amountValue = editingVehicle.amount ? parseFloat(editingVehicle.amount) : 0;
    if (editingVehicle.amount && (isNaN(amountValue) || amountValue <= 0)) {
      toast.error('Validation Error', {
        description: 'Please enter a valid positive amount for Daily Rate.',
        duration: 4000,
      });
      return;
    }
    
    if (amountValue < 1) {
      toast.error('Validation Error', {
        description: 'Daily rate must be at least $1.',
        duration: 4000,
      });
      return;
    }
    
    try {
      // Prepare vehicle specification data
      const vehicleSpecData = {
        manufacturer: editingVehicle.manufacturer,
        model: editingVehicle.model,
        year: editingVehicle.year || new Date().getFullYear(),
        fuel_type: editingVehicle.fuel_type || 'Gasoline',
        engine_capacity: editingVehicle.engine_capacity || 0,
        transmission: editingVehicle.transmission || 'Automatic',
        seating_capacity: editingVehicle.seating_capacity || 5,
        color: editingVehicle.color || 'Black',
        features: editingVehicle.features || ''
      };

      console.log('📝 Vehicle Spec Data:', vehicleSpecData);

      if (isAddMode) {
        console.log('➕ Creating new vehicle...');
        
        try {
          // Step 1: Create vehicle specification first
          console.log('🔧 Creating vehicle specification...');
          const specResult = await createVehicleSpecification(vehicleSpecData);
          console.log('✅ Create vehicle spec result:', specResult);
          
          let vehicleSpecId: number;
          
          // Extract vehicle specification ID from response
          if (specResult && typeof specResult === 'object') {
            if (specResult.vehicleSpec_id) {
              vehicleSpecId = specResult.vehicleSpec_id;
            } else if (specResult.id) {
              vehicleSpecId = specResult.id;
            } else if (specResult.data?.vehicleSpec_id) {
              vehicleSpecId = specResult.data.vehicleSpec_id;
            } else if (specResult.data?.id) {
              vehicleSpecId = specResult.data.id;
            } else {
              // If ID is not in response, try to find it
              console.log('⚠️ Vehicle spec ID not in response, trying to find latest...');
              await new Promise(resolve => setTimeout(resolve, 500)); // Wait for DB
              vehicleSpecId = await fetchLatestVehicleSpecId();
            }
          } else {
            console.log('⚠️ Invalid spec response format, fetching latest ID...');
            vehicleSpecId = await fetchLatestVehicleSpecId();
          }
          
          console.log('✅ Using vehicleSpecId:', vehicleSpecId);

          if (!vehicleSpecId || vehicleSpecId <= 0) {
            throw new Error('Could not get valid vehicle specification ID');
          }

          // Step 2: Create vehicle with the obtained vehicle_spec_id
          const vehicleData = {
            vehicle_spec_id: vehicleSpecId,
            rental_rate: amountValue || 0,
            availability: editingVehicle.availability || 'available',
            image1: editingVehicle.image1?.trim() || '',
            image2: editingVehicle.image2?.trim() || '',
            image3: editingVehicle.image3?.trim() || ''
          };

          console.log('🚗 Creating vehicle with data:', vehicleData);
          console.log('📸 Sending image URLs:', {
            image1: vehicleData.image1,
            image2: vehicleData.image2,
            image3: vehicleData.image3
          });
          
          // Step 3: Create the vehicle
          console.log('📤 Sending vehicle creation request...');
          const result = await createVehicle(vehicleData).unwrap();
          console.log('✅ Vehicle created successfully:', result);
          
          toast.success('Vehicle added successfully!', {
            description: `${editingVehicle.manufacturer} ${editingVehicle.model} has been added.`,
            duration: 4000,
          });
          
        } catch (vehicleError: any) {
          console.error('❌ Error in vehicle creation process:', vehicleError);
          
          // Provide more specific error messages
          let errorMessage = 'Failed to create vehicle. ';
          
          if (vehicleError?.status === 500) {
            errorMessage += 'Server error. Please check if the database constraints are satisfied.';
          } else if (vehicleError?.data?.error) {
            errorMessage += vehicleError.data.error;
          } else if (vehicleError?.message) {
            errorMessage += vehicleError.message;
          } else {
            errorMessage += 'Please check the data and try again.';
          }
          
          throw new Error(errorMessage);
        }
        
      } else {
        console.log('✏️ Updating existing vehicle...');
        console.log('🆔 Vehicle ID:', editingVehicle.vehicle_id);
        console.log('🆔 Vehicle Spec ID:', editingVehicle.vehicle_spec_id);
        
        // For update: Update both vehicle specification and vehicle
        
        // Step 1: Update the vehicle specification
        console.log('📋 Updating vehicle specification...');
        await updateVehicleSpecification(editingVehicle.vehicle_spec_id, vehicleSpecData);
        
        console.log('✅ Vehicle specification updated successfully');

        // Step 2: Update the vehicle
        const vehicleData = {
          vehicle_spec_id: editingVehicle.vehicle_spec_id,
          rental_rate: amountValue || 0,
          availability: editingVehicle.availability || 'available',
          image1: editingVehicle.image1?.trim() || '',
          image2: editingVehicle.image2?.trim() || '',
          image3: editingVehicle.image3?.trim() || ''
        };

        console.log('🚗 Updating vehicle with data:', vehicleData);
        console.log('📸 Sending image URLs:', {
          image1: vehicleData.image1,
          image2: vehicleData.image2,
          image3: vehicleData.image3
        });
        
        try {
          await updateVehicle({
            vehicle_id: editingVehicle.vehicle_id,
            data: vehicleData
          }).unwrap();
          console.log('✅ Vehicle updated successfully');
        } catch (vehicleError: any) {
          console.error('❌ Error updating vehicle:', vehicleError);
          
          // Try alternative data format
          const alternativeVehicleData = {
            vehicle_spec_id: editingVehicle.vehicle_spec_id,
            amount: amountValue || 0,
            availability: editingVehicle.availability || 'available',
            image1: editingVehicle.image1?.trim() || '',
            image2: editingVehicle.image2?.trim() || '',
            image3: editingVehicle.image3?.trim() || ''
          };
          
          await updateVehicle({
            vehicle_id: editingVehicle.vehicle_id,
            data: alternativeVehicleData
          }).unwrap();
        }
        
        toast.success('Vehicle updated successfully!', {
          description: `${editingVehicle.manufacturer} ${editingVehicle.model} has been updated.`,
          duration: 4000,
        });
      }
      
      // Refresh the vehicle list
      console.log('🔄 Refreshing vehicle list...');
      await refetch();
      console.log('✅ Vehicle list refreshed');
      
      // Close modal and reset
      setShowModal(false);
      setEditingVehicle(null);
      setIsAddMode(false);
      setImagePreview(null);
      
    } catch (err: any) {
      console.error('❌ Save error details:', err);
      console.error('❌ Error stack:', err.stack);
      
      let errorMessage = 'Failed to save vehicle. ';
      
      if (err.message) {
        errorMessage = err.message;
      } else if (err.error) {
        errorMessage = err.error;
      } else if (err.data?.message) {
        errorMessage = err.data.message;
      } else if (err.data?.error) {
        errorMessage = err.data.error;
      }
      
      toast.error('Failed to save vehicle', {
        description: errorMessage,
        duration: 5000,
      });
    }
  };

  const handleDelete = async (vehicleId: number, vehicleName: string) => {
    if (!window.confirm(`Are you sure you want to delete "${vehicleName}"? This action cannot be undone.`)) {
      return;
    }
    
    try {
      await deleteVehicle(vehicleId).unwrap();
      toast.success('Vehicle deleted successfully!', {
        description: `${vehicleName} has been removed from the system.`,
        duration: 4000,
      });
      await refetch();
    } catch (err: any) {
      console.error('Delete error:', err);
      const errorMsg = err?.data?.message || err?.error || err?.message || 'Failed to delete vehicle';
      toast.error('Failed to delete vehicle', {
        description: errorMsg,
        duration: 5000,
      });
    }
  };

  const handleCancel = (e?: React.MouseEvent) => {
    if (e) {
      e.stopPropagation();
      e.preventDefault();
    }
    
    setShowModal(false);
    setEditingVehicle(null);
    setIsAddMode(false);
    setImagePreview(null);
  };

  // Helper function to add feature
  const handleAddFeature = (feature: string) => {
    if (!editingVehicle) return;
    
    const currentFeatures = editingVehicle.features || '';
    const featuresArray = currentFeatures.split(',').map(f => f.trim()).filter(f => f);
    
    if (!featuresArray.includes(feature)) {
      const newFeatures = [...featuresArray, feature].join(', ');
      setEditingVehicle({
        ...editingVehicle,
        features: newFeatures
      });
    }
  };

  // Helper function to add sample image URL
  const handleAddSampleImage = (imageIndex: number) => {
    if (!editingVehicle) return;
    
    const imageKey = `image${imageIndex + 1}` as keyof VehicleFormData;
    const newImageUrl = sampleUnsplashUrls[imageIndex];
    
    setEditingVehicle({
      ...editingVehicle,
      [imageKey]: newImageUrl
    });
    
    if (imageIndex === 0) {
      setImagePreview(newImageUrl);
    }
  };

  // Helper function to get status badge class
  const getStatusClass = (status: string) => {
    const option = availabilityOptions.find(opt => opt.value === status);
    return option ? option.color : 'text-gray-600 bg-gray-100 border-gray-200';
  };

  // Helper function to get status icon
  const getStatusIcon = (status: string) => {
    const option = availabilityOptions.find(opt => opt.value === status);
    return option ? option.icon : CheckCircle;
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex flex-col items-center justify-center p-6">
        <div className="relative">
          <div className="w-16 h-16 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin mb-4"></div>
          <Car className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-blue-600" size={20} />
        </div>
        <p className="text-gray-600 text-lg font-medium mt-4">Loading vehicles data...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 font-sans p-4 md:p-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-gradient-to-br from-blue-600 to-blue-800 rounded-xl shadow-lg">
              <Car className="text-white" size={28} />
            </div>
            <div>
              <h1 className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-blue-600 to-blue-800 bg-clip-text text-transparent">
                Vehicle Management
              </h1>
              <p className="text-gray-600 ml-1">Manage rental vehicles, availability, and specifications</p>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <button 
            onClick={handleAddClick}
            disabled={isProcessing}
            className="inline-flex items-center gap-3 px-5 py-3 bg-gradient-to-r from-emerald-600 to-emerald-700 text-white font-semibold rounded-xl hover:from-emerald-700 hover:to-emerald-800 transition-all hover:-translate-y-0.5 shadow-lg hover:shadow-xl disabled:opacity-60 disabled:cursor-not-allowed disabled:hover:translate-y-0 group"
          >
            <Plus size={18} className="group-hover:rotate-90 transition-transform" />
            <span>Add New Vehicle</span>
          </button>
        </div>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-8">
        {[
          { label: 'Total Vehicles', value: stats.total, icon: Car, color: 'from-blue-500 to-blue-700', bg: 'bg-blue-50' },
          { label: 'Available', value: stats.available, icon: CheckCircle, color: 'from-emerald-500 to-emerald-700', bg: 'bg-emerald-50' },
          { label: 'Rented', value: stats.rented, icon: Clock, color: 'from-blue-500 to-indigo-700', bg: 'bg-blue-50' },
          { label: 'Maintenance', value: stats.maintenance, icon: Wrench, color: 'from-amber-500 to-amber-700', bg: 'bg-amber-50' },
          { label: 'Unavailable', value: stats.unavailable, icon: XCircle, color: 'from-red-500 to-red-700', bg: 'bg-red-50' },
          { label: 'Avg. Rate', value: `$${stats.averageRate}`, icon: DollarSign, color: 'from-purple-500 to-purple-700', bg: 'bg-purple-50' },
        ].map((stat, index) => {
          const Icon = stat.icon;
          return (
            <div 
              key={index}
              className="bg-white rounded-xl shadow-lg p-4 transition-all hover:-translate-y-1 hover:shadow-xl border border-gray-100"
            >
              <div className="flex items-center justify-between mb-3">
                <div className={`p-2 rounded-lg ${stat.bg}`}>
                  <div className={`bg-gradient-to-br ${stat.color} bg-clip-text text-transparent`}>
                    <Icon size={20} />
                  </div>
                </div>
                <div className={`text-xs font-semibold px-2 py-1 rounded-full ${stat.bg} bg-gradient-to-br ${stat.color} bg-clip-text text-transparent`}>
                  {stat.label.toUpperCase()}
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
          );
        })}
      </div>

      {/* Search and Filter Section */}
      <div className="bg-white rounded-xl shadow-lg p-5 mb-8 border border-gray-100">
        <div className="flex flex-col lg:flex-row gap-4 items-center">
          <div className="flex-1 min-w-0 w-full">
            <div className="relative group">
              <Search size={20} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 group-focus-within:text-blue-500 transition-colors" />
              <input
                type="text"
                placeholder="Search vehicles by manufacturer, model, or color..."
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
              value={availabilityFilter}
              onChange={(e) => setAvailabilityFilter(e.target.value)}
              className="w-full lg:w-48 px-4 py-3 border border-gray-300 rounded-xl bg-white focus:border-blue-500 focus:ring-3 focus:ring-blue-100 outline-none appearance-none hover:border-gray-400 transition-colors"
            >
              <option value="all">All Status</option>
              {availabilityOptions.map(option => (
                <option key={option.value} value={option.value}>{option.label}</option>
              ))}
            </select>
            <ChevronDown size={16} className="text-gray-500 -ml-7 pointer-events-none" />
          </div>

          <button 
            className="px-5 py-3 bg-gradient-to-r from-gray-600 to-gray-700 text-white font-semibold rounded-xl hover:from-gray-700 hover:to-gray-800 transition-all hover:-translate-y-0.5 shadow-md hover:shadow-lg w-full lg:w-auto"
            onClick={() => {
              setSearchTerm('');
              setAvailabilityFilter('all');
              toast.success('Filters cleared');
            }}
          >
            Clear Filters
          </button>
        </div>
      </div>

      {/* Vehicles Grid */}
      <div className="bg-white rounded-xl shadow-lg overflow-hidden border border-gray-100">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center p-6 border-b border-gray-200 bg-gradient-to-r from-gray-50 to-white">
          <div className="flex items-center gap-3 mb-4 md:mb-0">
            <div className="p-2 bg-blue-100 rounded-lg">
              <Car size={20} className="text-blue-600" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-gray-900">All Vehicles</h3>
              <p className="text-gray-600 text-sm">
                {filteredVehicles.length} vehicle{filteredVehicles.length !== 1 ? 's' : ''} found
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-2 px-3 py-1.5 bg-blue-50 text-blue-700 text-sm font-semibold rounded-lg">
              <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse"></div>
              Auto-refresh
            </div>
          </div>
        </div>

        {filteredVehicles.length === 0 ? (
          <div className="text-center py-16 px-4">
            <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-gray-100 to-gray-200 rounded-2xl text-gray-400 mb-6 shadow-inner">
              <Car size={36} />
            </div>
            <h3 className="text-2xl font-bold text-gray-900 mb-3">No vehicles found</h3>
            <p className="text-gray-600 max-w-md mx-auto mb-6">Try adjusting your search terms or filters to find what you're looking for.</p>
            <button 
              onClick={handleAddClick}
              disabled={isProcessing}
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-blue-600 to-blue-700 text-white font-semibold rounded-lg hover:from-blue-700 hover:to-blue-800 transition-all"
            >
              <Plus size={18} />
              Add Your First Vehicle
            </button>
          </div>
        ) : (
          <div className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredVehicles.map((vehicle: Vehicle) => {
                const vehicleSpec = vehicle.vehicle_specification;
                const StatusIcon = getStatusIcon(vehicle.availability);
                const statusClass = getStatusClass(vehicle.availability);
                
                return (
                  <div 
                    key={vehicle.vehicle_id}
                    className="bg-white rounded-xl shadow-lg border border-gray-200 hover:border-blue-300 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl overflow-hidden group"
                  >
                    {/* Vehicle Image Display - FIXED */}
                    <div className="h-48 bg-gradient-to-br from-blue-50 to-blue-100 relative overflow-hidden">
                      {vehicle.image1 && vehicle.image1.trim() !== '' ? (
                        <div className="relative w-full h-full">
                          <img 
                            src={vehicle.image1} 
                            alt={`${vehicleSpec.manufacturer} ${vehicleSpec.model}`}
                            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                            onError={(e) => {
                              console.error('❌ Failed to load image:', vehicle.image1);
                              e.currentTarget.style.display = 'none';
                              const fallbackDiv = document.createElement('div');
                              fallbackDiv.className = 'absolute inset-0 flex items-center justify-center bg-gradient-to-br from-blue-50 to-blue-100';
                              fallbackDiv.innerHTML = `
                                <div class="text-center p-4">
                                  <svg class="w-16 h-16 text-blue-400 opacity-50 mx-auto mb-2" fill="currentColor" viewBox="0 0 20 20">
                                    <path fill-rule="evenodd" d="M4 3a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V5a2 2 0 00-2-2H4zm12 12H4l4-8 3 6 2-4 3 6z" clip-rule="evenodd" />
                                  </svg>
                                  <p class="text-sm text-blue-600 font-medium">Image unavailable</p>
                                  <p class="text-xs text-blue-400 mt-1">${vehicleSpec.manufacturer} ${vehicleSpec.model}</p>
                                </div>
                              `;
                              e.currentTarget.parentElement?.appendChild(fallbackDiv);
                            }}
                            onLoad={() => console.log('✅ Image loaded successfully:', vehicle.image1)}
                          />
                        </div>
                      ) : (
                        <div className="absolute inset-0 flex items-center justify-center">
                          <div className="text-center">
                            <Car size={64} className="text-blue-400 opacity-50 mx-auto mb-3" />
                            <p className="text-sm text-blue-600 font-medium">No image available</p>
                            <p className="text-xs text-blue-400 mt-1">{vehicleSpec.manufacturer} {vehicleSpec.model}</p>
                          </div>
                        </div>
                      )}
                      <div className="absolute top-4 right-4">
                        <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full ${statusClass} border`}>
                          <StatusIcon size={14} />
                          <span className="text-xs font-semibold">
                            {vehicle.availability || 'Available'}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Vehicle Info */}
                    <div className="p-5">
                      <div className="flex justify-between items-start mb-4">
                        <div>
                          <h3 className="text-xl font-bold text-gray-900 group-hover:text-blue-700 transition-colors">
                            {vehicleSpec.manufacturer} {vehicleSpec.model}
                          </h3>
                          <div className="flex items-center gap-2 mt-1">
                            <div className="flex items-center gap-1 text-gray-600">
                              <Calendar size={14} />
                              <span className="text-sm">{vehicleSpec.year}</span>
                            </div>
                            <div className="flex items-center gap-1 text-gray-600">
                              <Palette size={14} />
                              <span className="text-sm">{vehicleSpec.color}</span>
                            </div>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-2xl font-bold text-emerald-700 flex items-center gap-1">
                            <DollarSign size={20} />
                            <span>{vehicle.rental_rate}</span>
                          </div>
                          <div className="text-xs text-gray-500 mt-1">per day</div>
                        </div>
                      </div>

                      {/* Specifications Grid */}
                      <div className="grid grid-cols-2 gap-3 mb-4">
                        <div className="bg-gray-50 rounded-lg p-3">
                          <div className="flex items-center gap-2 mb-1">
                            <Fuel size={14} className="text-blue-600" />
                            <span className="text-xs font-semibold text-gray-700">FUEL</span>
                          </div>
                          <div className="font-bold text-gray-900">{vehicleSpec.fuel_type}</div>
                        </div>
                        <div className="bg-gray-50 rounded-lg p-3">
                          <div className="flex items-center gap-2 mb-1">
                            <Settings size={14} className="text-purple-600" />
                            <span className="text-xs font-semibold text-gray-700">TRANSMISSION</span>
                          </div>
                          <div className="font-bold text-gray-900">{vehicleSpec.transmission}</div>
                        </div>
                        <div className="bg-gray-50 rounded-lg p-3">
                          <div className="flex items-center gap-2 mb-1">
                            <Gauge size={14} className="text-amber-600" />
                            <span className="text-xs font-semibold text-gray-700">ENGINE</span>
                          </div>
                          <div className="font-bold text-gray-900">{vehicleSpec.engine_capacity}L</div>
                        </div>
                        <div className="bg-gray-50 rounded-lg p-3">
                          <div className="flex items-center gap-2 mb-1">
                            <Users size={14} className="text-emerald-600" />
                            <span className="text-xs font-semibold text-gray-700">SEATS</span>
                          </div>
                          <div className="font-bold text-gray-900">{vehicleSpec.seating_capacity}</div>
                        </div>
                      </div>

                      {/* Features Preview */}
                      {vehicleSpec.features && (
                        <div className="mb-4">
                          <div className="text-sm font-semibold text-gray-700 mb-2">Features</div>
                          <div className="flex flex-wrap gap-2">
                            {vehicleSpec.features.split(',').slice(0, 3).map((feature: string, index: number) => (
                              <span key={index} className="px-2 py-1 bg-blue-50 text-blue-700 text-xs font-medium rounded-lg">
                                {feature.trim()}
                              </span>
                            ))}
                            {vehicleSpec.features.split(',').length > 3 && (
                              <span className="px-2 py-1 bg-gray-100 text-gray-600 text-xs font-medium rounded-lg">
                                +{vehicleSpec.features.split(',').length - 3} more
                              </span>
                            )}
                          </div>
                        </div>
                      )}

                      {/* Action Buttons */}
                      <div className="flex gap-2 pt-4 border-t border-gray-200">
                        <button 
                          onClick={(e) => handleEditClick(vehicle, e)}
                          disabled={isProcessing}
                          className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-gradient-to-r from-blue-600 to-blue-700 text-white font-semibold rounded-lg hover:from-blue-700 hover:to-blue-800 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          <Edit size={16} />
                          Edit
                        </button>
                        <button 
                          onClick={() => handleDelete(vehicle.vehicle_id, `${vehicleSpec.manufacturer} ${vehicleSpec.model}`)}
                          disabled={isProcessing}
                          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-gradient-to-r from-red-600 to-red-700 text-white font-semibold rounded-lg hover:from-red-700 hover:to-red-800 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Vehicle Modal */}
      {showModal && editingVehicle && (
        <div 
          className="fixed inset-0 bg-black/70 flex items-center justify-center p-4 z-50 backdrop-blur-sm"
          onClick={handleCancel}
        >
          <div 
            className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sticky top-0 bg-white flex justify-between items-center p-6 border-b border-gray-200 z-10">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-gradient-to-br from-blue-600 to-blue-800 rounded-lg">
                  <Car size={24} className="text-white" />
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-gray-900">
                    {isAddMode ? 'Add New Vehicle' : 'Edit Vehicle'}
                  </h2>
                  <p className="text-gray-600 text-sm">
                    {isAddMode ? 'Create a new vehicle entry' : 'Update vehicle details'}
                  </p>
                </div>
              </div>
              <button 
                className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-full transition-colors"
                onClick={handleCancel}
                disabled={isProcessing}
              >
                <X size={24} />
              </button>
            </div>

            <div className="p-6">
              {/* Image Preview */}
              {(editingVehicle.image1 && editingVehicle.image1.trim() !== '') && (
                <div className="mb-6 p-4 bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl border border-blue-200">
                  <div className="flex items-center gap-2 mb-3">
                    <Camera size={18} className="text-blue-600" />
                    <h4 className="font-semibold text-gray-900">Image Preview</h4>
                  </div>
                  <div className="relative h-40 rounded-lg overflow-hidden">
                    <img 
                      src={editingVehicle.image1} 
                      alt="Vehicle preview"
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        e.currentTarget.style.display = 'none';
                        e.currentTarget.parentElement!.innerHTML = `
                          <div class="w-full h-full flex items-center justify-center bg-gradient-to-br from-blue-100 to-blue-200">
                            <div class="text-center">
                              <ImageIcon size={32} class="text-blue-400 mx-auto mb-2" />
                              <p class="text-sm text-blue-600 font-medium">Preview not available</p>
                              <p class="text-xs text-blue-400">Invalid image URL</p>
                            </div>
                          </div>
                        `;
                      }}
                    />
                    <a 
                      href={editingVehicle.image1} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="absolute bottom-2 right-2 bg-black/70 text-white p-1.5 rounded-lg hover:bg-black/90 transition-colors"
                    >
                      <ExternalLink size={14} />
                    </a>
                  </div>
                  <p className="text-xs text-blue-600 mt-2 truncate">
                    {editingVehicle.image1}
                  </p>
                </div>
              )}

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Left Column */}
                <div className="space-y-6">
                  {/* Basic Information */}
                  <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl p-5 border border-blue-200">
                    <h4 className="flex items-center gap-2 font-bold text-gray-900 mb-5">
                      <Briefcase size={18} className="text-blue-600" />
                      Basic Information
                    </h4>
                    
                    <div className="space-y-4">
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                          Manufacturer *
                        </label>
                        <select
                          value={editingVehicle.manufacturer}
                          onChange={(e) => handleInputChange(e, 'manufacturer')}
                          disabled={isProcessing}
                          required
                          className="w-full px-4 py-3 border border-gray-300 rounded-xl bg-white focus:border-blue-500 focus:ring-3 focus:ring-blue-100 outline-none appearance-none hover:border-gray-400 transition-colors"
                        >
                          <option value="">Select Manufacturer</option>
                          {manufacturers.map((manufacturer) => (
                            <option key={manufacturer} value={manufacturer}>
                              {manufacturer}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                          Model *
                        </label>
                        <input
                          type="text"
                          value={editingVehicle.model}
                          onChange={(e) => handleInputChange(e, 'model')}
                          placeholder="Enter vehicle model"
                          disabled={isProcessing}
                          required
                          className="w-full px-4 py-3 border border-gray-300 rounded-xl bg-white focus:border-blue-500 focus:ring-3 focus:ring-blue-100 outline-none transition-colors"
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-semibold text-gray-700 mb-2">
                            Year *
                          </label>
                          <select
                            value={editingVehicle.year}
                            onChange={(e) => handleInputChange(e, 'year')}
                            disabled={isProcessing}
                            required
                            className="w-full px-4 py-3 border border-gray-300 rounded-xl bg-white focus:border-blue-500 focus:ring-3 focus:ring-blue-100 outline-none appearance-none hover:border-gray-400 transition-colors"
                          >
                            <option value="">Select Year</option>
                            {years.map((year) => (
                              <option key={year} value={year}>
                                {year}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div>
                          <label className="block text-sm font-semibold text-gray-700 mb-2">
                            Color *
                          </label>
                          <select
                            value={editingVehicle.color}
                            onChange={(e) => handleInputChange(e, 'color')}
                            disabled={isProcessing}
                            required
                            className="w-full px-4 py-3 border border-gray-300 rounded-xl bg-white focus:border-blue-500 focus:ring-3 focus:ring-blue-100 outline-none appearance-none hover:border-gray-400 transition-colors"
                          >
                            <option value="">Select Color</option>
                            {colors.map((color) => (
                              <option key={color} value={color}>
                                {color}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Technical Specifications */}
                  <div className="bg-gradient-to-br from-emerald-50 to-emerald-100 rounded-xl p-5 border border-emerald-200">
                    <h4 className="flex items-center gap-2 font-bold text-gray-900 mb-5">
                      <Settings size={18} className="text-emerald-600" />
                      Technical Specifications
                    </h4>
                    
                    <div className="space-y-4">
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-semibold text-gray-700 mb-2">
                            Fuel Type *
                          </label>
                          <select
                            value={editingVehicle.fuel_type}
                            onChange={(e) => handleInputChange(e, 'fuel_type')}
                            disabled={isProcessing}
                            required
                            className="w-full px-4 py-3 border border-gray-300 rounded-xl bg-white focus:border-blue-500 focus:ring-3 focus:ring-blue-100 outline-none appearance-none hover:border-gray-400 transition-colors"
                          >
                            <option value="">Select Fuel Type</option>
                            {fuelTypes.map((fuel) => (
                              <option key={fuel} value={fuel}>
                                {fuel}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div>
                          <label className="block text-sm font-semibold text-gray-700 mb-2">
                            Engine (L) *
                          </label>
                          <select
                            value={editingVehicle.engine_capacity}
                            onChange={(e) => handleInputChange(e, 'engine_capacity')}
                            disabled={isProcessing}
                            required
                            className="w-full px-4 py-3 border border-gray-300 rounded-xl bg-white focus:border-blue-500 focus:ring-3 focus:ring-blue-100 outline-none appearance-none hover:border-gray-400 transition-colors"
                          >
                            <option value="">Select Engine Size</option>
                            {engineSizes.map((size) => (
                              <option key={size} value={parseFloat(size)}>
                                {size}L
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-semibold text-gray-700 mb-2">
                            Transmission *
                          </label>
                          <select
                            value={editingVehicle.transmission}
                            onChange={(e) => handleInputChange(e, 'transmission')}
                            disabled={isProcessing}
                            required
                            className="w-full px-4 py-3 border border-gray-300 rounded-xl bg-white focus:border-blue-500 focus:ring-3 focus:ring-blue-100 outline-none appearance-none hover:border-gray-400 transition-colors"
                          >
                            <option value="">Select Transmission</option>
                            {transmissions.map((trans) => (
                              <option key={trans} value={trans}>
                                {trans}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div>
                          <label className="block text-sm font-semibold text-gray-700 mb-2">
                            Seats *
                          </label>
                          <select
                            value={editingVehicle.seating_capacity}
                            onChange={(e) => handleInputChange(e, 'seating_capacity')}
                            disabled={isProcessing}
                            required
                            className="w-full px-4 py-3 border border-gray-300 rounded-xl bg-white focus:border-blue-500 focus:ring-3 focus:ring-blue-100 outline-none appearance-none hover:border-gray-400 transition-colors"
                          >
                            <option value="">Select Seats</option>
                            {seatingOptions.map((seats) => (
                              <option key={seats} value={seats}>
                                {seats} {seats === 1 ? 'seat' : 'seats'}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Right Column */}
                <div className="space-y-6">
                  {/* Rental & Status */}
                  <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-xl p-5 border border-purple-200">
                    <h4 className="flex items-center gap-2 font-bold text-gray-900 mb-5">
                      <DollarSign size={18} className="text-purple-600" />
                      Rental & Status
                    </h4>
                    
                    <div className="space-y-4">
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                          Daily Rate ($) *
                        </label>
                        <div className="relative">
                          <DollarSign size={20} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500" />
                          <input
                            type="number"
                            min="1"
                            step="0.01"
                            value={editingVehicle.amount}
                            onChange={(e) => handleInputChange(e, 'amount')}
                            placeholder="Enter daily rate"
                            disabled={isProcessing}
                            required
                            className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl bg-white focus:border-blue-500 focus:ring-3 focus:ring-blue-100 outline-none transition-colors"
                          />
                        </div>
                        <p className="text-xs text-gray-500 mt-1">
                          Enter the daily rental rate (e.g., 49.99)
                        </p>
                      </div>

                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                          Availability *
                        </label>
                        <select
                          value={editingVehicle.availability}
                          onChange={(e) => handleInputChange(e, 'availability')}
                          disabled={isProcessing}
                          required
                          className="w-full px-4 py-3 border border-gray-300 rounded-xl bg-white focus:border-blue-500 focus:ring-3 focus:ring-blue-100 outline-none appearance-none hover:border-gray-400 transition-colors"
                        >
                          {availabilityOptions.map((option) => {
                            const Icon = option.icon;
                            return (
                              <option key={option.value} value={option.value}>
                                {option.label}
                              </option>
                            );
                          })}
                        </select>
                      </div>
                    </div>
                  </div>

                  {/* Image URLs - FIXED SECTION */}
                  <div className="bg-gradient-to-br from-amber-50 to-amber-100 rounded-xl p-5 border border-amber-200">
                    <h4 className="flex items-center gap-2 font-bold text-gray-900 mb-5">
                      <Camera size={18} className="text-amber-600" />
                      Vehicle Images
                    </h4>
                    
                    <div className="space-y-4">
                      <div className="mb-3">
                        <div className="flex items-center justify-between mb-2">
                          <label className="block text-sm font-semibold text-gray-700">
                            Quick Add Sample Images:
                          </label>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {sampleUnsplashUrls.map((url, index) => (
                            <button
                              key={index}
                              type="button"
                              onClick={() => handleAddSampleImage(index)}
                              disabled={isProcessing}
                              className="px-3 py-2 bg-amber-100 text-amber-800 text-sm font-medium rounded-lg border border-amber-300 hover:bg-amber-200 hover:border-amber-400 transition-colors disabled:opacity-50"
                            >
                              Add Image {index + 1}
                            </button>
                          ))}
                        </div>
                      </div>
                      
                      {['image1', 'image2', 'image3'].map((imageKey, index) => (
                        <div key={imageKey}>
                          <div className="flex items-center justify-between mb-2">
                            <label className="block text-sm font-semibold text-gray-700">
                              Image {index + 1} URL {index === 0 && '(Primary)*'}
                            </label>
                            {index === 0 && (
                              <span className="text-xs text-amber-600 font-medium">Main display image</span>
                            )}
                          </div>
                          <div className="relative">
                            <input
                              type="text"
                              value={editingVehicle[imageKey as keyof VehicleFormData] as string}
                              onChange={(e) => handleInputChange(e, imageKey as keyof VehicleFormData)}
                              placeholder={`https://images.unsplash.com/photo-...`}
                              disabled={isProcessing}
                              className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl bg-white focus:border-blue-500 focus:ring-3 focus:ring-blue-100 outline-none transition-colors"
                            />
                            <ImageIcon size={20} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                          </div>
                          {editingVehicle[imageKey as keyof VehicleFormData] && (
                            <div className="mt-1 flex items-center gap-1 text-xs text-gray-500">
                              <span className="truncate">
                                {editingVehicle[imageKey as keyof VehicleFormData]}
                              </span>
                              {editingVehicle[imageKey as keyof VehicleFormData].includes('unsplash') && (
                                <span className="px-1.5 py-0.5 bg-blue-100 text-blue-700 rounded-full text-xs font-medium">
                                  Unsplash
                                </span>
                              )}
                            </div>
                          )}
                        </div>
                      ))}
                      
                      <div className="p-3 bg-amber-50 rounded-lg border border-amber-200">
                        <div className="flex items-start gap-2">
                          <AlertCircle size={16} className="text-amber-600 mt-0.5" />
                          <div className="text-xs text-amber-800">
                            <p className="font-medium mb-1">Image Requirements:</p>
                            <ul className="space-y-1">
                              <li>• Primary image (Image 1) is required for display</li>
                              <li>• Use high-quality Unsplash URLs for best results</li>
                              <li>• Images should be in JPG or PNG format</li>
                              <li>• Recommended size: 1280×720 pixels or larger</li>
                            </ul>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Features */}
                  <div className="bg-gradient-to-br from-pink-50 to-pink-100 rounded-xl p-5 border border-pink-200">
                    <h4 className="flex items-center gap-2 font-bold text-gray-900 mb-5">
                      <Star size={18} className="text-pink-600" />
                      Features
                    </h4>
                    
                    <div className="mb-4">
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        Features (comma separated)
                      </label>
                      <textarea
                        value={editingVehicle.features}
                        onChange={(e) => handleInputChange(e, 'features')}
                        placeholder="Enter features separated by commas"
                        rows={3}
                        disabled={isProcessing}
                        className="w-full px-4 py-3 border border-gray-300 rounded-xl bg-white focus:border-blue-500 focus:ring-3 focus:ring-blue-100 outline-none transition-colors resize-none"
                      />
                    </div>

                    <div className="mb-2 text-sm font-semibold text-gray-700">
                      Quick Add Features:
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {featureSuggestions.slice(0, 6).map((feature, index) => (
                        <button
                          key={index}
                          type="button"
                          onClick={() => handleAddFeature(feature)}
                          disabled={isProcessing}
                          className="px-3 py-1.5 bg-white text-gray-700 text-sm font-medium rounded-lg border border-gray-300 hover:border-blue-500 hover:text-blue-600 transition-colors disabled:opacity-50"
                        >
                          {feature}
                        </button>
                      ))}
                    </div>
                    <p className="text-xs text-gray-500 mt-3">
                      Separate features with commas. Click suggestions to add.
                    </p>
                  </div>
                </div>
              </div>

              {/* Form Actions */}
              <div className="flex justify-end gap-3 mt-8 pt-6 border-t border-gray-200">
                <button
                  type="button"
                  onClick={handleCancel}
                  disabled={isProcessing}
                  className="px-6 py-3 bg-gray-600 text-white font-semibold rounded-xl hover:bg-gray-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleSave}
                  disabled={isProcessing}
                  className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-600 to-blue-800 text-white font-semibold rounded-xl hover:from-blue-700 hover:to-blue-900 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isProcessing ? (
                    <>
                      <Loader2 size={18} className="animate-spin" />
                      Saving...
                    </>
                  ) : isAddMode ? (
                    <>
                      <Plus size={18} />
                      Create Vehicle
                    </>
                  ) : (
                    <>
                      <CheckCircle size={18} />
                      Save Changes
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default VehicleManagement;