import React from 'react';
import { useLocation, Link } from 'react-router-dom';
import { CheckCircle2, Package, MapPin, Clock, ArrowLeft, Calendar, Phone, IndianRupee } from 'lucide-react';

const OrderConfirmation = () => {
  const { state } = useLocation();
  
  if (!state) {
    return (
      <div className="min-h-screen bg-secondary-light flex items-center justify-center p-4">
        <div className="text-center">
          <p className="text-lg text-primary-dark">No order details found</p>
          <Link to="/" className="text-primary hover:text-primary-dark mt-4 inline-flex items-center gap-2">
            <ArrowLeft size={20} />
            Return to Home
          </Link>
        </div>
      </div>
    );
  }

  const { orderId, address, items, totalAmount, orderDate } = state;
  const formattedDate = new Date(orderDate).toLocaleString('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'short'
  });

  return (
    <div className="min-h-screen bg-gradient-to-b from-green-50 to-secondary-light p-4 md:p-8">
      <div className="max-w-2xl mx-auto">
        {/* Success Animation and Header */}
        <div className="text-center mb-8 animate-fadeIn">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-green-100 rounded-full mb-4 animate-scaleIn">
            <CheckCircle2 className="w-12 h-12 text-green-600" />
          </div>
          <h1 className="text-3xl font-bold text-primary-dark mb-2">
            Order Placed Successfully!
          </h1>
          <p className="text-primary-light text-lg">
            Thank you for shopping with us
          </p>
        </div>

        {/* Order Summary Card */}
        <div className="bg-white rounded-xl shadow-lg p-6 mb-6 animate-slideUp">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            <div className="text-center p-3 bg-secondary-light rounded-lg">
              <Calendar className="w-6 h-6 text-primary mx-auto mb-2" />
              <p className="text-xs text-primary-light">Order Date</p>
              <p className="text-sm font-medium text-primary-dark">{formattedDate}</p>
            </div>
            <div className="text-center p-3 bg-secondary-light rounded-lg">
              <Package className="w-6 h-6 text-primary mx-auto mb-2" />
              <p className="text-xs text-primary-light">Order ID</p>
              <p className="text-sm font-medium text-primary-dark">{orderId.slice(-6).toUpperCase()}</p>
            </div>
            <div className="text-center p-3 bg-secondary-light rounded-lg">
              <Phone className="w-6 h-6 text-primary mx-auto mb-2" />
              <p className="text-xs text-primary-light">Contact</p>
              <p className="text-sm font-medium text-primary-dark">{address.phone}</p>
            </div>
            <div className="text-center p-3 bg-secondary-light rounded-lg">
              <IndianRupee className="w-6 h-6 text-primary mx-auto mb-2" />
              <p className="text-xs text-primary-light">Total Amount</p>
              <p className="text-sm font-medium text-primary-dark">₹{totalAmount}</p>
            </div>
          </div>
        </div>

        {/* Delivery Address */}
        <div className="bg-white rounded-xl shadow-lg p-6 mb-6 animate-slideUp delay-100">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 bg-primary/10 rounded-lg">
              <MapPin className="w-6 h-6 text-primary" />
            </div>
            <h2 className="text-xl font-semibold text-primary-dark">Delivery Address</h2>
          </div>
          <div className="ml-11">
            <p className="font-medium text-primary-dark text-lg">{address.name}</p>
            <p className="text-primary-light mt-1">
              {address.flatNo}, {address.society}
              {address.landmark && `, ${address.landmark}`}
              <br />
              {address.area}
            </p>
          </div>
        </div>

        {/* Order Items */}
        <div className="bg-white rounded-xl shadow-lg p-6 mb-8 animate-slideUp delay-200">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 bg-primary/10 rounded-lg">
              <Package className="w-6 h-6 text-primary" />
            </div>
            <h2 className="text-xl font-semibold text-primary-dark">Order Items</h2>
          </div>
          <div className="space-y-4">
            {items.map(item => (
              <div key={item.id} className="flex items-center gap-4 p-3 bg-secondary-light rounded-lg">
                <img 
                  src={item.image} 
                  alt={item.name}
                  className="w-20 h-20 object-cover rounded-lg"
                />
                <div className="flex-1">
                  <h3 className="text-primary-dark font-medium">{item.name}</h3>
                  <p className="text-sm text-primary-light">{item.weight}</p>
                  <div className="flex justify-between items-center mt-2">
                    <span className="text-sm bg-white px-2 py-1 rounded-full text-primary-dark">
                      Qty: {item.quantity}
                    </span>
                    <span className="font-medium text-primary-dark">
                      ₹{item.discountedPrice * item.quantity}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Continue Shopping Button */}
        <div className="text-center mt-8">
          <Link 
            to="/"
            className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
          >
            <ArrowLeft size={20} />
            Continue Shopping
          </Link>
        </div>
      </div>
    </div>
  );
};

// Add these animations to your tailwind.config.js
// animation: {
//   fadeIn: 'fadeIn 0.5s ease-out',
//   scaleIn: 'scaleIn 0.5s ease-out',
//   slideUp: 'slideUp 0.5s ease-out'
// },
// keyframes: {
//   fadeIn: {
//     '0%': { opacity: '0' },
//     '100%': { opacity: '1' }
//   },
//   scaleIn: {
//     '0%': { transform: 'scale(0)' },
//     '100%': { transform: 'scale(1)' }
//   },
//   slideUp: {
//     '0%': { transform: 'translateY(20px)', opacity: '0' },
//     '100%': { transform: 'translateY(0)', opacity: '1' }
//   }
// }

export default OrderConfirmation;
