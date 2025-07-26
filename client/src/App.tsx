
import React, { useState, useEffect, useRef } from 'react';
import { MapPin, Calendar, Clock, Car, CreditCard, Briefcase, Plane, PlusCircle, Heart, Pill, Building2, Users } from 'lucide-react';

// Define the color palette based on a professional corporate transportation aesthetic
const colors = {
  primaryDark: '#2A2B2A',
  secondaryAccent: '#5E4955',
  lightBackground: '#F5F5F5',
  textColor: '#333333',
  callToAction: '#4A90E2',
  white: '#FFFFFF',
  grayText: '#6B7280',
  success: '#10B981',
  warning: '#F59E0B',
  error: '#EF4444',
};

// Service type configurations
const serviceTypes = {
  corporate: {
    id: 'corporate',
    name: 'Corporate Transport',
    icon: Building2,
    color: '#4A90E2',
    description: 'Professional business transportation for meetings, events, and corporate travel',
    features: ['Executive vehicles', 'Professional drivers', 'Meeting scheduling', 'Expense tracking']
  },
  airport: {
    id: 'airport',
    name: 'Airport Transport',
    icon: Plane,
    color: '#10B981',
    description: 'Reliable airport transfers with flight tracking and meet & greet service',
    features: ['Flight tracking', 'Meet & greet', 'Luggage assistance', '24/7 availability']
  },
  nemt: {
    id: 'nemt',
    name: 'NEMT',
    icon: Heart,
    color: '#EF4444',
    description: 'Non-Emergency Medical Transportation for medical appointments and healthcare needs',
    features: ['Wheelchair accessible', 'Medical equipment transport', 'Insurance billing', 'Trained drivers']
  },
  pharmacy: {
    id: 'pharmacy',
    name: 'Pharmacy Deliveries',
    icon: Pill,
    color: '#F59E0B',
    description: 'Secure and timely prescription delivery service',
    features: ['Temperature controlled', 'Secure handling', 'Real-time tracking', 'Prescription verification']
  }
};

