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
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-green-100 to-white">
      <motion.div 
        initial={{ opacity: 0, y: -30 }} 
        animate={{ opacity: 1, y: 0 }} 
        transition={{ duration: 0.5 }}
        className="w-full max-w-md p-8 bg-white rounded-2xl shadow-lg flex flex-col items-center"
      >
        {/* Logo */}
        <motion.img 
          src="/logo.png" 
          alt="Logo" 
          className="w-20 h-20 mb-4"
          initial={{ scale: 0.8 }} 
          animate={{ scale: 1 }} 
          transition={{ duration: 0.5 }}
        />

        {/* Heading */}
        <h2 className="text-2xl font-bold text-gray-800">Welcome to Jogi Super Store</h2>
        <p className="text-gray-500 text-sm mt-1">Sign in to continue</p>

        {/* Error Message */}
        {error && (
          <motion.div 
            className="bg-red-100 text-red-600 px-4 py-2 mt-3 rounded-md text-sm"
            initial={{ opacity: 0 }} 
            animate={{ opacity: 1 }}
          >
            {error}
          </motion.div>
        )}

        {/* Google Sign In Button */}
        <motion.button
          onClick={handleGoogleSignIn}
          className="mt-6 flex items-center justify-center gap-3 px-5 py-3 bg-white border border-gray-300 shadow-md rounded-lg text-gray-700 text-sm font-medium transition-all hover:bg-gray-50 active:scale-95"
          whileHover={{ scale: 1.05 }}
        >
          <FcGoogle size={22} />
          Sign in with Google
        </motion.button>

        {/* Footer */}
        <p className="mt-6 text-gray-400 text-xs">
          By continuing, you agree to our <a href="#" className="underline">Terms of Service</a> and <a href="#" className="underline">Privacy Policy</a>.
        </p>
      </motion.div>
    </div>
  );
};

export default Login;
