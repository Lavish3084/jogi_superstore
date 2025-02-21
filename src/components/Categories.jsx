import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Search, Clock } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { motion } from 'framer-motion';

const categoryMap = [
  { id: 12, name: 'Paan Corner', image: 'pan.avif' },
  { id: 10, name: 'Dairy, Bread & Eggs', image: 'bread.avif' },
  { id: 11, name: 'Snacks & Munchies', image: 'munchies.avif' },
  { id: 6, name: 'Cold Drinks & Juices', image: 'colddrinks.avif' },
  { id: 17, name: 'Breakfast & Instant Food', image: 'breakfast.avif' },
  { id: 22, name: 'Sweet Tooth', image: 'sweettooth.avif' },
  { id: 4, name: 'Bakery & Biscuits', image: 'bakery.avif' },
  { id: 24, name: 'Tea, Coffee & Health Drink', image: 'Tea.avif' },
  { id: 133, name: 'Atta, Rice & Dal', image: 'atta.avif' },
  { id: 33, name: 'Sauces & Spreads', image: 'sauces.avif' },
  { id: 44, name: 'Pharma & Wellness', image: 'pharma.avif' },
  { id: 123, name: 'Box Pack Cigarettes', image:'pan.avif' }
];

const productSections = [
  { id: 10, title: 'Dairy, Bread & Eggs', type: 'dairy' },
  { id: 11, title: 'Rolling paper & tobacco', type: 'tobacco' },
  { id: 6, title: 'Cold Drinks & Juices', type: 'drinks' },
  // ... other sections
];

const banners = [
  {
    id: 1,
    image: 'https://images.unsplash.com/photo-1604719312566-8912e9227c6a?q=80&w=1200',
    title: 'Fresh Groceries Daily',
    description: 'Quality products at your doorstep',
    buttonText: 'Shop Now'
  },
  {
    id: 2,
    image: 'https://images.unsplash.com/photo-1608686207856-001b95cf60ca?q=80&w=1200',
    title: 'Daily Essentials',
    description: 'Get up to 25% off on household items',
    buttonText: 'View Offers'
  },
  {
    id: 3,
    image: 'https://images.unsplash.com/photo-1578916171728-46686eac8d58?q=80&w=1200',
    title: 'Snacks & Beverages',
    description: 'Your favorite brands, delivered fast',
    buttonText: 'Explore'
  }
];

