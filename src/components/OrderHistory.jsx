// components/OrderHistory.jsx
import React, { useState } from 'react';
import { ChevronDown, ChevronUp, Package } from 'lucide-react';

const OrderHistory = () => {
  const [expandedOrder, setExpandedOrder] = useState(null);

  // Sample order data - replace with your actual data
  const orders = [
    {
      id: 'ORD-12345',
      date: '2024-01-25',
      status: 'Delivered',
      total: 89.99,
      address: {
        fullName: 'John Doe',
        street: '123 Main St',
        city: 'Anytown',
        state: 'ST',
        zipCode: '12345'
      },
      items: [
        { id: 1, name: 'Organic Bananas', quantity: 2, price: 2.99, image: '/api/placeholder/100/100' },
        { id: 2, name: 'Wireless Mouse', quantity: 1, price: 24.99, image: '/api/placeholder/100/100' }
      ]
    },
    {
      id: 'ORD-12346',
      date: '2024-01-20',
      status: 'Processing',
      total: 45.98,
      address: {
        fullName: 'John Doe',
        street: '123 Main St',
        city: 'Anytown',
        state: 'ST',
        zipCode: '12345'
      },
      items: [
        { id: 3, name: 'Coffee Maker', quantity: 1, price: 45.98, image: '/api/placeholder/100/100' }
      ]
    }
  ];

  const getStatusColor = (status) => {
    switch (status.toLowerCase()) {
      case 'delivered':
        return 'bg-green-100 text-green-800';
      case 'processing':
        return 'bg-blue-100 text-blue-800';
      case 'shipped':
        return 'bg-purple-100 text-purple-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 md:px-0">
      <h1 className="text-2xl font-bold text-gray-800 mb-6">Order History</h1>

      {orders.length === 0 ? (
        <div className="bg-white rounded-lg shadow-md p-6 text-center">
          <Package size={48} className="mx-auto text-gray-400 mb-4" />
          <p className="text-gray-500">You haven't placed any orders yet</p>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <div key={order.id} className="bg-white rounded-lg shadow-md overflow-hidden">
              {/* Order Header */}
              <div
                className="p-4 cursor-pointer hover:bg-gray-50"
                onClick={() => setExpandedOrder(expandedOrder === order.id ? null : order.id)}
              >
                <div className="flex items-center justify-between">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold">Order {order.id}</span>
                      <span className={`px-2 py-1 rounded-full text-xs ${getStatusColor(order.status)}`}>
                        {order.status}
                      </span>
                    </div>
                    <p className="text-sm text-gray-600">
                      Placed on {new Date(order.date).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="font-semibold">${order.total.toFixed(2)}</span>
                    {expandedOrder === order.id ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
                  </div>
                </div>
              </div>

              {/* Order Details */}
              {expandedOrder === order.id && (
                <div className="border-t p-4">
                  {/* Shipping Address */}
                  <div className="mb-4">
                    <h3 className="font-semibold text-gray-800 mb-2">Shipping Address</h3>
                    <div className="text-sm text-gray-600">
                      <p>{order.address.fullName}</p>
                      <p>{order.address.street}</p>
                      <p>{order.address.city}, {order.address.state} {order.address.zipCode}</p>
                    </div>
                  </div>

                  {/* Order Items */}
                  <div className="space-y-4">
                    <h3 className="font-semibold text-gray-800">Order Items</h3>
                    {order.items.map((item) => (
                      <div key={item.id} className="flex items-center gap-4">
                        <img
                          src={item.image}
                          alt={item.name}
                          className="w-16 h-16 object-cover rounded"
                        />
                        <div className="flex-1">
                          <h4 className="font-medium text-gray-800">{item.name}</h4>
                          <p className="text-sm text-gray-600">
                            Quantity: {item.quantity} × ${item.price.toFixed(2)}
                          </p>
                        </div>
                        <span className="font-medium">
                          ${(item.quantity * item.price).toFixed(2)}
                        </span>
                      </div>
                    ))}
                  </div>

                  {/* Order Summary */}
                  <div className="mt-4 pt-4 border-t">
                    <div className="flex justify-between font-semibold">
                      <span>Total</span>
                      <span>${order.total.toFixed(2)}</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default OrderHistory;