// components/Navbar.jsx
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Search, X, Clock } from 'lucide-react';
import { useCart } from '../context/CartContext';

const Navbar = () => {
  const { state, dispatch } = useCart();
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [showResults, setShowResults] = useState(false);
  const totalItems = state.items.reduce((sum, item) => sum + item.quantity, 0);
  const totalAmount = state.items.reduce((sum, item) => sum + (item.discountedPrice * item.quantity), 0);

  // Suggested search terms
  const suggestedTerms = ['o\'yes', 'oyster', 'oye happy', 'oyo baby'];

  useEffect(() => {
    const fetchSearchResults = async () => {
      if (searchQuery.length > 0) {
        try {
          const response = await fetch('https://products.jogisuperstore.com/api/products');
          const data = await response.json();
          const filtered = data.filter(product => 
            product.name.toLowerCase().includes(searchQuery.toLowerCase())
          );
          setSearchResults(filtered);
          setShowResults(true);
        } catch (error) {
          console.error('Error fetching search results:', error);
        }
      } else {
        setSearchResults([]);
        setShowResults(false);
      }
    };

    fetchSearchResults();
  }, [searchQuery]);

  return (
    <nav className="bg-white shadow-sm sticky top-0 z-50">
      <div className="container mx-auto px-4">
        <div className="flex flex-col py-3">
          <div className="flex items-center justify-between mb-3">
            <Link to="/" className="text-xl font-bold text-gray-800">
              <img src="/logo.png"  className="h-30" />
            </Link>
            
            <button
              onClick={() => dispatch({ type: 'OPEN_CART' })}
              className="flex items-center gap-2 bg-green-600 text-white px-4 py-2 rounded-lg"
            >
              <span>{totalItems} Items</span>
              <span>₹{totalAmount}</span>
            </button>
          </div>
          
          <div className="relative">
            <div className="flex items-center gap-4 bg-gray-100 rounded-lg px-4 py-2">
              <Search className="text-gray-400" size={20} />
              <input
                type="text"
                placeholder="Search 'chips'"
                className="w-full bg-transparent outline-none"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              {searchQuery && (
                <button onClick={() => setSearchQuery('')}>
                  <X size={20} className="text-gray-400" />
                </button>
              )}
            </div>

            {/* Search Results */}
            {showResults && (
              <div className="absolute top-full left-0 right-0 bg-white mt-2 rounded-lg shadow-lg max-h-[80vh] overflow-y-auto">
                {/* Suggested search terms */}
                {searchQuery && (
                  <div className="p-4 border-b">
                    <div className="flex gap-2 flex-wrap">
                      {suggestedTerms
                        .filter(term => term.includes(searchQuery.toLowerCase()))
                        .map(term => (
                          <button
                            key={term}
                            onClick={() => setSearchQuery(term)}
                            className="px-3 py-1 bg-gray-100 rounded-full text-sm"
                          >
                            {term}
                          </button>
                        ))}
                    </div>
                  </div>
                )}

                <div className="p-4">
                  <h3 className="text-sm font-medium mb-4">
                    Showing results for "{searchQuery}"
                  </h3>
                  <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                    {searchResults.map((product) => (
                      <div key={product.id} className="bg-white rounded-lg p-4">
                        <div className="relative">
                          <img
                            src={product.image}
                            alt={product.name}
                            className="w-full aspect-square object-contain mb-2"
                          />
                          <span className="absolute top-2 left-2 bg-gray-100 text-xs px-2 py-1 rounded flex items-center gap-1">
                            <Clock size={12} />
                            11 MINS
                          </span>
                          {product.discount && (
                            <span className="absolute top-2 right-2 bg-blue-100 text-blue-600 text-xs px-2 py-1 rounded">
                              {product.discount}
                            </span>
                          )}
                        </div>
                        <h3 className="text-sm font-medium">{product.name}</h3>
                        <p className="text-xs text-gray-500">{product.weight}</p>
                        <div className="flex justify-between items-center mt-2">
                          <div>
                            <span className="font-semibold">₹{product.discountedPrice}</span>
                            {product.originalPrice > product.discountedPrice && (
                              <span className="text-xs text-gray-400 line-through ml-1">
                                ₹{product.originalPrice}
                              </span>
                            )}
                          </div>
                          {state.items.find(item => item.id === product.id) ? (
                            <div className="flex items-center border rounded-lg">
                              <button 
                                className="w-8 h-8 flex items-center justify-center text-green-600"
                                onClick={() => dispatch({ type: 'DECREASE_QUANTITY', payload: product.id })}
                              >
                                -
                              </button>
                              <span className="w-8 h-8 flex items-center justify-center">
                                {state.items.find(item => item.id === product.id)?.quantity || 0}
                              </span>
                              <button 
                                className="w-8 h-8 flex items-center justify-center text-green-600"
                                onClick={() => dispatch({ type: 'INCREASE_QUANTITY', payload: product })}
                              >
                                +
                              </button>
                            </div>
                          ) : (
                            <button
                              onClick={() => dispatch({ type: 'ADD_ITEM', payload: product })}
                              className="px-4 py-1 text-sm text-green-600 border border-gray-300 rounded hover:border-green-600"
                            >
                              ADD
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;