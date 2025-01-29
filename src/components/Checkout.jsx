import React, { useState } from 'react';
import { CreditCard, MapPin, CheckCircle } from 'lucide-react';

function Checkout({ cart, user }) {
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    address: '',
    city: '',
    zipCode: '',
    cardNumber: '',
    expiryDate: '',
    cvv: ''
  });

  const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 5);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    // Order submission logic
    alert('Order Placed Successfully!');
  };

  return (
    <div className="container mx-auto px-4 py-8 grid md:grid-cols-2 gap-8">
      <div>
        <h2 className="text-3xl font-bold mb-6 text-primary flex items-center">
          <MapPin className="mr-3" /> Delivery Details
        </h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid md:grid-cols-2 gap-4">
            <input 
              type="text" 
              name="firstName" 
              placeholder="First Name" 
              value={formData.firstName}
              onChange={handleChange}
              className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-primary"
              required 
            />
            <input 
              type="text" 
              name="lastName" 
              placeholder="Last Name" 
              value={formData.lastName}
              onChange={handleChange}
              className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-primary"
              required 
            />
          </div>
          <input 
            type="email" 
            name="email" 
            placeholder="Email Address" 
            value={formData.email}
            onChange={handleChange}
            className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-primary"
            required 
          />
          <input 
            type="text" 
            name="address" 
            placeholder="Street Address" 
            value={formData.address}
            onChange={handleChange}
            className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-primary"
            required 
          />
          <div className="grid md:grid-cols-2 gap-4">
            <input 
              type="text" 
              name="city" 
              placeholder="City" 
              value={formData.city}
              onChange={handleChange}
              className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-primary"
              required 
            />
            <input 
              type="text" 
              name="zipCode" 
              placeholder="ZIP Code" 
              value={formData.zipCode}
              onChange={handleChange}
              className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-primary"
              required 
            />
          </div>
        </form>

        <h2 className="text-3xl font-bold my-6 text-primary flex items-center">
          <CreditCard className="mr-3" /> Payment Details
        </h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <input 
            type="text" 
            name="cardNumber" 
            placeholder="Card Number" 
            value={formData.cardNumber}
            onChange={handleChange}
            className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-primary"
            required 
          />
          <div className="grid md:grid-cols-2 gap-4">
            <input 
              type="text" 
              name="expiryDate" 
              placeholder="MM/YY" 
              value={formData.expiryDate}
              onChange={handleChange}
              className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-primary"
              required 
            />
            <input 
              type="text" 
              name="cvv" 
              placeholder="CVV" 
              value={formData.cvv}
              onChange={handleChange}
              className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-primary"
              required 
            />
          </div>
        </form>
      </div>

      <div>
        <h2 className="text-3xl font-bold mb-6 text-primary">Order Summary</h2>
        <div className="bg-white p-6 rounded-lg shadow-md">
          {cart.map(item => (
            <div key={item.id} className="flex justify-between mb-4">
              <div>
                <h3 className="font-semibold">{item.name}</h3>
                <p className="text-gray-600">Quantity: {item.quantity}</p>
              </div>
              <span>${(item.price * item.quantity).toFixed(2)}</span>
            </div>
          ))}
          <div className="border-t pt-4">
            <div className="flex justify-between mb-2">
              <span>Subtotal</span>
              <span>${(total - 5).toFixed(2)}</span>
            </div>
            <div className="flex justify-between mb-2">
              <span>Delivery</span>
              <span>$5.00</span>
            </div>
            <div className="flex justify-between font-bold text-xl">
              <span>Total</span>
              <span>${total.toFixed(2)}</span>
            </div>
          </div>
          <button 
            type="submit" 
            onClick={handleSubmit}
            className="w-full bg-primary text-white py-3 rounded-full mt-6 flex items-center justify-center hover:bg-blue-700"
          >
            <CheckCircle className="mr-2" /> Place Order
          </button>
        </div>
      </div>
    </div>
  );
}

export default Checkout;