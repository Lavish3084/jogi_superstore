import React, { useEffect, useState } from 'react';
import { HashRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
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
import { supabase } from './lib/supabase';


import AdminLayout from './components/Admin/AdminLayout';
import ProductList from './components/Admin/ProductList';
import ProductForm from './components/Admin/ProductForm';
import AdminOrders from './components/Admin/AdminOrders';
import BannerManagement from './components/Admin/BannerManagement';

const ADMIN_EMAIL = 'lprabh096@gmail.com';
const ADMIN_EMAILS = ['lprabh096@gmail.com', 'lunayachprateek@gmail.com', 'sujalchopra092@gmail.com'];

const AdminGuard = ({ children }) => {
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  if (!ADMIN_EMAILS.includes(user.email)) {
    return <Navigate to="/" replace />;
  }
  return children;
};

const App = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(() => !!localStorage.getItem("token"));

  useEffect(() => {
    const checkAuth = () => {
      const token = localStorage.getItem("token");
      setIsAuthenticated(!!token);
    };

    // Listen for changes in localStorage and update authentication state
    window.addEventListener('storage', checkAuth);

    // Listen to Supabase Auth State
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (event, session) => {
        if (event === 'SIGNED_IN' && session) {
          const userObj = {
            ...session.user.user_metadata,
            email: session.user.email,
            uid: session.user.id
          };
          localStorage.setItem('token', session.access_token);
          localStorage.setItem('user', JSON.stringify(userObj));
          setIsAuthenticated(true);
        } else if (event === 'SIGNED_OUT') {
          localStorage.removeItem('token');
          localStorage.removeItem('user');
          setIsAuthenticated(false);
        }
      }
    );

    // Check auth state initially
    checkAuth();

    // Cleanup event listeners on unmount
    return () => {
      window.removeEventListener('storage', checkAuth);
      subscription.unsubscribe();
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

                  {/* Admin Routes */}
                  <Route path="/admin" element={<AdminGuard><AdminLayout /></AdminGuard>}>
                    <Route index element={<Navigate to="/admin/products" replace />} />
                    <Route path="products" element={<ProductList />} />
                    <Route path="products/new" element={<ProductForm />} />
                    <Route path="products/:id/edit" element={<ProductForm />} />
                    <Route path="orders" element={<AdminOrders />} />
                    <Route path="banners" element={<BannerManagement />} />
                  </Route>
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
