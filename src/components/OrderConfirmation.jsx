import React, { useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Check, MapPin, Package, Clock } from 'lucide-react';
import confetti from 'canvas-confetti';

const OrderConfirmation = () => {
  const { state } = useLocation();
  const navigate = useNavigate();
  
  useEffect(() => {
    confetti({
      particleCount: 100,
      spread: 70,
      origin: { y: 0.6 }
    });
  }, []);

  if (!state) {
    navigate('/');
    return null;
  }

  const { orderId, address, items, totalAmount, orderDate } = state;

  return (
    <div className="min-h-screen bg-gradient-to-b from-primary/5 to-white py-8 px-4">
      <div className="max-w-2xl mx-auto space-y-6">
        {/* Success Message */}
        <div className="bg-white rounded-2xl p-6 text-center shadow-lg">
          <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4 animate-pulse">
            <Check className="w-10 h-10 text-primary animate-bounce" />
          </div>
          <h1 className="text-2xl font-bold text-gray-800 mb-2">Order Confirmed!</h1>
          <p className="text-gray-600">Order ID: #{orderId.slice(-8)}</p>
          <p className="text-sm text-gray-500 mt-1">
            {new Date(orderDate).toLocaleDateString('en-US', {
              day: 'numeric',
              month: 'long',
              year: 'numeric',
            })}
          </p>
        </div>

        {/* Order Summary */}
        <div className="bg-white rounded-2xl p-6 shadow-lg space-y-4">
          <div className="flex items-start gap-3">
            <MapPin className="w-5 h-5 text-primary mt-1" />
            <div>
              <h3 className="font-medium text-gray-800">Delivery Address</h3>
              <p className="text-sm text-gray-600 mt-1">
                {address.name}<br />
                {address.flatNo}, {address.society}
                {address.landmark && `, ${address.landmark}`}<br />
                {address.area}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <Clock className="w-5 h-5 text-primary mt-1" />
            <div>
              <h3 className="font-medium text-gray-800">Expected Delivery</h3>
              <p className="text-sm text-gray-600 mt-1">
                {new Date(new Date().getTime() + 30 * 60000).toLocaleTimeString('en-US', {
                  hour: 'numeric',
                  minute: 'numeric',
                  hour12: true
                })}
              </p>
            </div>
          </div>

          <div className="border-t pt-4 mt-4">
            <h3 className="font-medium text-gray-800 mb-3">Order Items ({items.length})</h3>
            <div className="space-y-3">
              {items.map((item) => (
                <div key={item.id} className="flex items-center gap-3">
                  <img 
                    src={item.image} 
                    alt={item.name}
                    className="w-16 h-16 object-contain bg-gray-50 rounded-lg p-2"
                  />
                  <div className="flex-1">
                    <h4 className="text-sm font-medium text-gray-800">{item.name}</h4>
                    <p className="text-xs text-gray-500">{item.weight}</p>
                    <div className="flex justify-between items-center mt-1">
                      <p className="text-sm font-medium text-primary">₹{item.discountedPrice * item.quantity}</p>
                      <p className="text-xs text-gray-500">Qty: {item.quantity}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="border-t mt-4 pt-4">
              <div className="flex justify-between text-sm text-gray-600 mb-2">
                <span>Subtotal</span>
                <span>₹{totalAmount - 9}</span>
              </div>
              <div className="flex justify-between text-sm text-gray-600 mb-2">
                <span>Platform Fee</span>
                <span>₹9</span>
              </div>
              <div className="flex justify-between font-medium text-gray-800 text-base pt-2 border-t mt-2">
                <span>Total Paid</span>
                <span>₹{totalAmount}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Action Button */}
        <button
          onClick={() => navigate('/')}
          className="w-full bg-primary text-black py-3 rounded-xl hover:bg-primary-dark transition-colors text-base font-medium shadow-lg shadow-primary/20"
        >
          Continue Shopping
        </button>
      </div>
    </div>
  );
};

export default OrderConfirmation;
