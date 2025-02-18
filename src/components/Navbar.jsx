import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { getAuth, signOut } from "firebase/auth";
import { Search, X, ShoppingCart, LogOut, ChevronDown, User, Package, Settings, LogIn } from "lucide-react";
import { useCart } from "../context/CartContext";

const Navbar = ({ setIsAuthenticated }) => {  
  const { state, dispatch } = useCart();
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [showResults, setShowResults] = useState(false);
  const [user, setUser] = useState(null);
  const navigate = useNavigate();
  const totalItems = state.items.reduce((sum, item) => sum + item.quantity, 0);
  const totalAmount = state.items.reduce((sum, item) => sum + item.discountedPrice * item.quantity, 0);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  
  const suggestedTerms = ["apple", "banana", "mango", "laptop", "mobile", "shoes"]; // Example terms

  useEffect(() => {
    // Handle stored user authentication
    const storedUser = localStorage.getItem("user");
    if (storedUser) {
      setUser(JSON.parse(storedUser));
      setIsAuthenticated(true);
    }
  }, []);

  useEffect(() => {
    const fetchSearchResults = async () => {
      if (searchQuery.trim().length === 0) {
        setSearchResults([]);
        setShowResults(false);
        return;
      }

      try {
        const response = await fetch('https://products.jogisuperstore.com/api/products');
        const data = await response.json();

        if (!Array.isArray(data)) {
          console.error("Unexpected API response:", data);
          return;
        }

        const filtered = data.filter(product =>
          product.name?.toLowerCase().includes(searchQuery.toLowerCase())
        );

        setSearchResults(filtered);
        setShowResults(filtered.length > 0);
      } catch (error) {
        console.error("Error fetching search results:", error);
      }
    };

    fetchSearchResults();
  }, [searchQuery]); 

  // Add click outside handler
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (!event.target.closest('.user-menu')) {
        setIsDropdownOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = () => {
    const auth = getAuth();
    signOut(auth)
      .then(() => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        setIsAuthenticated(false);
        setUser(null);
        navigate("/login");
      })
      .catch((error) => console.error("Logout Error:", error));
  };

  return (
    <nav className="bg-white shadow-md sticky top-0 z-50">
      <div className="container mx-auto px-4">
        {/* Main Navbar Content */}
        <div className="flex items-center justify-between py-4">
          {/* Logo */}
          <div className="flex-shrink-0">
            <Link 
              to="/" 
              className="flex items-center space-x-2"
            >
              <img src="/logo.png" className="h-12 w-auto" alt="Logo" />
            </Link>
          </div>

          {/* Search Bar */}
          <div className="flex-1 max-w-2xl mx-6">
            <div className="relative">
              <div className="flex items-center gap-3 bg-gray-50 rounded-full px-4 py-2 border border-gray-200 hover:border-primary/50 transition-colors duration-200">
                <Search className="text-gray-400" size={20} />
                <input
                  type="text"
                  placeholder="Search for products..."
                  className="w-full bg-transparent outline-none text-gray-700 placeholder-gray-400"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
                {searchQuery && (
                  <button 
                    onClick={() => setSearchQuery("")}
                    className="p-1 hover:bg-gray-200 rounded-full transition-colors duration-200"
                  >
                    <X size={16} className="text-gray-400" />
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Right Side Actions */}
          <div className="flex items-center gap-6">
            {/* Cart Button */}
            <button
              onClick={() => dispatch({ type: "OPEN_CART" })}
              className="flex items-center gap-3 bg-primary/10 hover:bg-primary/15 text-primary px-4 py-2 rounded-full transition-all duration-300"
            >
              <div className="relative">
                <ShoppingCart size={20} />
                {totalItems > 0 && (
                  <span className="absolute -top-3 -right-3 bg-primary text-gray-800 text-xs w-5 h-5 flex items-center justify-center rounded-full">
                    {totalItems}
                  </span>
                )}
              </div>
              <div className="hidden md:flex flex-col items-start">
                <span className="text-sm font-medium">₹{totalAmount}</span>
                <span className="text-xs opacity-90">{totalItems} items</span>
              </div>
            </button>

            {/* Updated User Menu */}
            {user ? (
              <div className="relative user-menu">
                <button 
                  onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                  className="flex items-center gap-3 hover:opacity-80 transition-opacity"
                >
                  <img 
                    src={user.photoURL || `https://ui-avatars.com/api/?name=${user.email}`} 
                    alt="Profile"
                    className="w-10 h-10 rounded-full border-2 border-primary/20"
                  />
                  <div className="hidden md:block text-left">
                    <p className="text-sm font-medium text-gray-700">
                      {user.displayName || user.email}
                    </p>
                    <p className="text-xs text-gray-500">View Account</p>
                  </div>
                  <ChevronDown 
                    size={16} 
                    className={`text-gray-400 transition-transform duration-200 ${
                      isDropdownOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {/* Dropdown Menu */}
                {isDropdownOpen && (
                  <div className="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-lg py-2 border border-gray-100 transition-all duration-200 z-50">
                    <div className="px-4 py-2 border-b border-gray-100">
                      <p className="text-sm font-medium text-gray-800">
                        {user.displayName || 'User'}
                      </p>
                      <p className="text-xs text-gray-500">{user.email}</p>
                    </div>
                    
                    <div className="py-2">
                      <button 
                        onClick={() => {
                          navigate('/profile');
                          setIsDropdownOpen(false);
                        }}
                        className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2"
                      >
                        <User size={16} />
                        <span>Profile</span>
                      </button>
                      
                      <button 
                        onClick={() => {
                          navigate('/orders');
                          setIsDropdownOpen(false);
                        }}
                        className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2"
                      >
                        <Package size={16} />
                        <span>My Orders</span>
                      </button>
                      
                      <button 
                        onClick={() => {
                          navigate('/settings');
                          setIsDropdownOpen(false);
                        }}
                        className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2"
                      >
                        <Settings size={16} />
                        <span>Settings</span>
                      </button>
                    </div>
                    
                    <div className="border-t border-gray-100 pt-2">
                      <button
                        onClick={() => {
                          handleLogout();
                          setIsDropdownOpen(false);
                        }}
                        className="w-full px-4 py-2 text-left text-sm text-red-600 hover:bg-red-50 flex items-center gap-2"
                      >
                        <LogOut size={16} />
                        <span>Sign Out</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <Link 
                to="/login"
                className="flex items-center gap-2 text-primary hover:text-primary-dark transition-colors"
              >
                <LogIn size={20} />
                <span>Sign In</span>
              </Link>
            )}
          </div>
        </div>

        {/* Search Results Dropdown */}
        {showResults && (
          <div className="absolute left-0 right-0 bg-white mt-2 rounded-lg shadow-xl max-h-[80vh] overflow-y-auto border border-gray-100">
            {/* Suggested Terms */}
            {searchQuery && suggestedTerms.filter(term => term.includes(searchQuery.toLowerCase())).length > 0 && (
              <div className="p-4 border-b border-gray-100">
                <div className="flex gap-2 flex-wrap">
                  {suggestedTerms
                    .filter(term => term.includes(searchQuery.toLowerCase()))
                    .map(term => (
                      <button
                        key={term}
                        onClick={() => setSearchQuery(term)}
                        className="px-3 py-1.5 bg-gray-50 hover:bg-gray-100 rounded-full text-sm text-gray-700 transition-colors duration-200"
                      >
                        {term}
                      </button>
                    ))}
                </div>
              </div>
            )}

            {/* Search Results Grid */}
            <div className="p-4">
              <h3 className="text-sm font-medium text-gray-700 mb-4">
                Showing results for "{searchQuery}"
              </h3>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {searchResults.map((product) => (
                  <div 
                    key={product.id} 
                    className="bg-white rounded-lg p-4 border border-gray-100 hover:border-primary/30 transition-all duration-200 hover:shadow-md"
                  >
                    <img
                      src={product.image}
                      alt={product.name}
                      className="w-full aspect-square object-contain mb-3"
                    />
                    <h3 className="text-sm font-medium text-gray-800 line-clamp-2">{product.name}</h3>
                    <p className="text-xs text-gray-500 mt-1">{product.weight}</p>
                    <div className="flex justify-between items-center mt-3">
                      <div className="flex flex-col">
                        <span className="font-semibold text-gray-900">₹{product.discountedPrice}</span>
                        {product.originalPrice > product.discountedPrice && (
                          <span className="text-xs text-gray-400 line-through">
                            ₹{product.originalPrice}
                          </span>
                        )}
                      </div>
                      <button
                        onClick={() => dispatch({ type: 'ADD_ITEM', payload: product })}
                        className="px-4 py-1.5 text-sm text-primary border border-primary/30 rounded-full hover:bg-primary hover:text-white transition-all duration-200"
                      >
                        Add
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
