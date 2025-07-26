import React, { useState, useEffect, useRef } from 'react';
import { MapPin, Calendar, Clock, Car, CreditCard, Briefcase, Plane, PlusCircle } from 'lucide-react';

// Define the color palette based on a professional corporate transportation aesthetic
const colors = {
  primaryDark: '#2A2B2A', // Dark grey/black for backgrounds and text
  secondaryAccent: '#5E4955', // Eggplant, a subtle accent
  lightBackground: '#F5F5F5', // Light neutral for main backgrounds
  textColor: '#333333', // Dark grey for general text
  callToAction: '#272938', // Professional dark blue for buttons and highlights
  white: '#FFFFFF',
  grayText: '#6B7280', // Tailwind's gray-500 for secondary text
};

// Interactive Map with Routing
const MapDisplay = ({ pickup, destination }) => {
  const mapRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const [routeInfo, setRouteInfo] = useState({ distance: '', duration: '' });

  useEffect(() => {
    if (!mapRef.current || mapInstanceRef.current) return;

    // Initialize map
    const map = L.map(mapRef.current).setView([40.7128, -74.0060], 12); // Default to NYC

    // Add OpenStreetMap tiles
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap contributors'
    }).addTo(map);

    mapInstanceRef.current = map;

    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    if (!mapInstanceRef.current || !pickup || !destination) return;

    const geocodeAndRoute = async () => {
      try {
        // Geocode pickup location
        const pickupResponse = await fetch(
          `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(pickup)}&limit=1`
        );
        const pickupData = await pickupResponse.json();

        // Geocode destination location
        const destResponse = await fetch(
          `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(destination)}&limit=1`
        );
        const destData = await destResponse.json();

        if (pickupData.length === 0 || destData.length === 0) {
          console.error('Could not geocode one or both addresses');
          return;
        }

        const pickupLat = parseFloat(pickupData[0].lat);
        const pickupLon = parseFloat(pickupData[0].lon);
        const destLat = parseFloat(destData[0].lat);
        const destLon = parseFloat(destData[0].lon);

        // Clear existing markers and routes
        mapInstanceRef.current.eachLayer((layer) => {
          if (layer instanceof L.Marker || layer instanceof L.Polyline) {
            mapInstanceRef.current.removeLayer(layer);
          }
        });

        // Add markers
        const pickupMarker = L.marker([pickupLat, pickupLon])
          .addTo(mapInstanceRef.current)
          .bindPopup(`<b>Pickup:</b> ${pickup}`);

        const destMarker = L.marker([destLat, destLon])
          .addTo(mapInstanceRef.current)
          .bindPopup(`<b>Destination:</b> ${destination}`);

        // Get route from OSRM
        const routeResponse = await fetch(
          `https://router.project-osrm.org/route/v1/driving/${pickupLon},${pickupLat};${destLon},${destLat}?overview=full&geometries=geojson`
        );
        const routeData = await routeResponse.json();

        if (routeData.routes && routeData.routes.length > 0) {
          const route = routeData.routes[0];
          const coordinates = route.geometry.coordinates.map(coord => [coord[1], coord[0]]);

          // Add route polyline
          L.polyline(coordinates, { color: '#3B82F6', weight: 4, opacity: 0.8 })
            .addTo(mapInstanceRef.current);

          // Update route info
          const distance = (route.distance / 1000).toFixed(1); // Convert to km
          const duration = Math.round(route.duration / 60); // Convert to minutes
          setRouteInfo({
            distance: `${distance} km`,
            duration: `${duration} min`
          });

          // Fit map to show entire route
          const bounds = L.latLngBounds(coordinates);
          mapInstanceRef.current.fitBounds(bounds, { padding: [20, 20] });
        }
      } catch (error) {
        console.error('Error creating route:', error);
      }
    };

    geocodeAndRoute();
  }, [pickup, destination]);

  return (
    <div className="w-full">
      <div 
        ref={mapRef} 
        className="w-full h-64 rounded-lg border border-gray-300 shadow-inner"
        style={{ zIndex: 1 }}
      />
      {pickup && destination && (
        <div className="mt-4 p-3 bg-blue-50 rounded-lg border border-blue-200">
          <div className="flex justify-between items-center text-sm">
            <div>
              <span className="font-semibold text-blue-800">Route:</span>
              <span className="text-blue-600 ml-2">{pickup} → {destination}</span>
            </div>
            {routeInfo.distance && (
              <div className="text-blue-600">
                <span className="font-semibold">{routeInfo.distance}</span> • <span className="font-semibold">{routeInfo.duration}</span>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

// Booking Form Component
const BookingForm = ({ bookingDetails, setBookingDetails, setActiveSection, currentAccountType }) => {
    const handleChange = (e) => {
      const { name, value } = e.target;
      setBookingDetails((prev) => ({ ...prev, [name]: value }));
    };

    const handleServiceTypeChange = (type) => {
      setBookingDetails((prev) => ({ ...prev, serviceType: type }));
    };

    const handleSubmit = (e) => {
      e.preventDefault();
      // In a real app, this would send booking data to a backend
      console.log('Booking details submitted:', bookingDetails);
      setActiveSection('tracking'); // Move to tracking after booking
    };

    return (
      <form onSubmit={handleSubmit} className="p-6 bg-white rounded-lg shadow-md">
        <h2 className="text-2xl font-bold mb-6 text-center" style={{ color: colors.textColor }}>Book Your Ride</h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          <div>
            <label htmlFor="pickup" className="block text-sm font-medium text-gray-700 mb-1">
              <MapPin className="inline-block w-4 h-4 mr-1 text-gray-500" />
              {currentAccountType === 'Pharmacy Deliveries' ? 'Pharmacy Location' : 'Pickup Location'}
            </label>
            <input
              key="pickup-input"
              type="text"
              id="pickup"
              name="pickup"
              value={bookingDetails.pickup}
              onChange={handleChange}
              placeholder={currentAccountType === 'Pharmacy Deliveries' ? 'Enter pharmacy address' : 'Enter pickup address'}
              required
              className="w-full p-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-400 focus:border-transparent transition duration-200"
            />
          </div>

          <div>
            <label htmlFor="destination" className="block text-sm font-medium text-gray-700 mb-1">
              <MapPin className="inline-block w-4 h-4 mr-1 text-gray-500" />
              {currentAccountType === 'Pharmacy Deliveries' ? 'Delivery Address' : 'Destination'}
            </label>
            <input
              key="destination-input"
              type="text"
              id="destination"
              name="destination"
              value={bookingDetails.destination}
              onChange={handleChange}
              placeholder={currentAccountType === 'Pharmacy Deliveries' ? 'Enter delivery address' : 'Enter destination address'}
              required
              className="w-full p-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-400 focus:border-transparent transition duration-200"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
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

        <div className="mb-6">
          <label htmlFor="serviceType" className="block text-sm font-medium text-gray-700 mb-2">
            <Car className="inline-block w-4 h-4 mr-1 text-gray-500" />Service Type
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <button
              type="button"
              onClick={() => handleServiceTypeChange('Corporate Transport')}
              className={`flex flex-col items-center justify-center p-4 rounded-lg border-2 ${
                bookingDetails.serviceType === 'Corporate Transport' ? 'border-blue-500 bg-blue-50' : 'border-gray-300 bg-white'
              } hover:border-blue-400 transition duration-200`}
            >
              <Briefcase className="w-6 h-6 mb-2" style={{ color: colors.callToAction }} />
              <span className="text-sm font-medium text-center" style={{ color: colors.textColor }}>Corporate Transport</span>
              <p className="text-xs text-gray-500 text-center">Professional rides in and around the city.</p>
            </button>
            <button
              type="button"
              onClick={() => handleServiceTypeChange('Airport')}
              className={`flex flex-col items-center justify-center p-4 rounded-lg border-2 ${
                bookingDetails.serviceType === 'Airport' ? 'border-blue-500 bg-blue-50' : 'border-gray-300 bg-white'
              } hover:border-blue-400 transition duration-200`}
            >
              <Plane className="w-6 h-6 mb-2" style={{ color: colors.callToAction }} />
              <span className="text-sm font-medium text-center" style={{ color: colors.textColor }}>Airport</span>
              <p className="text-xs text-gray-500 text-center">Get to the airport on time for your flights.</p>
            </button>
            <button
              type="button"
              onClick={() => handleServiceTypeChange('NEMT')}
              className={`flex flex-col items-center justify-center p-4 rounded-lg border-2 ${
                bookingDetails.serviceType === 'NEMT' ? 'border-blue-500 bg-blue-50' : 'border-gray-300 bg-white'
              } hover:border-blue-400 transition duration-200`}
            >
              <PlusCircle className="w-6 h-6 mb-2" style={{ color: colors.callToAction }} />
              <span className="text-sm font-medium text-center" style={{ color: colors.textColor }}>NEMT</span>
              <p className="text-xs text-gray-500 text-center">Non-Emergency Medical Transportation.</p>
            </button>
          </div>
        </div>

        <button
          type="submit"
          className="w-full py-3 px-6 rounded-md text-white font-semibold shadow-lg hover:shadow-xl transition duration-300"
          style={{ backgroundColor: colors.callToAction }}
        >
          Book Ride
        </button>
      </form>
    );
};

// Tracking Display Component
const TrackingDisplay = ({ bookingDetails, setActiveSection }) => {
    // Mock tracking data
    const [driverStatus, setDriverStatus] = useState('On the way');
    const [eta, setEta] = useState('Est. arrival 11:30 AM');

    useEffect(() => {
      // Simulate real-time updates
      const timer = setTimeout(() => {
        // In a real app, this would fetch live data
        // For demo, we'll just show a static message
      }, 5000);
      return () => clearTimeout(timer);
    }, []);

    return (
      <div className="p-6 bg-white rounded-lg shadow-md text-center">
        <h2 className="text-2xl font-bold mb-6" style={{ color: colors.textColor }}>Tracking Your Ride</h2>
        <MapDisplay pickup={bookingDetails.pickup} destination={bookingDetails.destination} />
        <div className="mt-6 text-lg font-medium" style={{ color: colors.textColor }}>
          Driver Status: <span className="font-semibold" style={{ color: colors.callToAction }}>{driverStatus}</span>
        </div>
        <div className="text-md text-gray-600 mb-6">{eta}</div>
        <button
          onClick={() => setActiveSection('payment')}
          className="w-full py-3 px-6 rounded-md text-white font-semibold shadow-lg hover:shadow-xl transition duration-300"
          style={{ backgroundColor: colors.callToAction }}
        >
          Proceed to Payment
        </button>
      </div>
    );
};

// Payment Form Component
const PaymentForm = ({ setActiveSection }) => {
    const [paymentDetails, setPaymentDetails] = useState({
      cardNumber: '',
      expiry: '',
      cvc: '',
    });
    const [paymentStatus, setPaymentStatus] = useState('');

    const handleChange = (e) => {
      const { name, value } = e.target;
      setPaymentDetails((prev) => ({ ...prev, [name]: value }));
    };

    const handlePayment = (e) => {
      e.preventDefault();
      // Simulate payment processing
      setPaymentStatus('Processing payment...');
      setTimeout(() => {
        setPaymentStatus('Payment successful!');
        // In a real app, clear form or navigate to confirmation
        // For now, just reset for demo
        setPaymentDetails({ cardNumber: '', expiry: '', cvc: '' });
      }, 2000);
    };

    return (
      <div className="p-6 bg-white rounded-lg shadow-md">
        <h2 className="text-2xl font-bold mb-6 text-center" style={{ color: colors.textColor }}>Payment</h2>
        <form onSubmit={handlePayment}>
          <div className="mb-4">
            <label htmlFor="cardNumber" className="block text-sm font-medium text-gray-700 mb-1">
              <CreditCard className="inline-block w-4 h-4 mr-1 text-gray-500" />Card Number
            </label>
            <input
              type="text"
              id="cardNumber"
              name="cardNumber"
              value={paymentDetails.cardNumber}
              onChange={handleChange}
              placeholder="•••• •••• •••• ••••"
              required
              className="w-full p-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-400 focus:border-transparent transition duration-200"
            />
          </div>
          <div className="grid grid-cols-2 gap-4 mb-6">
            <div>
              <label htmlFor="expiry" className="block text-sm font-medium text-gray-700 mb-1">
                MM/YY
              </label>
              <input
                type="text"
                id="expiry"
                name="expiry"
                value={paymentDetails.expiry}
                onChange={handleChange}
                placeholder="MM/YY"
                required
                className="w-full p-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-400 focus:border-transparent transition duration-200"
              />
            </div>
            <div>
              <label htmlFor="cvc" className="block text-sm font-medium text-gray-700 mb-1">
                CVC
              </label>
              <input
                type="text"
                id="cvc"
                name="cvc"
                value={paymentDetails.cvc}
                onChange={handleChange}
                placeholder="•••"
                required
                className="w-full p-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-400 focus:border-transparent transition duration-200"
              />
            </div>
          </div>
          <button
            type="submit"
            className="w-full py-3 px-6 rounded-md text-white font-semibold shadow-lg hover:shadow-xl transition duration-300"
            style={{ backgroundColor: colors.callToAction }}
          >
            Pay $25.00
          </button>
        </form>
        {paymentStatus && (
          <p className="mt-4 text-center font-medium" style={{ color: paymentStatus.includes('successful') ? 'green' : 'red' }}>
            {paymentStatus}
          </p>
        )}
        <button
          onClick={() => setActiveSection('book')}
          className="mt-4 w-full py-2 px-4 rounded-md text-sm font-medium border border-gray-300 hover:bg-gray-100 transition duration-200"
          style={{ color: colors.textColor }}
        >
          Back to Booking
        </button>
      </div>
    );
};

// Main App Component
const App = () => {
  const [activeSection, setActiveSection] = useState('book'); // 'book', 'tracking', 'payment'
  const [bookingDetails, setBookingDetails] = useState({
    pickup: '',
    destination: '',
    date: '',
    time: '',
    serviceType: 'Corporate Transport',
  });
  const [currentAccountType, setCurrentAccountType] = useState('Corporate Transport');

  const handleAccountTypeSwitch = (type) => {
    setCurrentAccountType(type);
  };

  return (
    <div className="min-h-screen flex flex-col items-center p-4" style={{ backgroundColor: colors.lightBackground, fontFamily: 'Inter, sans-serif' }}>
      {/* Account Type Selector */}
      <div className="bg-white border-b border-gray-200 w-full max-w-4xl rounded-lg shadow-md mb-8">
        <div className="px-4 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <span className="text-sm font-medium text-gray-700">Service Type:</span>
              <div className="flex space-x-2">
                {['Corporate Transport', 'Airport Transport', 'NEMT', 'Pharmacy Deliveries'].map((type) => (
                  <button
                    key={type}
                    onClick={() => handleAccountTypeSwitch(type)}
                    className={`px-3 py-1 rounded-full text-sm font-medium transition ${
                      currentAccountType === type
                        ? 'text-white'
                        : 'text-gray-600 hover:text-gray-900 bg-gray-100 hover:bg-gray-200'
                    }`}
                    style={{
                      backgroundColor: currentAccountType === type ? colors.callToAction : undefined,
                    }}
                  >
                    {type}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Header */}
      <header className="w-full max-w-4xl bg-white rounded-lg shadow-md p-4 mb-8 flex flex-col sm:flex-row sm:justify-between items-center">
        <div className="flex justify-center sm:justify-start items-center mb-4 sm:mb-0 w-full sm:w-auto h-20 sm:h-24"> {/* Logo container with explicit height */}
          {/* User's SVG Logo */}
          <div className="w-full h-full flex items-center justify-center"> {/* SVG wrapper, w-full h-full to fill parent */}
            <svg width="100%" height="100%" viewBox="15 80 185 105" version="1.1" id="svg1" xmlns="http://www.w3.org/2000/svg" xmlnsXlink="http://www.w3.org/1999/xlink" preserveAspectRatio="xMidYMid meet">
              <defs id="defs1" />
              <g id="layer1">
                <path id="path149" style={{fill:'#2e2e2e',fillOpacity:1,fillRule:'evenodd',strokeWidth:3.09847,paintOrder:'stroke markers fill'}} d="M 27.6682,81.297834 15.598067,92.53133 27.6682,103.79658 V 99.296827 H 59.585331 L 27.557768,124.0456 v 3.74984 13.49925 h 49.497558 v 15.15387 h -4.499751 l 11.826023,14.84456 10.672686,-14.84456 H 90.554578 V 99.256203 c 1.066747,0.09962 5.216278,-0.535992 9.077885,1.627427 4.448997,2.4925 7.417627,7.29224 7.417567,12.75678 -0.0354,7.64144 -5.81874,13.61242 -13.437715,14.19824 v 13.52041 c 15.039405,-0.52111 26.859695,-12.67022 26.888035,-27.71865 1e-4,-10.37715 -5.65169,-19.434307 -14.04486,-24.261236 C 99.874423,85.594396 93.566323,85.797566 89.968648,85.797579 H 77.368057 77.055326 27.6682 Z m -0.875826,10.542519 h 0.765652 64.215973 c 11.668481,0 18.378501,4.568333 21.558281,10.580287 3.17978,6.01198 2.89379,13.3186 1.06951,18.91573 -2.30775,7.08032 -7.75311,12.09174 -15.780493,13.54102 l -0.135597,0.0247 v -1.55963 c 7.46934,-1.39296 12.31692,-5.90378 14.46063,-12.48067 1.71581,-5.26429 1.95243,-12.20582 -0.96683,-17.7252 -2.91921,-5.519376 -8.92918,-9.765998 -20.205501,-9.765998 h -6.83498 v 67.321728 0.10272 H 83.4089 v -0.10272 -25.75534 H 31.715872 v -7.28537 L 75.26622,93.370542 H 27.558026 26.792435 Z m 50.948762,1.530151 -44.493994,35.024066 v 5.01104 H 83.4089 V 93.370504 Z m -0.68581,9.170306 v 25.25463 H 44.691258 Z" />
                <path style={{fontWeight:900,fontSize:31.8527,lineHeight:'5.79e-06',fontFamily:'AkzidenzGrotesk',fontSpecification:'AkzidenzGrotesk Heavy',textAlign:'center',letterSpacing:0.0398159,textAnchor:'middle',fill:'#2e2e2e',fillOpacity:1,strokeWidth:0.365284}} d="m 188.7543,172.11863 h 3.15605 l 4.5412,7.97779 h 0.0351 v -7.97779 h 2.84044 v 12.48393 h -3.12098 l -4.57627,-7.85506 h -0.035 v 7.85506 h -2.84045 z" id="path150" />
                <path style={{fontWeight:900,fontSize:31.8527,lineHeight:'5.79e-06',fontFamily:'AkzidenzGrotesk',fontSpecification:'AkzidenzGrotesk Heavy',textAlign:'center',letterSpacing:0.0398159,textAnchor:'middle',fill:'#2e2e2e',fillOpacity:1,strokeWidth:0.365284}} d="m 183.7353,178.36059 c 0,-0.49094 -0.0584,-0.97019 -0.17534,-1.43775 -0.11688,-0.47925 -0.30391,-0.9059 -0.56107,-1.27996 -0.24546,-0.37404 -0.57276,-0.67212 -0.98188,-0.8942 -0.40912,-0.23379 -0.90006,-0.35068 -1.47282,-0.35068 -0.45587,0 -0.88253,0.076 -1.27995,0.22793 -0.38574,0.15196 -0.71888,0.38574 -0.99942,0.70135 -0.28054,0.3156 -0.50263,0.72472 -0.66628,1.22735 -0.16365,0.50263 -0.24547,1.10462 -0.24547,1.80596 0,0.45588 0.0467,0.91759 0.14027,1.38516 0.1052,0.46756 0.28054,0.89421 0.52601,1.27995 0.24547,0.38574 0.57276,0.70135 0.98188,0.94682 0.40912,0.23378 0.92343,0.35066 1.54296,0.35066 0.57276,0 1.0637,-0.11688 1.47282,-0.35066 0.40912,-0.23379 0.73642,-0.5377 0.98188,-0.91175 0.25716,-0.37405 0.44419,-0.79486 0.56107,-1.26242 0.1169,-0.47926 0.17534,-0.95851 0.17534,-1.43776 z m 3.12098,0 c 0,0.87668 -0.14611,1.71245 -0.43834,2.50731 -0.28053,0.79486 -0.68965,1.4962 -1.22735,2.10403 -0.53769,0.60783 -1.19813,1.09293 -1.98129,1.4553 -0.78317,0.35066 -1.67154,0.526 -2.66511,0.526 -0.99357,0 -1.88194,-0.17534 -2.66511,-0.526 -0.78316,-0.36237 -1.4436,-0.84747 -1.9813,-1.4553 -0.53769,-0.60783 -0.95266,-1.30917 -1.24488,-2.10403 -0.28054,-0.79486 -0.42081,-1.63063 -0.42081,-2.50731 0,-0.87668 0.14027,-1.71245 0.42081,-2.5073 0.29222,-0.79486 0.70719,-1.4962 1.24488,-2.10404 0.5377,-0.60783 1.19814,-1.08708 1.9813,-1.43775 0.78317,-0.36236 1.67154,-0.54354 2.66511,-0.54354 0.99357,0 1.88194,0.18118 2.66511,0.54354 0.78316,0.35067 1.4436,0.82992 1.98129,1.43775 0.5377,0.60784 0.94682,1.30918 1.22735,2.10404 0.29222,0.79485 0.43834,1.63062 0.43834,2.5073 z" id="path151" />
                <path style={{fontWeight:900,fontSize:31.8527,lineHeight:'5.79e-06',fontFamily:'AkzidenzGrotesk',fontSpecification:'AkzidenzGrotesk Heavy',textAlign:'center',letterSpacing:0.0398159,textAnchor:'middle',fill:'#2e2e2e',fillOpacity:1,strokeWidth:0.365284}} d="m 169.2131,172.11863 h 3.12098 v 12.48393 h -3.12098 z" id="path152" />
                <path style={{fontWeight:900,fontSize:31.8527,lineHeight:'5.79e-06',fontFamily:'AkzidenzGrotesk',fontSpecification:'AkzidenzGrotesk Heavy',textAlign:'center',letterSpacing:0.0398159,textAnchor:'middle',fill:'#2e2e2e',fillOpacity:1,strokeWidth:0.365284}} d="m 158.12749,172.11863 h 9.64348 v 2.41964 h -3.26125 v 10.06429 h -3.12098 v -10.06429 h -3.26125 z" id="path153" />
                <path style={{fontWeight:900,fontSize:31.8527,lineHeight:'5.79e-06',fontFamily:'AkzidenzGrotesk',fontSpecification:'AkzidenzGrotesk Heavy',textAlign:'center',letterSpacing:0.0398159,textAnchor:'middle',fill:'#2e2e2e',fillOpacity:1,strokeWidth:0.365284}} d="m 151.19732,172.11863 h 3.22618 l 4.71654,12.48393 h-3.34891 l -0.63122,-1.96377 h -4.61134 l -0.6312,1.96377 h -3.33139 z m 3.20864,8.20572 -1.54295,-5.15488 h -0.035 l -1.54296,5.15488 z" id="path154" />
                <path style={{fontWeight:900,fontSize:31.8527,lineHeight:'5.79e-06',fontFamily:'AkzidenzGrotesk',fontSpecification:'AkzidenzGrotesk Heavy',textAlign:'center',letterSpacing:0.0398159,textAnchor:'middle',fill:'#2e2e2e',fillOpacity:1,strokeWidth:0.365284}} d="m 137.95506,172.11863 h 9.64348 v 2.41964 h -3.26124 v 10.06429 h -3.12099 v -10.06429 h -3.26125 z" id="path155" />
                <path style={{fontWeight:900,fontSize:31.8527,lineHeight:'5.79e-06',fontFamily:'AkzidenzGrotesk',fontSpecification:'AkzidenzGrotesk Heavy',textAlign:'center',letterSpacing:0.0398159,textAnchor:'middle',fill:'#2e2e2e',fillOpacity:1,strokeWidth:0.365284}} d="m 129.70989,177.79952 h 2.85797 c 0.50263,-0.0117 0.9059,-0.14613 1.20982,-0.40328 0.30391,-0.26885 0.45587,-0.6955 0.45587,-1.27995 0,-0.58446 -0.15196,-1.00526 -0.45587,-1.26242 -0.30392,-0.26885 -0.70719,-0.40911 -1.20982,-0.4208 h -2.85797 z m -3.12099,-5.68089 h 6.24196 c 1.40269,0 2.50730,0.33314 3.31386,0.99941 0.80654,0.66628 1.20981,1.70077 1.20981,3.10345 0,0.80655 -0.23378,1.51374 -0.70134,2.12157 -0.46756,0.59614 -1.09293,1.0111 -1.87610,1.24489 l 2.85798,5.01461 h -3.48919 l -2.4547,-4.48861 h -1.98129 v 4.48861 h -3.12099 z" id="path156" />
                <path style={{fontWeight:900,fontSize:31.8527,lineHeight:'5.79e-06',fontFamily:'AkzidenzGrotesk',fontSpecification:'AkzidenzGrotesk Heavy',textAlign:'center',letterSpacing:0.0398159,textAnchor:'middle',fill:'#2e2e2e',fillOpacity:1,strokeWidth:0.365284}} d="m 121.74374,178.36059 c 0,-0.49094 -0.0584,-0.97019 -0.17533,-1.43775 -0.11689,-0.47925 -0.30392,-0.9059 -0.56107,-1.27996 -0.24548,-0.37404 -0.57277,-0.67212 -0.98189,-0.8942 -0.40912,-0.23379 -0.90006,-0.35068 -1.47282,-0.35068 -0.45587,0 -0.88253,0.076 -1.27996,0.22793 -0.38573,0.15196 -0.71887,0.38574 -0.99941,0.70135 -0.28054,0.3156 -0.50262,0.72472 -0.66628,1.22735 -0.16364,0.50263 -0.24546,1.10462 -0.24546,1.80596 0,0.45588 0.0467,0.91759 0.14026,1.38516 0.1052,0.46756 0.28054,0.89421 0.52601,1.27995 0.24547,0.38574 0.57276,0.70135 0.98188,0.94682 0.40912,0.23378 0.92344,0.35066 1.54296,0.35066 0.57276,0 1.0637,-0.11688 1.47282,-0.35066 0.40912,-0.23379 0.73641,-0.5377 0.98189,-0.91175 0.25715,-0.37405 0.44418,-0.79486 0.56107,-1.26242 0.11689,-0.47926 0.17533,-0.95851 0.17533,-1.43776 z m 3.12099,0 c 0,0.87668 -0.14612,1.71245 -0.43834,2.50731 -0.28054,0.79486 -0.68966,1.4962 -1.22735,2.10403 -0.5377,0.60783 -1.19814,1.09293 -1.9813,1.4553 -0.78317,0.35066 -1.67154,0.526 -2.66511,0.526 -0.99357,0 -1.88195,-0.17534 -2.66511,-0.526 -0.78316,-0.36237 -1.4436,-0.84747 -1.98129,-1.4553 -0.5377,-0.60783 -0.95266,-1.30917 -1.24489,-2.10403 -0.28054,-0.79486 -0.42081,-1.63063 -0.42081,-2.50731 0,-0.87668 0.14027,-1.71245 0.42081,-2.5073 0.29223,-0.79486 0.70719,-1.4962 1.24489,-2.10404 0.53769,-0.60783 1.19813,-1.08708 1.98129,-1.43775 0.78316,-0.36236 1.67154,-0.54354 2.66511,-0.54354 0.99357,0 1.88194,0.18118 2.66511,0.54354 0.78316,0.35067 1.4436,0.82992 1.9813,1.43775 0.53769,0.60784 0.94681,1.30918 1.22735,2.10404 0.29222,0.79485 0.43834,1.63062 0.43834,2.5073 z" id="path157" />
                <path style={{fontWeight:900,fontSize:31.8527,lineHeight:'5.79e-06',fontFamily:'AkzidenzGrotesk',fontSpecification:'AkzidenzGrotesk Heavy',textAlign:'center',letterSpacing:0.0398159,textAnchor:'middle',fill:'#2e2e2e',fillOpacity:1,strokeWidth:0.365284}} d="m 103.53947,178.25539 h 2.63004 c 0.35067,0 0.64875,-0.0526 0.89422,-0.1578 0.24547,-0.1052 0.44418,-0.24547 0.59614,-0.4208 0.15195,-0.17534 0.263,-0.37406 0.33314,-0.59615 0.0701,-0.23379 0.1052,-0.47341 0.1052,-0.71888 0,-0.63121 -0.1578,-1.11046 -0.47341,-1.43775 -0.3156,-0.3273 -0.82992,-0.49094 -1.54296,-0.49094 h -2.54237 z m -3.12098,-6.13676 h 6.18936 c 0.84162,0 1.55465,0.10521 2.13911,0.3156 0.58445,0.21041 1.05785,0.50263 1.42021,0.87668 0.37405,0.37406 0.64291,0.81824 0.80655,1.33256 0.16365,0.51432 0.24547,1.08124 0.24547,1.70076 0,0.42081 -0.0701,0.87668 -0.2104,1.36762 -0.14027,0.49094 -0.40328,0.94682 -0.78902,1.36762 -0.38574,0.42081 -0.91759,0.77732 -1.59555,1.06955 -0.67796,0.28054 -1.54881,0.42081 -2.61251,0.42081 h -2.43717 v 4.03273 h -3.15605 z" id="path158" />
                <path style={{fontWeight:900,fontSize:31.8527,lineHeight:'5.79e-06',fontFamily:'AkzidenzGrotesk',fontSpecification:'AkzidenzGrotesk Heavy',textAlign:'center',letterSpacing:0.0398159,textAnchor:'middle',fill:'#2e2e2e',fillOpacity:1,strokeWidth:0.365284}} d="m 91.695386,178.25539 h 2.630045 c 0.350667,0 0.648744,-0.0526 0.894217,-0.1578 0.245467,-0.1052 0.444182,-0.24547 0.596139,-0.4208 0.151952,-0.17534 0.263004,-0.37406 0.33314,-0.59615 0.07013,-0.23379 0.105205,-0.47341 0.105205,-0.71888 0,-0.63121 -0.15781,-1.11046 -0.473413,-1.43775 -0.315604,-0.3273 -0.829923,-0.49094 -1.542956,-0.49094 h -2.542377 z m -3.120979,-6.13676 h 6.189364 c 0.841612,0 1.55465,0.10521 2.139105,0.3156 0.584444,0.21041 1.057858,0.50263 1.420219,0.87668 0.374046,0.37406 0.642902,0.81824 0.806543,1.33256 0.163647,0.51432 0.245473,1.08124 0.245473,1.70076 0,0.42081 -0.07014,0.87668 -0.210409,1.36762 -0.140268,0.49094 -0.403272,0.94682 -0.789012,1.36762 -0.38574,0.42081 -0.91759,0.77732 -1.595555,1.06955 -0.677966,0.28054 -1.548803,0.42081 -2.612503,0.42081 h -2.437177 v 4.03273 h -3.156048 z" id="path159" />
                <path style={{fontWeight:900,fontSize:31.8527,lineHeight:'5.79e-06',fontFamily:'AkzidenzGrotesk',fontSpecification:'AkzidenzGrotesk Heavy',textAlign:'center',letterSpacing:0.0398159,textAnchor:'middle',fill:'#2e2e2e',fillOpacity:1,strokeWidth:0.365284}} d="m 82.838043,172.11863 h 3.120979 v 12.48393 h -3.120979 z" id="path160" />
                <path style={{fontWeight:900,fontSize:31.8527,lineHeight:'5.79e-06',fontFamily:'AkzidenzGrotesk',fontSpecification:'AkzidenzGrotesk Heavy',textAlign:'center',letterSpacing:0.0398159,textAnchor:'middle',fill:'#2e2e2e',fillOpacity:1,strokeWidth:0.365284}} d="m 80.940036,182.18292 v 2.41964 H 70.227005 v -2.33198 l 6.943308,-7.73231 h -6.943349 v -2.41964 h 10.74814 v 2.43717 l -6.855639,7.62712 z" id="path161" />
                <path id="path162" style={{fontWeight:'bold',fontSize:58.0571,lineHeight:'5.79e-06',fontFamily:'BD Lifeless Grotesk',fontSpecification:'BD Lifeless Grotesk Bold',textAlign:'center',letterSpacing:0.0725714,textAnchor:'middle',fill:'#2e2e2e',fillOpacity:1,strokeWidth:0.11342}} d="m 22.377502,133.93974 c -2.095641,0 -3.801485,1.70589 -3.801485,3.80161 0,2.09576 1.705844,3.80168 3.801485,3.80168 2.095825,0 3.801911,-1.70595 3.801911,-3.80168 0,-2.09572 -1.706086,-3.80161 -3.801911,-3.80161 z m 0,0.65642 c 1.741031,0 3.145477,1.4042 3.145477,3.14519 0,1.74099 -1.404446,3.14527 -3.145477,3.14527 -1.740881,0 -3.145232,-1.40428 -3.145232,-3.14527 0,-1.74099 1.404351,-3.14519 3.145232,-3.14519 z m -1.624947,1.23974 v 3.81094 h 0.925558 V 138.215 h 0.560782 l 0.811139,1.43184 h 0.952739 l -0.89832,-1.57881 c 0.500829,-0.10337 0.740396,-0.55529 0.740396,-1.02349 0,-0.72408 -0.549891,-1.20864 -1.39364,-1.20864 z m 0.925558,0.70226 h 0.517293 c 0.462728,-0.005 0.724055,0.15249 0.724055,0.52813 0,0.37021 -0.196169,0.59343 -0.724055,0.59343 h -0.517293 z" />
              </g>
            </svg>
          </div>
        </div>
        <nav className="flex flex-col sm:flex-row w-full sm:w-auto space-y-2 sm:space-y-0 sm:space-x-4 items-center">
          <button
            onClick={() => setActiveSection('book')}
            className={`py-2 px-4 rounded-md font-medium ${
              activeSection === 'book' ? 'bg-blue-100 text-blue-700' : 'text-gray-700 hover:bg-gray-100'
            } transition duration-200`}
          >
            {currentAccountType === 'Pharmacy Deliveries' ? 'Request Delivery' : 'Book a Ride'}
          </button>
          <button
            onClick={() => setActiveSection('tracking')}
            className={`py-2 px-4 rounded-md font-medium ${
              activeSection === 'tracking' ? 'bg-blue-100 text-blue-700' : 'text-gray-700 hover:bg-gray-100'
            } transition duration-200`}
          >
            {currentAccountType === 'Pharmacy Deliveries' ? 'Track Delivery' : 'Tracking'}
          </button>
          <button
            onClick={() => setActiveSection('payment')}
            className={`py-2 px-4 rounded-md font-medium ${
              activeSection === 'payment' ? 'bg-blue-100 text-blue-700' : 'text-gray-700 hover:bg-gray-100'
            } transition duration-200`}
          >
            Payment
          </button>
        </nav>
      </header>

      {/* Main Content Area */}
      <main className="w-full max-w-4xl">
        {activeSection === 'book' && (
          <BookingForm
            bookingDetails={bookingDetails}
            setBookingDetails={setBookingDetails}
            setActiveSection={setActiveSection}
            currentAccountType={currentAccountType}
          />
        )}
        {activeSection === 'tracking' && (
          <TrackingDisplay bookingDetails={bookingDetails} setActiveSection={setActiveSection} />
        )}
        {activeSection === 'payment' && (
          <PaymentForm setActiveSection={setActiveSection} />
        )}
      </main>
    </div>
  );
};

export default App;