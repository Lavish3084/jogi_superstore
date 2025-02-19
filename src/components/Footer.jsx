import React, { useState } from 'react';
import { 
  Facebook, 
  Twitter, 
  Instagram, 
  MapPin, 
  Phone, 
  Mail,
  ArrowRight,
  Heart 
} from 'lucide-react';

function Footer() {
  const [showNewsletter, setShowNewsletter] = useState(false);
  const [email, setEmail] = useState('');

  const handleNewsletterSubmit = (e) => {
    e.preventDefault();
    setShowNewsletter(true);
    setEmail('');
  };

  return (
    <footer className="bg-gradient-to-b from-white to-gray-50">


      {/* Main Footer Content */}
      <div className="max-w-6xl mx-auto px-4 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12">
          <div>
            <img src="/logo.png" alt="Logo" className="h-12 mb-6" />
            <p className="text-gray-600 mb-6">
              Your one-stop destination for quality products and exceptional service.
            </p>
            <div className="flex gap-4">
              <a href="#" className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary hover:bg-primary hover:text-white transition-colors">
                <Facebook size={20} />
              </a>
              <a href="#" className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary hover:bg-primary hover:text-white transition-colors">
                <Twitter size={20} />
              </a>
              <a href="#" className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary hover:bg-primary hover:text-white transition-colors">
                <Instagram size={20} />
              </a>
            </div>
          </div>

          <div>
            <h3 className="text-lg font-semibold mb-6 text-gray-800">Quick Links</h3>
            <ul className="space-y-4">
              <li><a href="#" className="text-gray-600 hover:text-primary transition-colors">About Us</a></li>
              <li><a href="#" className="text-gray-600 hover:text-primary transition-colors">Contact</a></li>
              <li><a href="#" className="text-gray-600 hover:text-primary transition-colors">FAQs</a></li>
              <li><a href="#" className="text-gray-600 hover:text-primary transition-colors">Privacy Policy</a></li>
            </ul>
          </div>

          <div>
            <h3 className="text-lg font-semibold mb-6 text-gray-800">Customer Service</h3>
            <ul className="space-y-4">
              <li><a href="#" className="text-gray-600 hover:text-primary transition-colors">Shipping Info</a></li>
              <li><a href="#" className="text-gray-600 hover:text-primary transition-colors">Returns</a></li>
              <li><a href="#" className="text-gray-600 hover:text-primary transition-colors">Order Status</a></li>
              <li><a href="#" className="text-gray-600 hover:text-primary transition-colors">Payment Options</a></li>
            </ul>
          </div>

          <div>
            <h3 className="text-lg font-semibold mb-6 text-gray-800">Contact Info</h3>
            <ul className="space-y-4">
              <li className="flex items-center gap-3 text-gray-600">
                <MapPin className="w-5 h-5 text-primary" />
                EK ONKAR CITY, KHATAR, DIST. NAGPUR
              </li>
              <li className="flex items-center gap-3 text-gray-600">
                <Phone className="w-5 h-5 text-primary" />
                 9646878282
              </li>
              <li className="flex items-center gap-3 text-gray-600">
                <Mail className="w-5 h-5 text-primary" />
                jogisuperstore@gmail.com
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-12 pt-8 border-t border-gray-200">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <p className="text-gray-600">
              © {new Date().getFullYear()} Jogi Super Store. All rights reserved.
            </p>
            <div className="flex items-center gap-6">
              <img src="/payment-visa.svg" alt="Visa" className="h-8" />
              <img src="/payment-mastercard.svg" alt="Mastercard" className="h-8" />
              <img src="/payment-paypal.svg" alt="PayPal" className="h-8" />
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}

export default Footer;