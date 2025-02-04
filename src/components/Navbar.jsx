import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { getAuth, signOut } from "firebase/auth";
import { Search, X, ShoppingCart, LogOut } from "lucide-react";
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
    <nav className="bg-white shadow-sm sticky top-0 z-50">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between py-2">
          
          {/* Logo on the left */}
          <div className="flex-shrink-0">
            <Link to="/" className="text-xl font-bold text-gray-800">
              <img src="/logo.png" className="h-22" alt="Logo" />
            </Link>
          </div>

          {/* Right Side: Cart and Logout Buttons */}
          <div className="flex items-center gap-4">
            {/* Cart Button */}
            <button
              onClick={() => dispatch({ type: "OPEN_CART" })}
              className="flex items-center gap-2 bg-green-600 text-white px-2 py-2 rounded-lg focus:outline-none"
            >
              <ShoppingCart size={20} />
              <span>{totalItems} Items</span>
              <span>₹{totalAmount}</span>
            </button>

            {/* Logout Button */}
            {user && (
              <button
                onClick={handleLogout}
                className="flex items-center gap-2 text-red-600 hover:text-red-800 focus:outline-none"
              >
                <LogOut size={20} />
              </button>
            )}
          </div>

        </div>

        {/* Search Bar */}
        <div className="relative mt-4">
          <div className="flex items-center gap-4 bg-gray-100 rounded-lg px-4 py-2">
            <Search className="text-gray-400" size={20} />
            <input
              type="text"
              placeholder="Search for products"
              className="w-full bg-transparent outline-none"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            {searchQuery && (
              <button onClick={() => setSearchQuery("")}>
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
                      <img
                        src={product.image}
                        alt={product.name}
                        className="w-full aspect-square object-contain mb-2"
                      />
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
                        <button
                          onClick={() => dispatch({ type: 'ADD_ITEM', payload: product })}
                          className="px-4 py-1 text-sm text-green-600 border border-gray-300 rounded hover:border-green-600"
                        >
                          ADD
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

      </div>
    </nav>
  );
};

export default Navbar;
