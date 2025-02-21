import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, AlertCircle } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { getAuth, onAuthStateChanged } from 'firebase/auth';

const CategoryProducts = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { state, dispatch } = useCart();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const auth = getAuth();

  // Handle back navigation
  const handleBack = () => {
    // Clear the stored category route
    sessionStorage.removeItem('lastCategoryRoute');
    navigate('/');
  };

  // Check authentication status
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) {
        setIsAuthenticated(true);
        sessionStorage.setItem('lastCategoryRoute', `/category/${id}`);
      } else {
        setIsAuthenticated(false);
        sessionStorage.setItem('redirectAfterLogin', `/category/${id}`);
        navigate('/login');
      }
    });

    return () => unsubscribe();
  }, [auth, navigate, id]);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        // Get the token
        const token = await auth.currentUser?.getIdToken();
        if (!token) {
          throw new Error('No authentication token available');
        }

        const response = await fetch('https://products.jogisuperstore.com/api/products', {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        });

        if (!response.ok) {
          throw new Error('Failed to fetch products');
        }

        const data = await response.json();
        const categoryProducts = data.filter(product => 
          product.subcategoryId.toString() === id.toString()
        );
        
        if (categoryProducts.length === 0) {
          setError('No products found in this category');
        } else {
          setProducts(categoryProducts);
          sessionStorage.setItem(`category-${id}`, JSON.stringify(categoryProducts));
        }
      } catch (error) {
        console.error('Error fetching products:', error);
        const cachedProducts = sessionStorage.getItem(`category-${id}`);
        if (cachedProducts) {
          setProducts(JSON.parse(cachedProducts));
        } else {
          setError('Failed to load products. Please try again.');
        }
      } finally {
        setLoading(false);
      }
    };

    if (isAuthenticated) {
      fetchProducts();
    }
  }, [id, isAuthenticated, auth]);

  if (!isAuthenticated) {
    return (
      <div className="fixed inset-0 flex justify-center items-center bg-white">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="fixed inset-0 flex justify-center items-center bg-white">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="sticky top-0 bg-white z-10 shadow-sm">
          <div className="flex items-center p-4">
            <button onClick={handleBack} className="p-2">
              <ArrowLeft size={24} />
            </button>
            <h2 className="text-xl font-bold ml-4">Category</h2>
          </div>
        </div>
        
        <div className="flex flex-col items-center justify-center p-8 text-center">
          <AlertCircle className="w-16 h-16 text-primary mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">{error}</h3>
          <p className="text-gray-500 mb-4">Please try again or return home</p>
          <button
            onClick={handleBack}
            className="px-6 py-2 bg-primary text-white rounded-xl hover:bg-primary-dark transition-colors"
          >
            Return Home
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="sticky top-0 bg-white z-10 shadow-sm">
        <div className="flex items-center p-4">
          <button onClick={handleBack} className="p-2">
            <ArrowLeft size={24} />
          </button>
          <h2 className="text-xl font-bold ml-4">
            {products[0]?.category_name || 'Products'}
          </h2>
        </div>
      </div>

      {/* Product Grid */}
      <div className="p-4">
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-3">
          {products.map((product) => (
            <div key={product.id} className="bg-white rounded-lg p-3 shadow-sm">
              <div className="relative">
                <img
                  src={product.image}
                  alt={product.name}
                  className="w-full aspect-square object-contain mb-2"
                />
                <span className="absolute top-2 left-2 bg-gray-100 text-xs px-2 py-1 rounded flex items-center gap-1">
                 
                  
                </span>
                {product.discount && (
                  <span className="absolute top-2 right-2 bg-blue-100 text-blue-600 text-xs px-2 py-1 rounded">
                    {product.discount}
                  </span>
                )}
              </div>
              <div className="space-y-1">
                <h3 className="text-sm font-medium line-clamp-2">{product.name}</h3>
                <p className="text-xs text-gray-600">{product.weight}</p>
                <div className="flex justify-between items-center">
                  <div>
                    <p className="font-bold text-sm">₹{product.discountedPrice}</p>
                    {product.originalPrice > product.discountedPrice && (
                      <span className="text-xs text-gray-400 line-through">
                        ₹{product.originalPrice}
                      </span>
                    )}
                  </div>
                  {state.items.find(item => item.id === product.id) ? (
                    <div className="flex items-center border rounded-lg">
                      <button 
                        className="w-7 h-7 flex items-center justify-center text-green-600"
                        onClick={() => dispatch({ type: 'DECREASE_QUANTITY', payload: product.id })}
                      >
                        -
                      </button>
                      <span className="w-7 h-7 flex items-center justify-center text-sm">
                        {state.items.find(item => item.id === product.id)?.quantity || 0}
                      </span>
                      <button 
                        className="w-7 h-7 flex items-center justify-center text-green-600"
                        onClick={() => dispatch({ type: 'INCREASE_QUANTITY', payload: product })}
                      >
                        +
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={() => dispatch({ type: 'ADD_ITEM', payload: product })}
                      className="px-3 py-1 text-xs text-green-600 border border-gray-300 rounded hover:border-green-600"
                    >
                      ADD
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default CategoryProducts; 