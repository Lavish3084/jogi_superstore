import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ChevronRight, ShoppingBag, Sparkles, TrendingUp } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { motion, AnimatePresence } from 'framer-motion';
import { supabase } from '../lib/supabase';
import ProductCard from './ProductCard';

// No default categories to avoid ID mismatch with Supabase UUIDs
const defaultBanners = [
  { id: 1, image: 'banner_protein_1.png', title: 'Premium Supplements', description: 'Fuel your fitness journey with top-tier nutrition', buttonText: 'Shop Now' },
  { id: 2, image: 'banner_preworkout_2.png', title: 'Fuel Your Gains', description: 'Exclusive deals on mass gainers and proteins', buttonText: 'View Offers' },
  { id: 3, image: 'banner_vitamins_3.png', title: 'Health & Wellness', description: 'Vitamins, Fish Oils, and Green Superfoods', buttonText: 'Explore' }
];

const Categories = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [currentBanner, setCurrentBanner] = useState(0);
  const { state, dispatch } = useCart();

  const [categories, setCategories] = useState([]);
  const [banners, setBanners] = useState(defaultBanners);
  const [products, setProducts] = useState({});
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filteredProducts, setFilteredProducts] = useState([]);

  useEffect(() => {
    if (location.pathname.includes('/category/')) {
      sessionStorage.setItem('lastCategoryRoute', location.pathname);
    }
  }, [location]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const { data: categoriesData } = await supabase
          .from('categories')
          .select('*')
          .order('created_at', { ascending: true });

        if (categoriesData?.length > 0) setCategories(categoriesData);

        const { data: bannersData } = await supabase
          .from('banners')
          .select('*')
          .eq('active', true)
          .order('created_at', { ascending: true });

        if (bannersData?.length > 0) setBanners(bannersData);

        const { data: productsData } = await supabase
          .from('products')
          .select('*');

        if (productsData?.length > 0) {
          // Grouping function
          const groupProducts = (prods) => {
            const groups = {};
            prods.forEach(p => {
              const key = `${p.brand?.toLowerCase() || 'no-brand'}-${p.name?.toLowerCase()}`;
              if (!groups[key]) {
                groups[key] = {
                  id: p.id,
                  name: p.name,
                  brand: p.brand,
                  category_id: p.category_id,
                  variants: []
                };
              }
              groups[key].variants.push(p);
            });
            return Object.values(groups).map(group => ({
              ...group,
              variants: group.variants.sort((a, b) => {
                const getNum = (s) => parseFloat(s?.replace(/[^0-9.]/g, '') || 0);
                return getNum(a.weight) - getNum(b.weight);
              })
            }));
          };

          const productsByCategory = {};
          categoriesData.forEach(cat => {
            const catProds = productsData.filter(p => p.category_id === cat.id);
            productsByCategory[cat.id] = groupProducts(catProds);
          });
          setProducts(productsByCategory);
        }

        setLoading(false);
      } catch (error) {
        console.error('Error fetching data:', error);
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  useEffect(() => {
    if (searchQuery) {
      const allGroups = Object.values(products).flat();
      const filtered = allGroups.filter(group =>
        group.variants.some(v => v.name.toLowerCase().includes(searchQuery.toLowerCase()))
      );
      setFilteredProducts(filtered);
    } else {
      setFilteredProducts([]);
    }
  }, [searchQuery, products]);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentBanner((prev) => (prev + 1) % banners.length);
    }, 4000);
    return () => clearInterval(timer);
  }, [banners.length]);

  const getCartItem = (productId) => state.items.find(item => item.id === productId);

  return (
    <div className="min-h-screen bg-gray-50/50">
      <div className="max-w-7xl mx-auto px-4 py-5 space-y-8">

        {/* Hero Banner */}
        <div className="relative rounded-3xl overflow-hidden shadow-xl bg-gray-900 h-[220px] sm:h-[280px] md:h-[360px]">
          <AnimatePresence mode="wait">
            <motion.img
              key={currentBanner}
              src={banners[currentBanner]?.image}
              alt={banners[currentBanner]?.title}
              className="absolute inset-0 w-full h-full object-cover"
              initial={{ opacity: 0, scale: 1.05 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.6 }}
            />
          </AnimatePresence>
          <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/30 to-transparent" />
          <div className="absolute inset-0 flex items-end pb-10 sm:pb-12">
            <div className="px-6 sm:px-10 md:px-14 max-w-lg">
              <AnimatePresence mode="wait">
                <motion.div
                  key={currentBanner}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.5 }}
                >
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-widest text-white bg-white/20 backdrop-blur-sm px-3 py-1 rounded-full mb-3">
                    <Sparkles size={12} />
                    Featured
                  </span>
                  <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-white leading-tight mb-2">
                    {banners[currentBanner]?.title}
                  </h2>
                  <p className="text-sm sm:text-base text-white/70 mb-4 line-clamp-2">
                    {banners[currentBanner]?.description}
                  </p>
                  <button
                    onClick={() => navigate('/products')}
                    className="inline-flex items-center gap-2 bg-white text-gray-900 px-5 py-2.5 rounded-xl text-sm font-semibold hover:bg-gray-800 hover:text-white transition-all duration-300 shadow-lg"
                  >
                    {banners[currentBanner]?.buttonText || 'Shop Now'}
                    <ChevronRight size={16} />
                  </button>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
          {/* Dots */}
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-1.5">
            {banners.map((_, i) => (
              <button
                key={i}
                onClick={() => setCurrentBanner(i)}
                className={`h-1.5 rounded-full transition-all duration-500 ${i === currentBanner ? 'bg-white w-6' : 'bg-white/40 w-1.5 hover:bg-white/60'
                  }`}
              />
            ))}
          </div>
        </div>

        {/* Categories */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <div className="w-1 h-6 bg-primary rounded-full" />
              <h2 className="text-lg font-bold text-gray-800">Shop by Category</h2>
            </div>
            <Link to="/products" className="text-xs font-semibold text-gray-900 hover:underline flex items-center gap-0.5">
              View All <ChevronRight size={14} />
            </Link>
          </div>

          <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-3 sm:gap-4">
            {categories.map((category, i) => (
              <motion.div
                key={category.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.03, duration: 0.3 }}
              >
                <Link
                  to={`/category/${category.id}`}
                  className="group flex flex-col items-center"
                >
                  <div className="w-full aspect-square max-w-[110px] bg-white rounded-2xl overflow-hidden flex items-center justify-center group-hover:shadow-xl group-hover:-translate-y-1.5 transition-all duration-500">
                    <img
                      src={category.image}
                      alt={category.name}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                    />
                  </div>
                  <p className="text-[11px] sm:text-xs font-semibold text-gray-600 group-hover:text-primary text-center mt-2 transition-colors line-clamp-2">
                    {category.name}
                  </p>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Product Sections by Category */}
        <div className="space-y-8">
          {categories.map((category) => {
            const sectionProducts = products[category.id]?.slice(0, 6) || [];
            if (sectionProducts.length === 0) return null;

            return (
              <div key={category.id}>
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <h2 className="text-lg font-bold text-gray-800">{category.name}</h2>
                  </div>
                  <Link
                    to={`/category/${category.id}`}
                    className="text-xs font-semibold text-gray-900 hover:underline flex items-center gap-0.5"
                  >
                    See All <ChevronRight size={14} />
                  </Link>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3 sm:gap-4">
                  {sectionProducts.map((group, idx) => (
                    <ProductCard
                      key={group.id}
                      group={group}
                      index={idx}
                      useCart={useCart}
                      navigate={navigate}
                    />
                  ))}
                </div>
              </div>
            );
          })}
        </div>

        {/* Search Results */}
        {searchQuery && filteredProducts.length > 0 && (
          <div>
            <h2 className="text-lg font-bold text-gray-800 mb-4">Search Results</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3 sm:gap-4">
              {filteredProducts.map((group, idx) => (
                <ProductCard
                  key={group.id}
                  group={group}
                  index={idx}
                  useCart={useCart}
                  navigate={navigate}
                />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Categories;