// Main App Component
const App = () => {
  const [activeSection, setActiveSection] = useState('serviceSelection'); // 'serviceSelection', 'book', 'tracking', 'payment'
  const [selectedServiceType, setSelectedServiceType] = useState(null);
  const [userProfile, setUserProfile] = useState({
    name: '',
    email: '',
    phone: '',
    serviceType: '',
    preferences: {}
  });
  const [bookingDetails, setBookingDetails] = useState({
    pickup: '',
    destination: '',
    date: '',
    time: '',
    serviceType: '',
    specialRequirements: '',
  });

  // Service Selection Component
  const ServiceSelection = () => {
    const handleServiceSelect = (serviceType) => {
      setSelectedServiceType(serviceType);
      setBookingDetails(prev => ({ ...prev, serviceType: serviceType.name }));
      setUserProfile(prev => ({ ...prev, serviceType: serviceType.id }));
    };

    const handleContinue = () => {
      if (selectedServiceType) {
        setActiveSection('profileSetup');
      }
    };

    return (
      <div className="min-h-screen bg-gray-50 py-12 px-4">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <h1 className="text-4xl font-bold text-gray-900 mb-4">Choose Your Transportation Service</h1>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Select the service that best fits your needs. You can always switch between services later.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
            {Object.values(serviceTypes).map((service) => {
              const IconComponent = service.icon;
              const isSelected = selectedServiceType?.id === service.id;
              
              return (
                <div
                  key={service.id}
                  onClick={() => handleServiceSelect(service)}
                  className={`p-6 rounded-xl border-2 cursor-pointer transition-all duration-300 ${
                    isSelected 
                      ? 'border-blue-500 bg-blue-50 shadow-lg transform scale-105' 
                      : 'border-gray-200 bg-white hover:border-gray-300 hover:shadow-md'
                  }`}
                >
                  <div className="flex items-center mb-4">
                    <div 
                      className="p-3 rounded-lg mr-4"
                      style={{ backgroundColor: service.color + '20', color: service.color }}
                    >
                      <IconComponent className="h-8 w-8" />
                    </div>
                    <h3 className="text-2xl font-semibold text-gray-900">{service.name}</h3>
                  </div>
                  
                  <p className="text-gray-600 mb-4 leading-relaxed">{service.description}</p>
                  
                  <div className="space-y-2">
                    <h4 className="font-medium text-gray-900">Key Features:</h4>
                    <ul className="space-y-1">
                      {service.features.map((feature, index) => (
                        <li key={index} className="flex items-center text-sm text-gray-600">
                          <div className="w-2 h-2 bg-green-500 rounded-full mr-2"></div>
                          {feature}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              );
            })}
          </div>

          {selectedServiceType && (
            <div className="text-center">
              <button
                onClick={handleContinue}
                className="px-8 py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition-colors duration-200"
              >
                Continue with {selectedServiceType.name}
              </button>
            </div>
          )}
        </div>
      </div>
    );
  };

  // Profile Setup Component
  const ProfileSetup = () => {
    const handleInputChange = (e) => {
      const { name, value } = e.target;
      setUserProfile(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = (e) => {
      e.preventDefault();
      // In a real app, this would create the user account
      console.log('User profile created:', userProfile);
      setActiveSection('book');
    };

    return (
      <div className="min-h-screen bg-gray-50 py-12 px-4">
        <div className="max-w-2xl mx-auto">
          <div className="bg-white rounded-xl shadow-lg p-8">
            <div className="text-center mb-8">
              <div className="flex items-center justify-center mb-4">
                {selectedServiceType && React.createElement(selectedServiceType.icon, {
                  className: "h-12 w-12",
                  style: { color: selectedServiceType.color }
                })}
              </div>
              <h2 className="text-3xl font-bold text-gray-900 mb-2">Complete Your Profile</h2>
              <p className="text-gray-600">Set up your account for {selectedServiceType?.name}</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Full Name</label>
                  <input
                    type="text"
                    name="name"
                    value={userProfile.name}
                    onChange={handleInputChange}
                    required
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="John Doe"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Phone Number</label>
                  <input
                    type="tel"
                    name="phone"
                    value={userProfile.phone}
                    onChange={handleInputChange}
                    required
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="+1 (555) 123-4567"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Email Address</label>
                <input
                  type="email"
                  name="email"
                  value={userProfile.email}
                  onChange={handleInputChange}
                  required
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="john.doe@example.com"
                />
              </div>

              <div className="flex justify-between pt-6">
                <button
                  type="button"
                  onClick={() => setActiveSection('serviceSelection')}
                  className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors duration-200"
                >
                  Back
                </button>
                <button
                  type="submit"
                  className="px-8 py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition-colors duration-200"
                >
                  Create Account & Continue
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    );
  };

  // Service Toggle Header
  const ServiceToggleHeader = () => {
    return (
      <div className="bg-white shadow-sm border-b border-gray-200 p-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center space-x-6">
            <h1 className="text-2xl font-bold text-gray-900">TransportPro</h1>
            <div className="flex items-center space-x-4">
              {Object.values(serviceTypes).map((service) => {
                const IconComponent = service.icon;
                const isActive = selectedServiceType?.id === service.id;
                
                return (
                  <button
                    key={service.id}
                    onClick={() => {
                      setSelectedServiceType(service);
                      setBookingDetails(prev => ({ ...prev, serviceType: service.name }));
                    }}
                    className={`flex items-center px-4 py-2 rounded-lg transition-all duration-200 ${
                      isActive 
                        ? 'bg-blue-100 text-blue-700 border-2 border-blue-300' 
                        : 'text-gray-600 hover:bg-gray-100'
                    }`}
                  >
                    <IconComponent className="h-5 w-5 mr-2" />
                    <span className="font-medium">{service.name}</span>
                  </button>
                );
              })}
            </div>
          </div>
          
          <div className="flex items-center space-x-4">
            <span className="text-sm text-gray-600">Welcome, {userProfile.name}</span>
            <button className="text-sm text-blue-600 hover:text-blue-800">Settings</button>
          </div>
        </div>
      </div>
    );
  };

  // Placeholder for map functionality
  const MapDisplay = ({ pickup, destination }) => (
    <div className="w-full h-64 bg-gray-100 rounded-lg flex items-center justify-center text-gray-500 border border-gray-300 relative">
      <div className="text-center">
        <MapPin className="h-12 w-12 mx-auto mb-2 text-gray-400" />
        <p className="text-sm">Interactive Map</p>
        {pickup && destination && (
          <p className="text-xs mt-2">
            Route: <span className="font-semibold">{pickup}</span> → <span className="font-semibold">{destination}</span>
          </p>
        )}
      </div>
    </div>
  );

  // Enhanced Booking Form Component
  const BookingForm = () => {
    const pickupInputRef = useRef(null);
    const destinationInputRef = useRef(null);

    const handleChange = (e) => {
      const { name, value, selectionStart, selectionEnd } = e.target;
      setBookingDetails((prev) => ({ ...prev, [name]: value }));

      setTimeout(() => {
        if (name === 'pickup' && pickupInputRef.current) {
          pickupInputRef.current.focus();
          if (selectionStart !== null && selectionEnd !== null) {
            pickupInputRef.current.setSelectionRange(selectionStart, selectionEnd);
          }
        } else if (name === 'destination' && destinationInputRef.current) {
          destinationInputRef.current.focus();
          if (selectionStart !== null && selectionEnd !== null) {
            destinationInputRef.current.setSelectionRange(selectionStart, selectionEnd);
          }
        }
      }, 0);
    };

    const handleSubmit = (e) => {
      e.preventDefault();
      console.log('Booking details submitted:', bookingDetails);
      setActiveSection('tracking');
    };

    const getServiceSpecificFields = () => {
      if (!selectedServiceType) return null;

      switch (selectedServiceType.id) {
        case 'corporate':
          return (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Meeting/Event Details</label>
                <input
                  type="text"
                  name="specialRequirements"
                  value={bookingDetails.specialRequirements}
                  onChange={handleChange}
                  placeholder="e.g., Board meeting at 10 AM, 5 passengers"
                  className="w-full p-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-400"
                />
              </div>
            </div>
          );
        case 'airport':
          return (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Flight Information</label>
                <input
                  type="text"
                  name="specialRequirements"
                  value={bookingDetails.specialRequirements}
                  onChange={handleChange}
                  placeholder="e.g., Flight AA123, Terminal 2, 2 bags"
                  className="w-full p-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-400"
                />
              </div>
            </div>
          );
        case 'nemt':
          return (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Medical Requirements</label>
                <textarea
                  name="specialRequirements"
                  value={bookingDetails.specialRequirements}
                  onChange={handleChange}
                  placeholder="e.g., Wheelchair accessible, oxygen tank, mobility assistance needed"
                  rows={3}
                  className="w-full p-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-400"
                />
              </div>
            </div>
          );
        case 'pharmacy':
          return (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Delivery Instructions</label>
                <input
                  type="text"
                  name="specialRequirements"
                  value={bookingDetails.specialRequirements}
                  onChange={handleChange}
                  placeholder="e.g., Refrigerated medication, deliver to front desk"
                  className="w-full p-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-400"
                />
              </div>
            </div>
          );
        default:
          return null;
      }
    };

    return (
      <div className="max-w-4xl mx-auto p-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-2xl font-bold mb-6 text-center text-gray-800">
              Book Your {selectedServiceType?.name}
            </h2>

            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="pickup" className="block text-sm font-medium text-gray-700 mb-1">
                    <MapPin className="inline-block w-4 h-4 mr-1 text-gray-500" />Pick-up Location
                  </label>
                  <input
                    type="text"
                    id="pickup"
                    name="pickup"
                    value={bookingDetails.pickup}
                    onChange={handleChange}
                    placeholder="e.g., 123 Main St, City"
                    required
                    ref={pickupInputRef}
                    className="w-full p-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-400 focus:border-transparent transition duration-200"
                  />
                </div>
                <div>
                  <label htmlFor="destination" className="block text-sm font-medium text-gray-700 mb-1">
                    <MapPin className="inline-block w-4 h-4 mr-1 text-gray-500" />Destination
                  </label>
                  <input
                    type="text"
                    id="destination"
                    name="destination"
                    value={bookingDetails.destination}
                    onChange={handleChange}
                    placeholder="e.g., 456 Oak Ave, City"
                    required
                    ref={destinationInputRef}
                    className="w-full p-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-400 focus:border-transparent transition duration-200"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="date" className="block text-sm font-medium text-gray-700 mb-1">
                    <Calendar className="inline-block w-4 h-4 mr-1 text-gray-500" />Date
                  </label>
                  <input
                    type="date"
                    id="date"
                    name="date"
                    value={bookingDetails.date}
                    onChange={handleChange}
                    required
                    className="w-full p-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-400 focus:border-transparent transition duration-200"
                  />
                </div>
                <div>
                  <label htmlFor="time" className="block text-sm font-medium text-gray-700 mb-1">
                    <Clock className="inline-block w-4 h-4 mr-1 text-gray-500" />Time
                  </label>
                  <input
                    type="time"
                    id="time"
                    name="time"
                    value={bookingDetails.time}
                    onChange={handleChange}
                    required
                    className="w-full p-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-400 focus:border-transparent transition duration-200"
                  />
                </div>
              </div>

              {getServiceSpecificFields()}

              <button
                type="submit"
                className="w-full py-3 px-6 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition-colors duration-200 flex items-center justify-center"
              >
                <Car className="w-5 h-5 mr-2" />
                Book {selectedServiceType?.name}
              </button>
            </form>
          </div>

          <div className="bg-white rounded-lg shadow-md p-6">
            <h3 className="text-xl font-semibold mb-4 text-gray-800">Route Preview</h3>
            <MapDisplay pickup={bookingDetails.pickup} destination={bookingDetails.destination} />
            
            {selectedServiceType && (
              <div className="mt-6 p-4 bg-gray-50 rounded-lg">
                <h4 className="font-semibold text-gray-800 mb-2">Service Benefits:</h4>
                <ul className="space-y-1 text-sm text-gray-600">
                  {selectedServiceType.features.map((feature, index) => (
                    <li key={index} className="flex items-center">
                      <div className="w-2 h-2 bg-green-500 rounded-full mr-2"></div>
                      {feature}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  };

  // Simple tracking component
  const TrackingSection = () => (
    <div className="max-w-4xl mx-auto p-6">
      <div className="bg-white rounded-lg shadow-md p-6 text-center">
        <h2 className="text-2xl font-bold mb-4 text-gray-800">Booking Confirmed!</h2>
        <p className="text-gray-600 mb-4">Your {selectedServiceType?.name} has been booked successfully.</p>
        <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-4">
          <p className="text-green-800 font-semibold">Booking ID: #TRP-{Math.random().toString(36).substr(2, 9).toUpperCase()}</p>
        </div>
        <button
          onClick={() => setActiveSection('book')}
          className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors duration-200"
        >
          Book Another Ride
        </button>
      </div>
    </div>
  );

  // Main render logic
  if (activeSection === 'serviceSelection') {
    return <ServiceSelection />;
  }

  if (activeSection === 'profileSetup') {
    return <ProfileSetup />;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <ServiceToggleHeader />
      <div className="pt-4">
        {activeSection === 'book' && <BookingForm />}
        {activeSection === 'tracking' && <TrackingSection />}
      </div>
    </div>
  );
};

export default App;
