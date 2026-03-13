import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, AlertCircle, Package, SlidersHorizontal, ChevronDown, Check, X, SortAsc } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { getAuth, onAuthStateChanged } from 'firebase/auth';
import { supabase } from '../lib/supabase';
import { motion, AnimatePresence, useScroll, useTransform } from 'framer-motion';
import { ShoppingBag, TrendingUp, Sparkles, Filter, ChevronRight } from 'lucide-react';

const CategoryProducts = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [products, setProducts] = useState([]);
  const [category, setCategory] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { state, dispatch } = useCart();

  const { scrollY } = useScroll();
  const headerOpacity = useTransform(scrollY, [0, 200], [1, 0]);
  const headerScale = useTransform(scrollY, [0, 200], [1, 0.95]);

  // Filter & Sort States
  const [sortBy, setSortBy] = useState('default'); // 'default', 'price_low', 'price_high', 'newest'
  const [selectedBrand, setSelectedBrand] = useState('all');
  const [showInStockOnly, setShowInStockOnly] = useState(false);
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [isSortOpen, setIsSortOpen] = useState(false);

  const handleBack = () => {
    sessionStorage.removeItem('lastCategoryRoute');
    navigate('/');
  };


  useEffect(() => {
    const fetchCategoryData = async () => {
      try {
        setLoading(true);
        setError(null);

        // Fetch category details
        const { data: catData, error: catError } = await supabase
          .from('categories')
          .select('*')
          .eq('id', id)
          .single();

        if (catError) throw catError;
        setCategory(catData);

        // Fetch products in this category
        const { data: prodData, error: prodError } = await supabase
          .from('products')
          .select('*')
          .eq('category_id', id);

        if (prodError) throw prodError;
        setProducts(prodData || []);

      } catch (err) {
        console.error('Error fetching category products:', err);
        setError('Failed to load category products');
      } finally {
        setLoading(false);
      }
    };

    if (id) fetchCategoryData();
  }, [id]);

  // Derived Values
  const brands = React.useMemo(() => {
    const uniqueBrands = new Set(products.map(p => p.brand).filter(Boolean));
    return ['all', ...Array.from(uniqueBrands)];
  }, [products]);

  const filteredAndSortedProducts = React.useMemo(() => {
    let result = [...products];

    // Filter by Brand
    if (selectedBrand !== 'all') {
      result = result.filter(p => p.brand === selectedBrand);
    }

    // Filter by Stock
    if (showInStockOnly) {
      result = result.filter(p => p.stock > 0);
    }

    // Sort
    switch (sortBy) {
      case 'price_low':
        result.sort((a, b) => (a.discounted_price || a.price) - (b.discounted_price || b.price));
        break;
      case 'price_high':
        result.sort((a, b) => (b.discounted_price || b.price) - (a.discounted_price || a.price));
        break;
      case 'newest':
        result.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
        break;
      default:
        break;
    }

    return result;
  }, [products, selectedBrand, showInStockOnly, sortBy]);

  const getCartItem = (productId) => state.items.find(item => item.id === productId);

  if (loading) return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50/50">
      <div className="w-10 h-10 border-3 border-primary/20 border-t-primary rounded-full animate-spin" />
      <p className="text-sm text-gray-400 mt-4">Loading...</p>
    </div>
  );

  if (error) return (
    <div className="min-h-screen bg-gray-50/50">
      <div className="max-w-7xl mx-auto px-4 py-6">
        <button onClick={handleBack} className="flex items-center gap-2 text-sm text-gray-500 hover:text-gray-900 mb-6 transition-colors">
          <ArrowLeft size={16} /> Back
        </button>
        <div className="flex flex-col items-center justify-center py-20">
          <div className="w-16 h-16 bg-amber-50 rounded-full flex items-center justify-center mb-3">
            <AlertCircle size={24} className="text-amber-500" />
          </div>
          <h3 className="font-bold text-gray-800 mb-1">{error}</h3>
          <p className="text-sm text-gray-400 mb-4">Try going back and selecting another category</p>
          <button onClick={handleBack} className="px-5 py-2.5 bg-gray-900 hover:bg-gray-800 text-white rounded-xl text-sm font-semibold shadow-lg shadow-gray-200/50">
            Return Home
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50/50">
      {/* Hero Section */}
      <section className="relative overflow-hidden pt-12 pb-24">
        <div className="absolute inset-0 bg-gradient-to-b from-primary/5 via-transparent to-transparent -z-10" />
        <div className="max-w-4xl mx-auto px-4 text-center">
          <motion.div
            style={{ opacity: headerOpacity, scale: headerScale }}
            className="space-y-6"
          >
            <motion.button
              onClick={handleBack}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="inline-flex items-center gap-2 text-xs font-semibold text-gray-400 hover:text-primary transition-all mb-4 px-4 py-1.5 rounded-full bg-white/50 border border-gray-100 hover:border-primary/20 backdrop-blur-sm"
            >
              <ArrowLeft size={14} /> Back to Categories
            </motion.button>

            <div className="space-y-4">
              <motion.h1
                className="text-5xl md:text-7xl font-black text-gray-900 tracking-tight"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
              >
                {category?.name || 'Category'}
              </motion.h1>
              <motion.p
                className="text-base md:text-lg text-gray-500 max-w-2xl mx-auto leading-relaxed"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
              >
                {category?.description || `Premium selection of ${category?.name?.toLowerCase() || 'supplements'} crafted for your goals.`}
              </motion.p>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 -mt-10 sm:-mt-14 space-y-8 pb-20">
        {/* Sticky Filter Bar */}
        <motion.div
          className="sticky top-20 z-30 py-3 bg-white/80 backdrop-blur-xl border border-gray-100 rounded-2xl shadow-sm px-4 flex flex-wrap items-center justify-between gap-4"
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
        >
          <div className="flex flex-wrap items-center gap-2">
            {/* Brand Filter */}
            <div className="relative">
              <button
                onClick={() => { setIsFilterOpen(!isFilterOpen); setIsSortOpen(false); }}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold border transition-all ${selectedBrand !== 'all' ? 'bg-gray-800 text-white border-gray-800 shadow-md shadow-gray-200' : 'bg-gray-50 border-gray-200 text-gray-600 hover:border-gray-300'}`}
              >
                <Filter size={14} />
                {selectedBrand === 'all' ? 'Brands' : selectedBrand}
                <ChevronDown size={14} className={`transition-transform duration-200 ${isFilterOpen ? 'rotate-180' : ''}`} />
              </button>

              <AnimatePresence>
                {isFilterOpen && (
                  <>
                    <div className="fixed inset-0 z-30" onClick={() => setIsFilterOpen(false)} />
                    <motion.div
                      initial={{ opacity: 0, y: 10, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 10, scale: 0.95 }}
                      className="absolute top-full left-0 mt-2 w-52 bg-white rounded-2xl shadow-2xl border border-gray-100 py-2 z-40 max-h-72 overflow-y-auto"
                    >
                      <div className="px-3 py-2 border-b border-gray-50 flex items-center justify-between">
                        <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Select Brand</span>
                        {selectedBrand !== 'all' && (
                          <button onClick={() => setSelectedBrand('all')} className="text-[10px] text-gray-900 font-bold hover:underline">Reset</button>
                        )}
                      </div>
                      {brands.map(brand => (
                        <button
                          key={brand}
                          onClick={() => { setSelectedBrand(brand); setIsFilterOpen(false); }}
                          className="flex items-center justify-between w-full px-4 py-2.5 text-sm text-gray-600 hover:bg-gray-50 transition-colors capitalize font-medium"
                        >
                          {brand === 'all' ? 'All Brands' : brand}
                          {selectedBrand === brand && <Check size={14} className="text-gray-900" />}
                        </button>
                      ))}
                    </motion.div>
                  </>
                )}
              </AnimatePresence>
            </div>

            {/* Sort Menu */}
            <div className="relative">
              <button
                onClick={() => { setIsSortOpen(!isSortOpen); setIsFilterOpen(false); }}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold border transition-all ${sortBy !== 'default' ? 'bg-gray-800 text-white border-gray-800 shadow-md shadow-gray-200' : 'bg-gray-50 border-gray-200 text-gray-600 hover:border-gray-300'}`}
              >
                <SortAsc size={14} />
                {sortBy === 'default' ? 'Sort By' : sortBy === 'price_low' ? 'Low to High' : sortBy === 'price_high' ? 'High to Low' : 'Newest'}
                <ChevronDown size={14} className={`transition-transform duration-200 ${isSortOpen ? 'rotate-180' : ''}`} />
              </button>

              <AnimatePresence>
                {isSortOpen && (
                  <>
                    <div className="fixed inset-0 z-30" onClick={() => setIsSortOpen(false)} />
                    <motion.div
                      initial={{ opacity: 0, y: 10, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 10, scale: 0.95 }}
                      className="absolute top-full left-0 mt-2 w-56 bg-white rounded-2xl shadow-2xl border border-gray-100 py-2 z-40"
                    >
                      <div className="px-3 py-2 border-b border-gray-50">
                        <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Sort Order</span>
                      </div>
                      {[
                        { id: 'default', label: 'Recommended' },
                        { id: 'price_low', label: 'Price: Low to High' },
                        { id: 'price_high', label: 'Price: High to Low' },
                        { id: 'newest', label: 'Newest Arrivals' }
                      ].map(option => (
                        <button
                          key={option.id}
                          onClick={() => { setSortBy(option.id); setIsSortOpen(false); }}
                          className="flex items-center justify-between w-full px-4 py-2.5 text-sm text-gray-600 hover:bg-gray-50 transition-colors font-medium"
                        >
                          {option.label}
                          {sortBy === option.id && <Check size={14} className="text-gray-900" />}
                        </button>
                      ))}
                    </motion.div>
                  </>
                )}
              </AnimatePresence>
            </div>

            {/* In Stock Only */}
            <button
              onClick={() => setShowInStockOnly(!showInStockOnly)}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all border ${showInStockOnly ? 'bg-gray-800 border-gray-800 text-white shadow-md shadow-gray-200' : 'bg-gray-50 border-gray-200 text-gray-600 hover:border-gray-300'}`}
            >
              <div className={`w-3.5 h-3.5 rounded border-2 flex items-center justify-center transition-colors ${showInStockOnly ? 'bg-white border-white' : 'border-gray-300'}`}>
                {showInStockOnly && <Check size={10} className="text-gray-900 font-black" />}
              </div>
              In Stock Only
            </button>
          </div>

          <div className="flex items-center gap-4">
            <div className="hidden sm:flex flex-col items-end">
              <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Results</span>
              <span className="text-sm font-bold text-gray-900">{filteredAndSortedProducts.length} items found</span>
            </div>
            {(selectedBrand !== 'all' || sortBy !== 'default' || showInStockOnly) && (
              <button
                onClick={() => { setSelectedBrand('all'); setSortBy('default'); setShowInStockOnly(false); }}
                className="flex items-center gap-1 px-2 py-1 text-[10px] font-bold text-red-500 hover:bg-red-50 rounded-lg uppercase tracking-wider transition-colors"
              >
                <X size={12} /> Clear All
              </button>
            )}
          </div>
        </motion.div>

        {/* Grid */}
        <motion.div
          layout
          className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 sm:gap-6"
        >
          <AnimatePresence mode="popLayout">
            {filteredAndSortedProducts.map((product, i) => {
              const cartItem = getCartItem(product.id);
              const displayPrice = product.discounted_price || product.price;
              const hasDiscount = product.discounted_price && product.discounted_price < product.price;
              const isOutOfStock = product.stock <= 0;

              return (
                <motion.div
                  layout
                  key={product.id}
                  initial={{ opacity: 0, scale: 0.9, y: 20 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.9, y: 10 }}
                  transition={{ duration: 0.3, delay: i * 0.05 }}
                >
                  <Link
                    to={`/products/${product.id}`}
                    className={`group bg-white rounded-[2rem] border border-gray-100 shadow-sm overflow-hidden hover:shadow-2xl hover:shadow-gray-200/50 hover:border-primary/20 transition-all duration-500 block relative h-full flex flex-col ${isOutOfStock ? 'opacity-75' : ''}`}
                  >
                    {/* Image Area */}
                    <div className="p-3 flex-shrink-0">
                      <div className="relative aspect-square bg-gray-50/50 rounded-[1.5rem] flex items-center justify-center overflow-hidden group-hover:bg-gray-50 transition-colors duration-500">
                        <img
                          src={product.image}
                          alt={product.name}
                          className={`max-h-[80%] w-auto object-contain group-hover:scale-110 transition-transform duration-700 ease-out select-none ${isOutOfStock ? 'grayscale opacity-50' : ''}`}
                        />
                        {hasDiscount && !isOutOfStock && (
                          <div className="absolute top-3 right-3">
                            <span className="bg-red-500 text-white text-[9px] font-black px-2 py-1 rounded-lg shadow-lg shadow-red-500/20">
                              -{Math.round(((product.price - product.discounted_price) / product.price) * 100)}%
                            </span>
                          </div>
                        )}
                        {isOutOfStock && (
                          <div className="absolute inset-0 bg-white/40 backdrop-blur-[2px] flex items-center justify-center">
                            <span className="bg-gray-900 text-white text-[10px] font-black px-4 py-2 rounded-xl uppercase tracking-widest shadow-xl">Sold Out</span>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Content Area */}
                    <div className="px-5 pb-5 pt-1 flex flex-col flex-1">
                      <div className="flex-1 space-y-2">
                        <div className="flex items-center gap-1.5 overflow-hidden">
                          {product.brand && (
                            <span className="text-[9px] font-black uppercase tracking-widest text-primary/40 truncate">{product.brand}</span>
                          )}
                          <span className="w-1 h-1 rounded-full bg-gray-200 flex-shrink-0" />
                          {product.weight && (
                            <span className="text-[9px] font-bold text-gray-400 whitespace-nowrap">{product.weight}</span>
                          )}
                        </div>
                        <h3 className="text-sm font-bold text-gray-800 line-clamp-2 leading-tight group-hover:text-primary transition-colors">
                          {product.name}
                        </h3>
                      </div>

                      <div className="mt-4 pt-4 border-t border-gray-50 flex flex-col gap-3">
                        <div className="flex items-center justify-between">
                          <div className="flex flex-col">
                            <span className="text-lg font-black text-gray-900 tracking-tight">₹{displayPrice}</span>
                            {hasDiscount && (
                              <span className="text-[10px] text-gray-300 line-through font-medium">₹{product.price}</span>
                            )}
                          </div>
                          <div className="w-1.5 h-1.5 rounded-full bg-primary/20" />
                        </div>

                        <div className="w-full">
                          {isOutOfStock ? (
                            <div className="w-full h-10 rounded-xl bg-gray-50 flex items-center justify-center text-gray-300 font-bold text-[10px] uppercase tracking-widest border border-gray-100">
                              Out of Stock
                            </div>
                          ) : cartItem ? (
                            <div className="flex items-center justify-between bg-gray-900 rounded-xl p-1 shadow-lg shadow-gray-200" onClick={(e) => e.preventDefault()}>
                              <button
                                onClick={(e) => { e.preventDefault(); dispatch({ type: 'DECREASE_QUANTITY', payload: product.id }); }}
                                className="w-8 h-8 flex items-center justify-center text-white hover:bg-white/10 rounded-lg transition-colors text-lg font-bold"
                              >−</button>
                              <span className="text-xs font-black text-white">{cartItem.quantity}</span>
                              <button
                                onClick={(e) => { e.preventDefault(); dispatch({ type: 'INCREASE_QUANTITY', payload: product.id }); }}
                                className="w-8 h-8 flex items-center justify-center text-white hover:bg-white/10 rounded-lg transition-colors text-lg font-bold"
                              >+</button>
                            </div>
                          ) : (
                            <button
                              onClick={(e) => { e.preventDefault(); dispatch({ type: 'ADD_ITEM', payload: product }); }}
                              className="w-full h-11 bg-gray-900 text-white rounded-xl flex items-center justify-center gap-2 shadow-md hover:bg-primary hover:shadow-primary/20 transition-all active:scale-95 group/btn"
                            >
                              <ShoppingBag size={16} className="group-hover/btn:scale-110 transition-transform" />
                              <span className="text-xs font-bold uppercase tracking-wider">Buy Now</span>
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  </Link>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </motion.div>

        {/* Empty State */}
        {filteredAndSortedProducts.length === 0 && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex flex-col items-center justify-center py-32 bg-white rounded-[2.5rem] border border-gray-100 shadow-xl"
          >
            <div className="w-24 h-24 bg-gray-50 rounded-full flex items-center justify-center mb-6 relative">
              <div className="absolute inset-0 bg-primary/5 rounded-full animate-ping" />
              <Package size={40} className="text-gray-200" />
            </div>
            <h3 className="text-2xl font-bold text-gray-800 mb-2">No products found</h3>
            <p className="text-gray-400 text-center max-w-sm mb-8">
              We couldn't find any products matching your current filters. Try adjusting your selection.
            </p>
            <button
              onClick={() => { setSelectedBrand('all'); setSortBy('default'); setShowInStockOnly(false); }}
              className="px-8 py-3 bg-gray-900 text-white rounded-2xl font-bold shadow-xl shadow-gray-200 hover:bg-primary transition-all active:scale-95"
            >
              Reset All Filters
            </button>
          </motion.div>
        )}
      </div>
    </div>
  );
};


export default CategoryProducts;