// components/Cart.jsx
import React, { useState, useEffect } from 'react';
import { X, Clock, Info, Plus, MapPin, Package, ChevronDown, Navigation } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useNavigate } from 'react-router-dom';

// Add predefined societies
const AVAILABLE_SOCIETIES = [
  'Sushant Golf City',
  'Ansal API',
  'Gomti Nagar',
  'Indira Nagar',
  'Aashiana'
];

const Cart = () => {
  const { state, dispatch } = useCart();
  const navigate = useNavigate();
  
  // Remove predefined address and start with empty array
  const [addresses, setAddresses] = useState([]);
  
  const [showAddressModal, setShowAddressModal] = useState(false);
  const [tipAmount, setTipAmount] = useState(0);
  const [showDonation, setShowDonation] = useState(true);
  const [selectedAddress, setSelectedAddress] = useState(null);
  const [isAddingAddress, setIsAddingAddress] = useState(false);
  const [newAddress, setNewAddress] = useState({
    flatNo: '',
    society: '',
    name: '',
    phone: ''
  });

  // Replace delivery and convenience charges with platform fee
  const platformFee = 9;
  const minimumOrderAmount = 100;

  const [isPlacingOrder, setIsPlacingOrder] = useState(false);

  const [showLocationModal, setShowLocationModal] = useState(false);
  const [locationStatus, setLocationStatus] = useState('pending');

  // Load saved addresses when component mounts
  useEffect(() => {
    const savedAddresses = localStorage.getItem('userAddresses');
    if (savedAddresses) {
      const parsedAddresses = JSON.parse(savedAddresses);
      setAddresses(parsedAddresses);
      if (parsedAddresses.length > 0) {
        setSelectedAddress(parsedAddresses[0]);
      }
    }
  }, []);

  if (!state.isOpen) return null;

  const itemsTotal = state.items.reduce((sum, item) => sum + (item.discountedPrice * item.quantity), 0);
  const grandTotal = itemsTotal + platformFee +  tipAmount;
  const isOrderValid = itemsTotal >= minimumOrderAmount;

  const handleAddAddress = () => {
    if (!newAddress.flatNo || !newAddress.society || !newAddress.name || !newAddress.phone) {
      return;
    }

    const address = {
      id: Date.now(),
      ...newAddress
    };

    const updatedAddresses = [...addresses, address];
    
    // Update state
    setAddresses(updatedAddresses);
    setSelectedAddress(address);
    
    // Save to localStorage
    localStorage.setItem('userAddresses', JSON.stringify(updatedAddresses));
    
    // Reset form and close
    setNewAddress({
      flatNo: '',
      society: '',
      name: '',
      phone: ''
    });
    setIsAddingAddress(false);
  };

  const handlePhoneChange = (e) => {
    const value = e.target.value.replace(/\D/g, ''); // Only allow digits
    if (value.length <= 10) { // Limit to 10 digits
      setNewAddress({...newAddress, phone: value});
    }
  };

  const handlePlaceOrder = async () => {
    if (!selectedAddress) return;
    if (!isOrderValid) {
      alert(`Minimum order amount is ₹${minimumOrderAmount}`);
      return;
    }

    try {
      setIsPlacingOrder(true);

      // Get user's location
      const position = await new Promise((resolve, reject) => {
        navigator.geolocation.getCurrentPosition(resolve, reject, {
          enableHighAccuracy: true,
          timeout: 5000,
          maximumAge: 0
        });
      });

      // Format the order data to match the API structure
      const orderData = {
        customerName: selectedAddress.name,
        customerPhone: selectedAddress.phone,
        deliveryAddress: {
          flatNo: selectedAddress.flatNo,
          society: selectedAddress.society,
        },
        orderItems: state.items.map(item => ({
          id: item.id,
          name: item.name,
          quantity: item.quantity,
          price: item.discountedPrice,
          totalPrice: item.discountedPrice * item.quantity
        })),
        orderTotal: {
          itemsTotal: itemsTotal,
          deliveryCharge: 0,
          convenienceFee: 0,
          tip: tipAmount,
          donation: showDonation ? 1 : 0,
          total: grandTotal
        },
        customerLocation: {
          latitude: position.coords.latitude,
          longitude: position.coords.longitude
        },
        orderStatus: "PENDING",
        orderDate: new Date().toISOString()
      };

      console.log('Sending order data:', orderData);

      try {
        const response = await fetch('https://products.jogisuperstore.com/api/orders', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json'
          },
          body: JSON.stringify(orderData)
        });

        if (!response.ok) {
          const errorData = await response.json();
          console.error('API Error Response:', errorData);
          throw new Error(errorData.message || 'Failed to place order');
        }

        const data = await response.json();
        console.log('API Success Response:', data);

        // Clear cart and close it
        dispatch({ type: 'CLEAR_CART' });
        dispatch({ type: 'CLOSE_CART' });
        
        // Navigate to order confirmation
        navigate('/order-confirmation', { 
          state: { 
            orderId: data._id,
            address: selectedAddress,
            items: state.items,
            totalAmount: grandTotal,
            orderDate: new Date().toISOString()
          }
        });

        // Show success message
       

      } catch (apiError) {
        console.error('API call failed:', apiError);
        throw new Error(apiError.message || 'Failed to communicate with server');
      } finally {
        setIsPlacingOrder(false);
      }

    } catch (error) {
      console.error('Error placing order:', error);
      
      let errorMessage = 'Failed to place order. ';
      if (error.name === 'GeolocationPositionError') {
        errorMessage += 'Please enable location services and try again.';
      } else if (error.message) {
        errorMessage += error.message;
      } else {
        errorMessage += 'Please try again later.';
      }
      
      alert(errorMessage);
    }
  };

  const requestLocation = async () => {
    if (!navigator.geolocation) {
      alert('Location services are not supported by your browser');
      setLocationStatus('denied');
      setShowLocationModal(false);
      return;
    }

    try {
      // This will trigger the browser's native location permission prompt
      const permissionStatus = await navigator.permissions.query({ name: 'geolocation' });
      
      if (permissionStatus.state === 'granted') {
        // Location already permitted, get coordinates
        navigator.geolocation.getCurrentPosition(
          (position) => {
            setLocationStatus('granted');
            setShowLocationModal(false);
          },
          (error) => {
            console.error('Location error:', error);
            setLocationStatus('denied');
            setShowLocationModal(false);
          },
          {
            enableHighAccuracy: true,
            timeout: 10000,
            maximumAge: 0
          }
        );
      } else if (permissionStatus.state === 'prompt') {
        // Will show the native browser prompt
        navigator.geolocation.getCurrentPosition(
          (position) => {
            setLocationStatus('granted');
            setShowLocationModal(false);
          },
          (error) => {
            console.error('Location error:', error);
            setLocationStatus('denied');
            setShowLocationModal(false);
          },
          {
            enableHighAccuracy: true,
            timeout: 10000,
            maximumAge: 0
          }
        );
      } else {
        // Permission denied
        setLocationStatus('denied');
        setShowLocationModal(false);
      }

      // Listen for permission changes
      permissionStatus.onchange = () => {
        if (permissionStatus.state === 'granted') {
          setLocationStatus('granted');
        } else {
          setLocationStatus('denied');
        }
      };
    } catch (error) {
      console.error('Permission error:', error);
      // Fallback to regular geolocation request
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setLocationStatus('granted');
          setShowLocationModal(false);
        },
        (error) => {
          console.error('Location error:', error);
          setLocationStatus('denied');
          setShowLocationModal(false);
        },
        {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 0
        }
      );
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex justify-end">
      <div className="bg-white w-full md:w-[480px] h-full overflow-y-auto">
        <div className="sticky top-0 z-10 bg-white border-b px-4 py-3 flex items-center justify-between">
          <h2 className="text-xl font-bold">My Cart</h2>
          <button onClick={() => dispatch({ type: 'CLOSE_CART' })} className="p-2">
            <X size={24} />
          </button>
        </div>

        <div className="p-4 space-y-6">
          {/* Cart Items */}
          <div className="space-y-4">
            {state.items.map(item => (
              <div key={item.id} className="flex items-center gap-4 bg-white rounded-lg p-3 border">
                <img src={item.image} alt={item.name} className="w-16 h-16 object-contain" />
                <div className="flex-1">
                  <h3 className="font-medium">{item.name}</h3>
                  <p className="text-sm text-gray-500">{item.weight}</p>
                  <div className="flex justify-between items-center mt-2">
                    <span className="font-semibold">₹{item.discountedPrice * item.quantity}</span>
                    <div className="flex items-center border rounded-lg">
                      <button 
                        className="w-8 h-8 flex items-center justify-center text-green-600"
                        onClick={() => dispatch({ type: 'DECREASE_QUANTITY', payload: item.id })}
                      >
                        -
                      </button>
                      <span className="w-8 h-8 flex items-center justify-center">
                        {item.quantity}
                      </span>
                      <button 
                        className="w-8 h-8 flex items-center justify-center text-green-600"
                        onClick={() => dispatch({ type: 'INCREASE_QUANTITY', payload: item })}
                      >
                        +
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Address Section */}
          <div className="bg-gradient-to-b from-gray-50 to-white rounded-xl shadow-sm border border-gray-100">
            <div className="p-4 border-b bg-white rounded-t-xl">
              <h3 className="font-medium flex items-center gap-2 text-gray-800">
                <MapPin className="w-5 h-5 text-primary" />
                Select Delivery Address
              </h3>
            </div>
            
            {!isAddingAddress ? (
              <div className="p-4 space-y-3">
                {addresses.map((address) => (
                  <div 
                    key={address.id} 
                    className={`bg-white border rounded-xl p-4 cursor-pointer transition-all hover:shadow-md ${
                      selectedAddress?.id === address.id 
                        ? 'border-primary shadow ring-1 ring-primary/10' 
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                    onClick={() => setSelectedAddress(address)}
                  >
                    <div className="flex items-start gap-3">
                      <input
                        type="radio"
                        checked={selectedAddress?.id === address.id}
                        onChange={() => setSelectedAddress(address)}
                        className="mt-1 h-4 w-4 text-primary"
                      />
                      <div className="flex-1">
                        <div className="flex items-center justify-between">
                          <p className="font-medium text-gray-900">{address.name}</p>
                          {selectedAddress?.id === address.id && (
                            <span className="text-xs bg-primary/10 text-primary px-2 py-1 rounded-full font-medium">
                              SELECTED
                            </span>
                          )}
                        </div>
                        <p className="text-sm text-gray-600 mt-1">
                          {address.flatNo}, {address.society}
                        </p>
                        <p className="text-sm text-gray-500 mt-1">
                          {address.phone.replace(/(\d{3})(\d{3})(\d{4})/, '$1-$2-$3')}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
                
                <button
                  onClick={() => setIsAddingAddress(true)}
                  className="w-full flex items-center justify-center gap-2 py-3 text-primary border-2 border-dashed border-primary/30 rounded-xl hover:bg-primary/5 transition-all hover:border-primary/50 group"
                >
                  <Plus size={20} className="group-hover:scale-110 transition-transform" />
                  <span className="font-medium">Add New Address</span>
                </button>
              </div>
            ) : (
              <div className="p-4">
                <div className="bg-white rounded-xl border border-gray-200 p-4 space-y-4">
                  <div className="space-y-4">
                    <div>
                      <input
                        type="text"
                        placeholder="Full Name"
                        value={newAddress.name}
                        onChange={(e) => setNewAddress({...newAddress, name: e.target.value})}
                        className="w-full border rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all"
                      />
                    </div>

                    <div className="relative">
                      <input
                        type="tel"
                        placeholder="Phone Number"
                        value={newAddress.phone}
                        onChange={handlePhoneChange}
                        maxLength={10}
                        className="w-full border rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all"
                      />
                      <div className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-gray-400">
                        {newAddress.phone.length}/10
                      </div>
                    </div>

                    <div>
                      <input
                        type="text"
                        placeholder="Flat/House No."
                        value={newAddress.flatNo}
                        onChange={(e) => setNewAddress({...newAddress, flatNo: e.target.value})}
                        className="w-full border rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all"
                      />
                    </div>

                    <div className="relative">
                      <select
                        value={newAddress.society}
                        onChange={(e) => setNewAddress({...newAddress, society: e.target.value})}
                        className="w-full border rounded-lg px-4 py-2.5 text-sm appearance-none focus:outline-none focus:ring-2 focus:ring-primary/20 bg-white transition-all"
                      >
                        <option value="">Select Society</option>
                        {AVAILABLE_SOCIETIES.map((society) => (
                          <option key={society} value={society}>
                            {society}
                          </option>
                        ))}
                      </select>
                      <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" size={18} />
                    </div>
                  </div>

                  <div className="flex gap-3 pt-2">
                    <button
                      onClick={() => setIsAddingAddress(false)}
                      className="flex-1 py-2.5 border border-gray-200 rounded-lg hover:bg-gray-50 transition-all text-sm font-medium"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={handleAddAddress}
                      className="flex-1 bg-green-600 text-white py-2.5 rounded-lg hover:bg-primary-dark transition-all disabled:bg-gray-300 disabled:cursor-not-allowed text-sm font-medium shadow-sm disabled:shadow-none"
                      disabled={!newAddress.flatNo || !newAddress.society || !newAddress.name || newAddress.phone.length !== 10}
                    >
                      Save Address
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Bill Details */}
          <div className="space-y-3">
            <h3 className="font-semibold">Bill Details</h3>
            <div className="flex justify-between text-sm">
              <span>Item Total</span>
              <span>₹{itemsTotal}</span>
            </div>
            <div className="flex justify-between text-sm border-b pb-3">
              <span className="flex items-center gap-1">
                Platform Fee
                <Info size={14} className="text-gray-400" />
              </span>
              <span>₹{platformFee}</span>
            </div>
            <div className="flex justify-between font-semibold">
              <span>To Pay</span>
              <span>₹{grandTotal}</span>
            </div>
            {!isOrderValid && (
              <div className="text-red-500 text-sm">
                * Minimum order amount is ₹{minimumOrderAmount}
              </div>
            )}
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="sticky bottom-0 bg-white border-t p-4">
          <button
            disabled={!selectedAddress || !isOrderValid}
            onClick={handlePlaceOrder}
            className={`w-full py-4 rounded-lg flex items-center justify-between px-6 ${
              selectedAddress && isOrderValid 
                ? 'bg-green-600 text-white' 
                : 'bg-gray-300 text-gray-500'
            }`}
          >
            <span className="font-semibold">₹{grandTotal}</span>
            <span className="flex items-center gap-2">
              {!selectedAddress 
                ? 'Select Address' 
                : !isOrderValid 
                  ? `Add ₹${minimumOrderAmount - itemsTotal} more` 
                  : 'Place Order'}
              <span className="text-2xl">›</span>
            </span>
          </button>
        </div>
      </div>

      {isPlacingOrder && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-[60]">
          <div className="bg-white p-8 rounded-xl shadow-lg flex flex-col items-center gap-6 max-w-sm w-full mx-4">
            <div className="relative">
              <div className="w-24 h-24 border-4 border-green-200 rounded-full animate-spin">
                <div className="w-full h-full border-4 border-green-600 rounded-full animate-ping opacity-20" />
              </div>
              <div className="absolute inset-0 flex items-center justify-center">
                <Package className="w-8 h-8 text-green-600 animate-bounce" />
              </div>
            </div>
            <div className="text-center">
              <h3 className="text-xl font-semibold text-primary-dark mb-2">
                Processing Your Order
              </h3>
              <p className="text-primary-light">
                Please wait while we confirm your order...
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Location Modal */}
      {showLocationModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[60] flex items-center justify-center">
          <div className="bg-white rounded-xl p-6 max-w-sm w-full mx-4 shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">Enable Location</h3>
              <button 
                onClick={() => {
                  setShowLocationModal(false);
                  setLocationStatus('denied');
                }}
                className="p-1 hover:bg-gray-100 rounded-full"
              >
                <X size={20} />
              </button>
            </div>
            
            <div className="flex items-center gap-4 mb-6">
              <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center">
                <Navigation className="w-6 h-6 text-primary" />
              </div>
              <div className="flex-1">
                <p className="text-gray-600">
                  Allow access to your device's location for better delivery service
                </p>
                <p className="text-sm text-gray-500 mt-1">
                  This will open your browser's location permission
                </p>
              </div>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => {
                  setShowLocationModal(false);
                  setLocationStatus('denied');
                }}
                className="flex-1 px-4 py-2.5 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
              >
                Skip
              </button>
              <button
                onClick={requestLocation}
                className="flex-1 px-4 py-2.5 bg-primary text-white rounded-lg hover:bg-primary-dark transition-colors"
              >
                Continue
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Cart;