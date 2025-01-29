// App.jsx
import React from 'react';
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
import Login from './components/Login';

const App = () => {
  const isAuthenticated = !!localStorage.getItem('token');

  return (
    <CartProvider>
      <Router>
        <div className="min-h-screen flex flex-col">
          {isAuthenticated && <Navbar />}
          <Cart />
          <main className="flex-grow">
            <Routes>
              <Route 
                path="/login" 
                element={isAuthenticated ? <Navigate to="/" /> : <Login />} 
              />
              <Route 
                path="/*" 
                element={isAuthenticated ? <MainContent /> : <Navigate to="/login" />} 
              />
            </Routes>
          </main>
          <Footer />
        </div>
      </Router>
    </CartProvider>
  );
};

const MainContent = () => {
  return (
    <Routes>
      <Route path="/" element={<Categories />} />
      <Route path="/category/:id" element={<CategoryProducts />} />
      <Route path="/products" element={<Products />} />
      <Route path="/products/:id" element={<ProductDetails />} />
      <Route path="/order-confirmation" element={<OrderConfirmation />} />
    </Routes>
  );
};

export default App;