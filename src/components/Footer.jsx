import React from 'react';
import { Facebook, Twitter, Instagram, MapPin, Phone, Mail, Heart } from 'lucide-react';

function Footer() {
  return (
    <footer className="bg-[#0f1115] text-gray-400 pt-20 pb-10 border-t border-white/5">
      <div className="max-w-7xl mx-auto px-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-16">
          {/* Brand Identity */}
          <div className="space-y-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-primary to-blue-600 rounded-xl flex items-center justify-center p-2 shadow-lg shadow-primary/20">
                <img src="/logo.png" alt="Logo" className="w-full h-full object-contain brightness-0 invert" />
              </div>
              <span className="text-white font-black text-xl tracking-tight uppercase">Fuel<span className="text-primary">.</span></span>
            </div>
            <p className="text-sm leading-relaxed text-gray-500 max-w-xs">
              Elevating your fitness journey with scientifically backed supplements and premium wellness solutions.
            </p>
            <div className="flex gap-3">
              {[Facebook, Twitter, Instagram].map((Icon, i) => (
                <a key={i} href="#" className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center text-gray-400 hover:bg-primary hover:text-white hover:shadow-lg hover:shadow-primary/20 transition-all duration-300 group">
                  <Icon size={18} className="group-hover:scale-110 transition-transform" />
                </a>
              ))}
            </div>
          </div>

          {/* Navigation Links */}
          <div>
            <h4 className="text-white text-xs font-bold uppercase tracking-[0.2em] mb-8">Navigation</h4>
            <ul className="space-y-4">
              {['About Our Story', 'Premium Shop', 'Latest Arrivals', 'Offers & Deals'].map((link) => (
                <li key={link}>
                  <a href="#" className="text-[13px] hover:text-primary transition-colors flex items-center gap-2 group">
                    <span className="w-0 h-px bg-primary group-hover:w-3 transition-all duration-300"></span>
                    {link}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Support Links */}
          <div>
            <h4 className="text-white text-xs font-bold uppercase tracking-[0.2em] mb-8">Support</h4>
            <ul className="space-y-4">
              {['Track Order', 'Shipping Policy', 'Returns & Refunds', 'FAQs'].map((link) => (
                <li key={link}>
                  <a href="#" className="text-[13px] hover:text-primary transition-colors flex items-center gap-2 group">
                    <span className="w-0 h-px bg-primary group-hover:w-3 transition-all duration-300"></span>
                    {link}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Newsletter / Contact */}
          <div className="space-y-8">
            <div>
              <h4 className="text-white text-xs font-bold uppercase tracking-[0.2em] mb-6">Contact Us</h4>
              <ul className="space-y-4">
                {[
                  { icon: MapPin, text: 'Ek Onkar City, Nagpur, Maharashtra' },
                  { icon: Phone, text: '+91 96468 78282' },
                  { icon: Mail, text: 'support@fuelsupplement.com' },
                ].map((item, i) => (
                  <li key={i} className="flex items-start gap-4 text-[13px]">
                    <div className="w-8 h-8 rounded-lg bg-gray-800/50 flex items-center justify-center flex-shrink-0 text-primary">
                      <item.icon size={14} />
                    </div>
                    <span className="leading-relaxed">{item.text}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="border-t border-white/5 pt-10 flex flex-col md:flex-row justify-between items-center gap-8">
          <div className="flex items-center gap-2 text-[12px] text-gray-600">
            <span>© {new Date().getFullYear()} Fuel Supplements.</span>
            <span className="flex items-center gap-1.5 ml-2">
              Made with <Heart size={12} className="text-red-500 fill-red-500" /> for Fitness.
            </span>
          </div>

          <div className="flex items-center gap-6">
            <div className="flex gap-3 grayscale opacity-30">
              <span className="text-[10px] font-bold border border-white/20 px-2 py-1 rounded">VISA</span>
              <span className="text-[10px] font-bold border border-white/20 px-2 py-1 rounded">MASTERCARD</span>
              <span className="text-[10px] font-bold border border-white/20 px-2 py-1 rounded">UPI</span>
            </div>
            <div className="h-4 w-px bg-white/10 hidden md:block"></div>
            <div className="flex gap-4 text-[12px]">
              <a href="#" className="hover:text-white transition-colors">Privacy</a>
              <a href="#" className="hover:text-white transition-colors">Terms</a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}

export default Footer;