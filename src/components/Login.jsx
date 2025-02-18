import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { getAuth, GoogleAuthProvider, signInWithPopup } from "firebase/auth";
import { initializeApp } from "firebase/app";
import { FcGoogle } from "react-icons/fc"; // Google Icon
import { motion } from "framer-motion"; // Animations

const firebaseConfig = {
  apiKey: "AIzaSyAc3JiA3UIS2uPEFjEVy5TR7H57NsCSpek",
  authDomain: "jogisuperstore.firebaseapp.com",
  projectId: "jogisuperstore",
  storageBucket: "jogisuperstore.firebasestorage.app",
  messagingSenderId: "138604450315",
  appId: "1:138604450315:web:2f9f67c79563520f066d0e",
  measurementId: "G-Z88FP52ZD4"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const provider = new GoogleAuthProvider();

const Login = () => {
  const navigate = useNavigate();
  const [error, setError] = useState("");

  // Check if the user is already logged in
  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token) {
      navigate("/"); // Redirect to home if logged in
    }
  }, [navigate]);

  const handleGoogleSignIn = async () => {
    try {
      const result = await signInWithPopup(auth, provider);
      const user = result.user;
      console.log("User Info:", user);

      // Store authentication token
      localStorage.setItem("token", user.accessToken);
      localStorage.setItem("user", JSON.stringify(user));

      // After successful login, manually update authentication state
      window.dispatchEvent(new Event('storage')); // Manually trigger a storage event

      // Redirect to home page
      navigate("/");
    } catch (error) {
      console.error("Google Sign-In Error:", error);
      setError(error.message || "Failed to sign in with Google");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary/10 to-white px-4">
      <motion.div 
        initial={{ opacity: 0, y: -20 }} 
        animate={{ opacity: 1, y: 0 }} 
        transition={{ duration: 0.6, ease: "easeOut" }}
        className="w-full max-w-md p-8 bg-white rounded-3xl shadow-xl flex flex-col items-center relative overflow-hidden"
      >
        {/* Decorative Background Elements */}
        <div className="absolute top-0 left-0 w-full h-32 bg-gradient-to-br from-primary/10 to-transparent" />
        
        {/* Logo with enhanced animation */}
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.7, delay: 0.2 }}
          className="relative"
        >
          <img 
            src="/logo.png" 
            alt="Jogi Super Store Logo" 
            className="w-24 h-24 mb-6 object-contain"
          />
        </motion.div>

        {/* Enhanced Heading Section */}
        <div className="text-center mb-8">
          <h2 className="text-2xl md:text-3xl font-bold text-gray-800 mb-2">
            Welcome Back
          </h2>
          <p className="text-gray-500 text-sm md:text-base">
            Sign in to continue shopping with Jogi Super Store
          </p>
        </div>

        {/* Error Message with improved styling */}
        {error && (
          <motion.div 
            className="w-full bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-xl text-sm mb-6 flex items-center"
            initial={{ opacity: 0, y: -10 }} 
            animate={{ opacity: 1, y: 0 }}
          >
            <svg className="w-5 h-5 mr-2 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
            </svg>
            {error}
          </motion.div>
        )}

        {/* Enhanced Google Sign In Button */}
        <motion.button
          onClick={handleGoogleSignIn}
          className="w-full flex items-center justify-center gap-3 px-6 py-3.5 bg-white border-2 border-gray-200 rounded-xl text-gray-700 text-base font-medium transition-all hover:bg-gray-50 hover:border-primary/30 active:scale-[0.98] shadow-sm"
          whileHover={{ scale: 1.01 }}
          whileTap={{ scale: 0.98 }}
        >
          <FcGoogle size={24} />
          Continue with Google
        </motion.button>

        {/* Enhanced Footer */}
        <div className="mt-8 text-center">
          <p className="text-gray-500 text-sm">
            By continuing, you agree to our{' '}
            <a href="#" className="text-primary hover:text-primary-dark transition-colors">
              Terms of Service
            </a>
            {' '}and{' '}
            <a href="#" className="text-primary hover:text-primary-dark transition-colors">
              Privacy Policy
            </a>
          </p>
        </div>
      </motion.div>
    </div>
  );
};

export default Login;
