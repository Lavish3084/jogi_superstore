// components/Cart.jsx
import React, { useState } from 'react';
import { X, Clock, Info, Plus, MapPin, Package } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useNavigate } from 'react-router-dom';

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
    type: 'Home',
    flatNo: '',
    society: '',
    landmark: '',
    area: '',
    name: '',
    phone: ''
  });

  // Replace delivery and convenience charges with platform fee
  const platformFee = 8;
  const minimumOrderAmount = 100;

  const [isPlacingOrder, setIsPlacingOrder] = useState(false);

  if (!state.isOpen) return null;

  const itemsTotal = state.items.reduce((sum, item) => sum + (item.discountedPrice * item.quantity), 0);
  const grandTotal = itemsTotal + platformFee + (showDonation ? 1 : 0) + tipAmount;
  const isOrderValid = itemsTotal >= minimumOrderAmount;

  const handleAddAddress = () => {
    const address = {
      id: addresses.length + 1,
      ...newAddress
    };
    setAddresses([...addresses, address]);
    setSelectedAddress(address);
    setIsAddingAddress(false);
    setNewAddress({
      type: 'Home',
      flatNo: '',
      society: '',
      landmark: '',
      area: '',
      name: '',
      phone: ''
    });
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
          type: selectedAddress.type,
          flatNo: selectedAddress.flatNo,
          society: selectedAddress.society,
          landmark: selectedAddress.landmark || '',
          area: selectedAddress.area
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
          <div className="bg-gray-50 rounded-lg p-4">
            <h3 className="font-semibold mb-4">Delivery Address</h3>
            {!isAddingAddress ? (
              <div className="space-y-3">
                {addresses.map((address) => (
                  <div 
                    key={address.id} 
                    className={`border rounded-lg p-3 cursor-pointer ${
                      selectedAddress?.id === address.id ? 'border-green-600' : 'border-gray-200'
                    }`}
                    onClick={() => setSelectedAddress(address)}
                  >
                    <div className="flex items-start gap-3">
                      <input
                        type="radio"
                        checked={selectedAddress?.id === address.id}
                        onChange={() => setSelectedAddress(address)}
                        className="mt-1"
                      />
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-medium">{address.type}</span>
                          {selectedAddress?.id === address.id && (
                            <span className="text-xs text-green-600">SELECTED</span>
                          )}
                        </div>
                        <p className="text-sm text-gray-600 mt-1">
                          {address.flatNo}, {address.society}
                          {address.landmark && `, ${address.landmark}`}
                        </p>
                        <p className="text-sm text-gray-600">{address.area}</p>
                      </div>
                    </div>
                  </div>
                ))}
                <button
                  onClick={() => setIsAddingAddress(true)}
                  className="w-full flex items-center justify-center gap-2 py-3 text-green-600 border border-green-600 rounded-lg"
                >
                  <Plus size={20} />
                  Add New Address
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex gap-4">
                  {['Home', 'Office', 'Other'].map((type) => (
                    <button
                      key={type}
                      onClick={() => setNewAddress({...newAddress, type})}
                      className={`px-4 py-2 rounded-lg ${
                        newAddress.type === type 
                          ? 'bg-green-600 text-white' 
                          : 'border border-gray-300'
                      }`}
                    >
                      {type}
                    </button>
                  ))}
                </div>

                <input
                  type="text"
                  placeholder="Flat/House No."
                  value={newAddress.flatNo}
                  onChange={(e) => setNewAddress({...newAddress, flatNo: e.target.value})}
                  className="w-full border rounded-lg px-3 py-2"
                />

                <input
                  type="text"
                  placeholder="Society/Street Name"
                  value={newAddress.society}
                  onChange={(e) => setNewAddress({...newAddress, society: e.target.value})}
                  className="w-full border rounded-lg px-3 py-2"
                />

                <input
                  type="text"
                  placeholder="Landmark (Optional)"
                  value={newAddress.landmark}
                  onChange={(e) => setNewAddress({...newAddress, landmark: e.target.value})}
                  className="w-full border rounded-lg px-3 py-2"
                />

                <input
                  type="text"
                  placeholder="Area"
                  value={newAddress.area}
                  onChange={(e) => setNewAddress({...newAddress, area: e.target.value})}
                  className="w-full border rounded-lg px-3 py-2"
                />

                <input
                  type="text"
                  placeholder="Name"
                  value={newAddress.name}
                  onChange={(e) => setNewAddress({...newAddress, name: e.target.value})}
                  className="w-full border rounded-lg px-3 py-2"
                />

                <input
                  type="tel"
                  placeholder="Phone Number"
                  value={newAddress.phone}
                  onChange={(e) => setNewAddress({...newAddress, phone: e.target.value})}
                  className="w-full border rounded-lg px-3 py-2"
                />

                <div className="flex gap-3">
                  <button
                    onClick={() => setIsAddingAddress(false)}
                    className="flex-1 py-3 border border-gray-300 rounded-lg"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleAddAddress}
                    className="flex-1 bg-green-600 text-white py-3 rounded-lg"
                  >
                    Save Address
                  </button>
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
    </div>
  );
};

export default Cart;