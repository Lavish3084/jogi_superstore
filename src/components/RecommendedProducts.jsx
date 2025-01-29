import React, { useState, useEffect } from 'react';
import { Star, ShoppingCart } from 'lucide-react';

function RecommendedProducts({ addToCart }) {
  const [recommendations, setRecommendations] = useState([]);

  useEffect(() => {
    const dummyRecommendations = [
      {
        id: 4,
        name: 'Organic Honey',
        price: 8.99,
        image: '/honey.jpg',
        rating: 4.5,
        category: 'Pantry'
      },
      {
        id: 5,
        name: 'Farm Fresh Eggs',
        price: 4.50,
        image: '/eggs.jpg',
        rating: 4.8,
        category: 'Dairy'
      },
      {
        id: 6,
        name: 'Local Cheese Platter',
        price: 12.99,
        image: '/cheese.jpg',
        rating: 4.7,
        category: 'Dairy'
      }
    ];

    setRecommendations(dummyRecommendations);
  }, []);

  return (
    <div className="container mx-auto px-4 py-12">
      <h2 className="text-3xl font-bold mb-8 text-primary text-center">
        Recommended for You
      </h2>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {recommendations.map(product => (
          <div 
            key={product.id} 
            className="bg-white rounded-lg shadow-md overflow-hidden transform transition hover:scale-105 hover:shadow-xl"
          >
            <div className="relative">
              <img 
                src={product.image} 
                alt={product.name} 
                className="w-full h-48 object-cover"
              />
              <div className="absolute top-4 right-4 bg-white/80 p-2 rounded-full flex items-center">
                <Star className="text-yellow-500 mr-1" fill="currentColor" />
                <span>{product.rating}</span>
              </div>
            </div>
            <div className="p-4">
              <h3 className="text-xl font-semibold mb-2">{product.name}</h3>
              <div className="flex justify-between items-center">
                <span className="text-primary font-bold">${product.price.toFixed(2)}</span>
                <button 
                  onClick={() => addToCart(product)}
                  className="bg-primary text-white p-2 rounded-full hover:bg-blue-700"
                >
                  <ShoppingCart size={20} />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default RecommendedProducts;