const Categories = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [currentBanner, setCurrentBanner] = useState(0);
  const { state, dispatch } = useCart();
  const [products, setProducts] = useState({});
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filteredProducts, setFilteredProducts] = useState([]);

  // Store current route in sessionStorage
  useEffect(() => {
    if (location.pathname.includes('/category/')) {
      sessionStorage.setItem('lastCategoryRoute', location.pathname);
    }
  }, [location]);

  // Check for stored route on mount
  useEffect(() => {
    const lastRoute = sessionStorage.getItem('lastCategoryRoute');
    if (lastRoute && lastRoute.includes('/category/')) {
      navigate(lastRoute);
    }
  }, []);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const response = await fetch('https://products.jogisuperstore.com/api/products');
        const data = await response.json();
        
        // Group products by category
        const productsByCategory = {};
        data.forEach(product => {
          const categoryId = product.subcategoryId;
          if (!productsByCategory[categoryId]) {
            productsByCategory[categoryId] = [];
          }
          productsByCategory[categoryId].push(product);
        });
        
        setProducts(productsByCategory);
        setLoading(false);
      } catch (error) {
        console.error('Error fetching products:', error);
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  useEffect(() => {
    if (searchQuery) {
      const filtered = products.filter(product => 
        product.name.toLowerCase().includes(searchQuery.toLowerCase())
      );
      setFilteredProducts(filtered);
    } else {
      setFilteredProducts([]);
    }
  }, [searchQuery, products]);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentBanner((prev) => (prev + 1) % banners.length);
    }, 3000); // Change banner every 3 seconds

    return () => clearInterval(timer);
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 py-4 bg-secondary-light">
      {/* Enhanced Banner Carousel */}
      <div className="mb-8">
        <div className="relative rounded-2xl overflow-hidden bg-secondary shadow-lg">
          <div className="relative h-[300px] md:h-[400px]">
            <img 
              src={banners[currentBanner].image}
              alt={banners[currentBanner].title}
              className="w-full h-full object-cover transition-opacity duration-500"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-black/60 to-transparent flex items-center">
              <div className="text-white p-8 md:p-12 max-w-[600px]">
                <motion.h2 
                  key={banners[currentBanner].title}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5 }}
                  className="text-3xl md:text-4xl font-bold mb-4"
                >
                  {banners[currentBanner].title}
                </motion.h2>
                <motion.p 
                  key={banners[currentBanner].description}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.1 }}
                  className="text-lg md:text-xl mb-6"
                >
                  {banners[currentBanner].description}
                </motion.p>
                <motion.button 
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.2 }}
                  className="bg-primary hover:bg-primary-dark text-white px-6 py-3 rounded-lg text-lg transition-colors duration-300"
                >
                  {banners[currentBanner].buttonText}
                </motion.button>
              </div>
            </div>
          </div>
          {/* Banner Navigation Dots */}
          <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 flex gap-2">
            {banners.map((_, index) => (
              <button
                key={index}
                onClick={() => setCurrentBanner(index)}
                className={`w-2 h-2 rounded-full transition-all duration-300 ${
                  currentBanner === index 
                    ? 'bg-white w-6' 
                    : 'bg-white/50 hover:bg-white/75'
                }`}
                aria-label={`Go to slide ${index + 1}`}
              />
            ))}
          </div>
        </div>
      </div>

      <h2 className="text-2xl font-bold mb-6 text-primary-dark">Shop by category</h2>
      
      {/* Categories Grid */}
      <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-6 gap-3 mb-8">
        {categoryMap.map((category) => (
          <Link
            key={category.id}
            to={`/category/${category.id}`}
            className="block group"
          >
            <div className="aspect-square rounded-lg overflow-hidden bg-secondary hover:bg-secondary-dark transition-colors p-2">
              <img
                src={category.image}
                alt={category.name}
                className="w-full h-full object-contain"
              />
            </div>
            <h3 className="text-xs text-center mt-1 text-primary">
              {category.name}
            </h3>
          </Link>
        ))}
      </div>

      {/* Product Sections */}
      <div className="space-y-8">
        {productSections.map((section) => (
          <div key={section.id}>
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold text-primary-dark">{section.title}</h2>
              <Link 
                to={`/category/${section.id}`} 
                className="text-primary hover:text-primary-dark transition-colors"
              >
                see all
              </Link>
            </div>
            
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
              {products[section.id]?.slice(0, 6).map((product) => (
                <div key={product.id} className="bg-white rounded-lg p-4 shadow-sm hover:shadow-md transition-shadow">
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
                  <div className="space-y-2">
                    <h3 className="text-sm font-medium text-primary-dark">{product.name}</h3>
                    <p className="text-xs text-primary-light">{product.weight}</p>
                    <div className="flex justify-between items-center">
                      <span className="font-bold text-primary">₹{product.discountedPrice}</span>
                      {state.items.find(item => item.id === product.id) ? (
                        <div className="flex items-center border border-primary rounded-lg">
                          <button 
                            onClick={() => dispatch({ type: 'DECREASE_QUANTITY', payload: product.id })}
                            className="w-8 h-8 flex items-center justify-center text-primary hover:bg-primary-light"
                          >
                            -
                          </button>
                          <span className="w-8 h-8 flex items-center justify-center text-primary">
                            {state.items.find(item => item.id === product.id)?.quantity || 0}
                          </span>
                          <button 
                            onClick={() => dispatch({ type: 'INCREASE_QUANTITY', payload: product })}
                            className="w-8 h-8 flex items-center justify-center text-primary hover:bg-primary-light"
                          >
                            +
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={() => dispatch({ type: 'ADD_ITEM', payload: product })}
                          className="px-4 py-1 text-sm text-primary border border-primary rounded-lg hover:bg-primary hover:text-black transition-colors"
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
        ))}
      </div>

      {/* Search Results */}
      {searchQuery && filteredProducts.length > 0 && (
        <div className="mt-4">
          <h2 className="text-lg font-semibold mb-4">Search Results</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {filteredProducts.map((product) => (
              <div key={product.id} className="bg-white rounded-lg p-4">
                <img
                  src={product.image}
                  alt={product.name}
                  className="w-full aspect-square object-contain mb-2"
                />
                <h3 className="text-sm font-medium">{product.name}</h3>
                <p className="text-xs text-gray-500">{product.weight}</p>
                <div className="flex justify-between items-center mt-2">
                  <span className="font-semibold">₹{product.discountedPrice}</span>
                  <button
                    onClick={(e) => {
                      e.preventDefault();
                      dispatch({ type: 'ADD_ITEM', payload: product });
                    }}
                    className="px-4 py-1 text-sm text-green-600 border border-gray-300 rounded hover:border-green-600"
                  >
                    ADD
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default Categories;