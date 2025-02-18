import React, { useEffect, useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import Products from './components/Product';
import ProductDetails from './components/ProductDetails';
import Cart from './components/Cart';
import OrderConfirmation from './components/OrderConfirmation';
import Footer from './components/Footer';
import { CartProvider } from './context/CartContext';
import Categories from './components/Categories';
import CategoryProducts from './components/CategoryProducts';
import Login from './components/Login'; // Import Login Component
import Profile from './components/Profile';
import Orders from './components/Orders';
import Settings from './components/Settings';

const App = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    const checkAuth = () => {
      const token = localStorage.getItem("token");
      setIsAuthenticated(!!token);
    };

    // Listen for changes in localStorage and update authentication state
    window.addEventListener('storage', checkAuth);

    // Check auth state initially
    checkAuth();

    // Cleanup event listener on unmount
    return () => {
      window.removeEventListener('storage', checkAuth);
    };
  }, []);

  return (
    <CartProvider>
      <Router>
        <div className="min-h-screen flex flex-col">
          {isAuthenticated && <Navbar setIsAuthenticated={setIsAuthenticated} />}
          {isAuthenticated && <Cart />}
          <main className="flex-grow">
            <Routes>
              {!isAuthenticated ? (
                // If not logged in, show only Login page
                <Route path="*" element={<Login />} />
              ) : (
                // If logged in, show all other routes
                <>
                  <Route path="/" element={<Categories />} />
                  <Route path="/category/:id" element={<CategoryProducts />} />
                  <Route path="/products" element={<Products />} />
                  <Route path="/products/:id" element={<ProductDetails />} />
                  <Route path="/order-confirmation" element={<OrderConfirmation />} />
                  <Route path="/profile" element={<Profile />} />
                  <Route path="/orders" element={<Orders />} />
                  <Route path="/settings" element={<Settings />} />
                </>
              )}
            </Routes>
          </main>
          {isAuthenticated && <Footer />}
        </div>
      </Router>
    </CartProvider>
  );
};

export default App;
