import React, { useState } from 'react';
import { 
  Facebook, 
  Twitter, 
  Instagram, 
  MapPin, 
  Phone, 
  Mail 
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
    <footer className="mt-16 bg-white text-black">
      <div className="max-w-6xl mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          <div>
            <h3 className="text-lg font-semibold mb-4 text-[#ff6b6b]">About Us</h3>
            <ul className="space-y-2">
              <li><a href="#" className="hover:text-[#ff6b6b] transition-colors">Our Story</a></li>
              <li><a href="#" className="hover:text-[#ff6b6b] transition-colors">Blog</a></li>
              <li><a href="#" className="hover:text-[#ff6b6b] transition-colors">Careers</a></li>
            </ul>
          </div>
          <div>
            <h3 className="text-lg font-semibold mb-4 text-[#ff6b6b]">Customer Service</h3>
            <ul className="space-y-2">
              <li><a href="#" className="hover:text-[#ff6b6b] transition-colors">Contact Us</a></li>
              <li><a href="#" className="hover:text-[#ff6b6b] transition-colors">FAQ</a></li>
              <li><a href="#" className="hover:text-[#ff6b6b] transition-colors">Shipping</a></li>
              <li><a href="#" className="hover:text-[#ff6b6b] transition-colors">Returns</a></li>
            </ul>
          </div>
          <div>
            <h3 className="text-lg font-semibold mb-4 text-[#ff6b6b]">Connect With Us</h3>
            <ul className="space-y-2">
              <li>
                <a href="#" className="hover:text-[#ff6b6b] transition-colors flex items-center gap-2">
                  <Facebook size={18} /> Facebook
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-[#ff6b6b] transition-colors flex items-center gap-2">
                  <Twitter size={18} /> Twitter
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-[#ff6b6b] transition-colors flex items-center gap-2">
                  <Instagram size={18} /> Instagram
                </a>
              </li>
            </ul>
          </div>
          <div>
            <h3 className="text-lg font-semibold mb-4 text-[#ff6b6b]">Newsletter</h3>
            {showNewsletter ? (
              <p className="text-[#4ecdc4]">Thanks for subscribing!</p>
            ) : (
              <form onSubmit={handleNewsletterSubmit} className="space-y-4">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email"
                  className="w-full px-3 py-2 text-gray-900 rounded-md focus:ring-[#ff6b6b] focus:border-[#ff6b6b]"
                  required
                />
                <button
                  type="submit"
                  className="w-full bg-[#ff6b6b] text-white py-2 rounded-md hover:bg-[#ff5252] transition-colors"
                >
                  Subscribe
                </button>
              </form>
            )}
          </div>
        </div>
        <div className="mt-8 pt-8 border-t border-gray-800">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <p className="flex items-center gap-2">
                <MapPin size={18} className="text-[#ff6b6b]" />
                123 Store Street, City, Country
              </p>
              <p className="flex items-center gap-2">
                <Phone size={18} className="text-[#ff6b6b]" />
                +1 234 567 890
              </p>
              <p className="flex items-center gap-2">
                <Mail size={18} className="text-[#ff6b6b]" />
                contact@yourstore.com
              </p>
            </div>
            <div className="text-center md:text-right">
              <p>&copy; 2024 Your Store. All rights reserved.</p>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}

export default Footer;