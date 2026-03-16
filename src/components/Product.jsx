import React, { useState, useEffect } from 'react';
import { Search, Package, SlidersHorizontal, ChevronDown, Check, X, SortAsc, Filter } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { supabase } from '../lib/supabase';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import ProductCard from './ProductCard';

const Products = () => {
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const { state, dispatch } = useCart();
  const navigate = useNavigate();

  // Filter & Sort States
  const [sortBy, setSortBy] = useState('default');
  const [selectedBrand, setSelectedBrand] = useState('all');
  const [showInStockOnly, setShowInStockOnly] = useState(false);
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [isSortOpen, setIsSortOpen] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const { data: catData } = await supabase.from('categories').select('*').order('name');
        setCategories(catData || []);
        const { data: prodData } = await supabase.from('products').select('*, categories(name)');
        setProducts(prodData || []);
      } catch (error) {
        console.error('Error fetching data:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  // Derived Values
  const brands = React.useMemo(() => {
    const uniqueBrands = new Set(products.map(p => p.brand).filter(Boolean));
    return ['all', ...Array.from(uniqueBrands)];
  }, [products]);

  const filteredAndSortedProducts = React.useMemo(() => {
    let result = [...products];

    // Filter by Search Query
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      result = result.filter(p =>
        p.name.toLowerCase().includes(q) ||
        (p.description || '').toLowerCase().includes(q)
      );
    }

    // Filter by Category
    if (selectedCategory !== 'all') {
      result = result.filter(p => String(p.category_id) === String(selectedCategory));
    }

    // Filter by Brand
    if (selectedBrand !== 'all') {
      result = result.filter(p => p.brand === selectedBrand);
    }

    // Filter by Stock
    if (showInStockOnly) {
      result = result.filter(p => p.stock > 0);
    }

    // Grouping logic: brand + name
    const groups = {};
    result.forEach(p => {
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

    // Sort variants within each group by weight (numeric)
    Object.values(groups).forEach(group => {
      group.variants.sort((a, b) => {
        const getNum = (s) => parseFloat(s?.replace(/[^0-9.]/g, '') || 0);
        return getNum(a.weight) - getNum(b.weight);
      });
    });

    let finalGroups = Object.values(groups);

    // Sort Groups
    switch (sortBy) {
      case 'price_low':
        finalGroups.sort((a, b) => {
          const priceA = a.variants[0].discounted_price || a.variants[0].price;
          const priceB = b.variants[0].discounted_price || b.variants[0].price;
          return priceA - priceB;
        });
        break;
      case 'price_high':
        finalGroups.sort((a, b) => {
          const priceA = a.variants[0].discounted_price || a.variants[0].price;
          const priceB = b.variants[0].discounted_price || b.variants[0].price;
          return priceB - priceA;
        });
        break;
      case 'newest':
        finalGroups.sort((a, b) => new Date(b.variants[0].created_at) - new Date(a.variants[0].created_at));
        break;
      default:
        break;
    }

    return finalGroups;
  }, [products, searchQuery, selectedCategory, selectedBrand, showInStockOnly, sortBy]);

  const getCartItem = (productId) => state.items.find(item => item.id === productId);

  if (loading) return (
    <div className="min-h-screen flex flex-col items-center justify-center">
      <div className="w-10 h-10 border-3 border-primary/20 border-t-primary rounded-full animate-spin" />
      <p className="text-sm text-gray-400 mt-4">Loading products...</p>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50/50">
      <div className="max-w-7xl mx-auto px-4 py-6 space-y-5">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-800">All Products</h1>
            <p className="text-sm text-gray-400 mt-0.5">{filteredAndSortedProducts.length} products found</p>
          </div>

          <div className="relative w-full max-w-md">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
            <input
              type="text"
              placeholder="Search products..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-gray-50 border border-gray-200 rounded-2xl pl-10 pr-4 py-2.5 text-sm focus:ring-2 focus:ring-gray-200 focus:border-gray-400 outline-none transition-all shadow-sm"
            />
          </div>
        </div>

        {/* Filter Bar */}
        <div className="flex flex-wrap items-center gap-2 pb-2">
          {/* Brand Filter */}
          <div className="relative">
            <button
              onClick={() => { setIsFilterOpen(!isFilterOpen); setIsSortOpen(false); }}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold border transition-all ${selectedBrand !== 'all' ? 'bg-gray-800 text-white border-gray-800 shadow-md shadow-gray-200' : 'bg-gray-50 border-gray-200 text-gray-600 hover:border-gray-300'}`}
            >
              <SlidersHorizontal size={14} />
              {selectedBrand === 'all' ? 'Brands' : selectedBrand}
              <ChevronDown size={14} className={`transition-transform duration-200 ${isFilterOpen ? 'rotate-180' : ''}`} />
            </button>

            <AnimatePresence>
              {isFilterOpen && (
                <>
                  <div className="fixed inset-0 z-30" onClick={() => setIsFilterOpen(false)} />
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 10 }}
                    className="absolute top-full left-0 mt-2 w-48 bg-white rounded-2xl shadow-xl border border-gray-100 py-2 z-40 max-h-64 overflow-y-auto"
                  >
                    {brands.map(brand => (
                      <button
                        key={brand}
                        onClick={() => { setSelectedBrand(brand); setIsFilterOpen(false); }}
                        className="flex items-center justify-between w-full px-4 py-2.5 text-sm text-gray-600 hover:bg-gray-50 capitalize"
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
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 10 }}
                    className="absolute top-full left-0 mt-2 w-52 bg-white rounded-2xl shadow-xl border border-gray-100 py-2 z-40"
                  >
                    {[
                      { id: 'default', label: 'Default' },
                      { id: 'price_low', label: 'Price: Low to High' },
                      { id: 'price_high', label: 'Price: High to Low' },
                      { id: 'newest', label: 'Newest Arrivals' }
                    ].map(option => (
                      <button
                        key={option.id}
                        onClick={() => { setSortBy(option.id); setIsSortOpen(false); }}
                        className="flex items-center justify-between w-full px-4 py-2.5 text-sm text-gray-600 hover:bg-gray-50"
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

          {/* Availability Toggle */}
          <button
            onClick={() => setShowInStockOnly(!showInStockOnly)}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all border ${showInStockOnly ? 'bg-gray-800 border-gray-800 text-white shadow-md shadow-gray-200' : 'bg-gray-50 border-gray-200 text-gray-600 hover:border-gray-300'}`}
          >
            <div className={`w-3.5 h-3.5 rounded border-2 flex items-center justify-center transition-colors ${showInStockOnly ? 'bg-white border-white' : 'border-gray-300'}`}>
              {showInStockOnly && <Check size={10} className="text-gray-900 font-black" />}
            </div>
            In Stock Only
          </button>

          {/* Active Filters Clear */}
          {(selectedBrand !== 'all' || sortBy !== 'default' || showInStockOnly || searchQuery || selectedCategory !== 'all') && (
            <button
              onClick={() => {
                setSelectedBrand('all');
                setSortBy('default');
                setShowInStockOnly(false);
                setSearchQuery('');
                setSelectedCategory('all');
              }}
              className="flex items-center gap-1.5 px-3 py-2 text-xs font-bold text-red-500 hover:text-red-600 transition-colors uppercase tracking-wider"
            >
              <X size={14} />
              Clear All
            </button>
          )}
        </div>

        {/* Categories Chips */}
        <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide border-b border-gray-100">
          <button
            onClick={() => setSelectedCategory('all')}
            className={`flex-shrink-0 px-5 py-2.5 rounded-xl text-sm font-semibold transition-all ${selectedCategory === 'all'
              ? 'bg-gray-800 text-white shadow-lg shadow-gray-200'
              : 'bg-white text-gray-500 border border-gray-200 hover:border-gray-300'
              }`}
          >
            All Categories
          </button>
          {categories.map(category => (
            <button
              key={category.id}
              onClick={() => setSelectedCategory(category.id)}
              className={`flex-shrink-0 px-5 py-2.5 rounded-xl text-sm font-semibold transition-all ${selectedCategory === category.id
                ? 'bg-gray-800 text-white shadow-lg shadow-gray-200'
                : 'bg-white text-gray-500 border border-gray-200 hover:border-gray-300'
                }`}
            >
              {category.name}
            </button>
          ))}
        </div>

        {/* Grid */}
        <motion.div layout className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 sm:gap-4">
          <AnimatePresence mode="popLayout">
            {filteredAndSortedProducts.map((group, i) => (
              <ProductCard
                key={group.id}
                group={group}
                index={i}
                useCart={useCart}
                navigate={navigate}
              />
            ))}
          </AnimatePresence>
        </motion.div>

        {filteredAndSortedProducts.length === 0 && (
          <div className="flex flex-col items-center justify-center py-20 bg-white rounded-3xl border border-gray-100 shadow-sm">
            <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mb-3">
              <SlidersHorizontal size={24} className="text-gray-300" />
            </div>
            <h3 className="font-bold text-gray-800">No products match filters</h3>
            <p className="text-sm text-gray-400 mt-1">Try changing your filters, category, or search query</p>
            <button
              onClick={() => {
                setSelectedBrand('all');
                setSortBy('default');
                setShowInStockOnly(false);
                setSearchQuery('');
                setSelectedCategory('all');
              }}
              className="mt-4 px-4 py-2 text-sm font-semibold text-primary hover:bg-primary/5 rounded-xl transition-all"
            >
              Reset All Filters
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default Products;