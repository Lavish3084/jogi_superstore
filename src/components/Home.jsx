// components/Home.jsx
import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

const Home = () => {
  const featuredCategories = [
    { name: 'Groceries', image: '/api/placeholder/300/200' },
    { name: 'Electronics', image: '/api/placeholder/300/200' },
    { name: 'Household', image: '/api/placeholder/300/200' },
    { name: 'Clothing', image: '/api/placeholder/300/200' }
  ];

  return (
    <div className="space-y-12">
      {/* Hero Section */}
      <div className="relative bg-emerald-600 text-white rounded-2xl p-12">
        <div className="max-w-2xl">
          <h1 className="text-4xl font-bold mb-4">Welcome to GeneralStore</h1>
          <p className="text-lg mb-8">Find everything you need for your daily life at the best prices.</p>
          <Link 
            to="/products" 
            className="inline-flex items-center bg-white text-emerald-600 px-6 py-3 rounded-lg font-semibold hover:bg-emerald-50 transition-colors"
          >
            Shop Now
            <ArrowRight className="ml-2" size={20} />
          </Link>
        </div>
      </div>

      {/* Featured Categories */}
      <section>
        <h2 className="text-2xl font-bold text-gray-800 mb-6">Shop by Category</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {featuredCategories.map((category, index) => (
            <Link 
              key={index}
              to={`/products?category=${category.name.toLowerCase()}`}
              className="group"
            >
              <div className="bg-white rounded-lg shadow-md overflow-hidden">
                <img 
                  src={category.image} 
                  alt={category.name}
                  className="w-full h-48 object-cover group-hover:scale-105 transition-transform"
                />
                <div className="p-4">
                  <h3 className="text-lg font-semibold text-gray-800">{category.name}</h3>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Products */}
      <section>
        <h2 className="text-2xl font-bold text-gray-800 mb-6">Featured Products</h2>
        {/* Add ProductCard grid here */}
      </section>
    </div>
  );
};

export default Home;