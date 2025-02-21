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
  const [locationStatus, setLocationStatus] = useState('not-requested'); // 'not-requested', 'granted', 'denied'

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
    if (!selectedAddress) {
      alert('Please select a delivery address');
      return;
    }
    
    if (!isOrderValid) {
      alert(`Minimum order amount is ₹${minimumOrderAmount}`);
      return;
    }

    try {
      setIsPlacingOrder(true);

      // Basic order data without location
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
          platformFee: platformFee,
          tip: tipAmount,
          total: grandTotal
        },
        orderStatus: "PENDING",
        orderDate: new Date().toISOString()
      };

      // Try to get location if granted, but don't block order if not available
      if (locationStatus === 'granted') {
        try {
          const position = await new Promise((resolve, reject) => {
            navigator.geolocation.getCurrentPosition(resolve, reject, {
              enableHighAccuracy: true,
              timeout: 5000,
              maximumAge: 0
            });
          });
          orderData.customerLocation = {
            latitude: position.coords.latitude,
            longitude: position.coords.longitude
          };
        } catch (error) {
          console.log('Location error:', error);
          // Continue without location
        }
      }

      const response = await fetch('https://products.jogisuperstore.com/api/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify(orderData)
      });

      if (!response.ok) {
        throw new Error('Failed to place order. Please try again.');
      }

      const data = await response.json();
      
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

    } catch (error) {
      console.error('Error placing order:', error);
      alert(error.message || 'Failed to place order. Please try again.');
    } finally {
      setIsPlacingOrder(false);
    }
  };

  const requestLocation = () => {
    if (!navigator.geolocation) {
      setLocationStatus('denied');
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLocationStatus('granted');
        setShowLocationModal(false);
      },
      (error) => {
        setLocationStatus('denied');
        setShowLocationModal(false);
      },
      {
        enableHighAccuracy: true,
        timeout: 5000,
        maximumAge: 0
      }
    );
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
        <div className="sticky bottom-0 bg-white border-t p-4 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.1)]">
          <div className="flex flex-col gap-3">
            {locationStatus === 'not-requested' && (
              <button
                onClick={() => setShowLocationModal(true)}
                className="w-full py-2.5 text-primary flex items-center justify-center gap-2 bg-primary/5 rounded-lg hover:bg-primary/10 transition-all group"
              >
                <Navigation size={18} className="group-hover:scale-110 transition-transform" />
                Enable Location for Better Service
              </button>
            )}
            
            <button
              disabled={!selectedAddress || !isOrderValid || isPlacingOrder}
              onClick={handlePlaceOrder}
              className={`w-full py-4 rounded-xl flex items-center justify-between px-6 transition-all transform hover:scale-[1.01] ${
                selectedAddress && isOrderValid && !isPlacingOrder
                  ? 'bg-gradient-to-r from-green-500 to-green-600 text-white shadow-lg hover:shadow-xl hover:from-green-600 hover:to-green-700' 
                  : 'bg-gray-200 text-gray-500 cursor-not-allowed'
              }`}
            >
              <div className="flex items-center gap-2">
                <span className="font-semibold text-lg">₹{grandTotal}</span>
                {isOrderValid && !isPlacingOrder && (
                  <span className="text-xs bg-white/20 px-2 py-1 rounded-full">
                   
                  </span>
                )}
              </div>
              <div className="flex items-center gap-3">
                <span className="font-medium">
                  {!selectedAddress 
                    ? 'Select Address' 
                    : !isOrderValid 
                      ? `Add ₹${minimumOrderAmount - itemsTotal} more` 
                      : isPlacingOrder
                        ? (
                          <div className="flex items-center gap-2">
                            <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                            Processing...
                          </div>
                        )
                        : 'Place Order'}
                </span>
                {!isPlacingOrder && (
                  <span className="text-2xl leading-none group-hover:translate-x-1 transition-transform">
                    ›
                  </span>
                )}
              </div>
            </button>
          </div>
        </div>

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
                    Allow Jogi Super Store to access your location for better delivery service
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
                  No
                </button>
                <button
                  onClick={requestLocation}
                  className="flex-1 px-4 py-2.5 bg-gray-500 text-white rounded-lg hover:bg-primary-dark transition-colors"
                >
                  Allow 
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {isPlacingOrder && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-[60]">
          <div className="bg-gray-100 p-8 rounded-xl shadow-lg flex flex-col items-center gap-6 max-w-sm w-full mx-4">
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
    </div>
  );
};

export default Cart;