import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { 
  Search, User, MapPin, Home, Hotel, Train, Bus, Car, Plane, Gift, 
  CreditCard, Shield, ChevronDown, Globe, IndianRupee, Menu, X, ChevronRight
} from 'lucide-react';
import logo from "../assets/1.png";

const Header = () => {
  const [showMobileMenu, setShowMobileMenu] = useState(false);
  const navigate = useNavigate();

  const navItems = [
    { name: 'Flights', icon: <Plane size={18} className="mr-1" /> },
    { name: 'Hotels', icon: <Hotel size={18} className="mr-1" /> },
    { name: 'Homestays', icon: <Home size={18} className="mr-1" /> },
    { name: 'Holiday Packages', icon: <Gift size={18} className="mr-1" /> },
    { name: 'Trains', icon: <Train size={18} className="mr-1" /> },
    { name: 'Buses', icon: <Bus size={18} className="mr-1" /> },
    { name: 'Cabs', icon: <Car size={18} className="mr-1" /> },
    { name: 'Visa', icon: <CreditCard size={18} className="mr-1" /> },
    { name: 'Travel Insurance', icon: <Shield size={18} className="mr-1" /> },
  ];

  return (
    <header className="bg-white shadow-sm sticky top-0 z-50">
      {/* Top Bar */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-12">
            <div className="flex items-center space-x-6">
              <div className="flex items-center space-x-2 cursor-pointer" onClick={() => navigate('/')}>
                <img src={logo} alt="TripPlanner" className="h-8" />
              </div>
              <div className="hidden md:flex items-center space-x-1 text-sm text-gray-700">
                <span className="font-medium">Explore</span>
                <span className="text-gray-400">|</span>
                <span>Places to visit</span>
                <span className="text-gray-400">|</span>
                <span>Things to do</span>
              </div>
            </div>

            <div className="flex items-center space-x-4">
              <div className="hidden md:flex items-center space-x-4 text-sm">
                <button className="flex items-center text-gray-700 hover:text-blue-600">
                  <User size={16} className="mr-1" />
                  <span>Login or Create Account</span>
                </button>
                <div className="h-5 w-px bg-gray-300"></div>
                <div className="flex items-center space-x-2">
                  <div className="flex items-center text-gray-700">
                    <Globe size={16} className="mr-1" />
                    <span>IN</span>
                    <ChevronDown size={16} />
                  </div>
                  <div className="flex items-center text-gray-700">
                    <IndianRupee size={16} className="mr-1" />
                    <span>INR</span>
                    <ChevronDown size={16} />
                  </div>
                </div>
              </div>
              <button 
                className="md:hidden text-gray-700"
                onClick={() => setShowMobileMenu(!showMobileMenu)}
              >
                {showMobileMenu ? <X size={24} /> : <Menu size={24} />}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Navigation */}
      <nav className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex overflow-x-auto hide-scrollbar">
            <div className="flex space-x-1 py-3">
              {navItems.map((item, index) => (
                <button
                  key={index}
                  className={`flex items-center px-3 py-2 text-sm font-medium rounded-md whitespace-nowrap ${
                    index === 0 
                      ? 'bg-blue-50 text-blue-600' 
                      : 'text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  {item.icon}
                  <span>{item.name}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </nav>

      {/* Mobile Menu */}
      {showMobileMenu && (
        <div className="md:hidden bg-white border-t border-gray-200">
          <div className="px-2 pt-2 pb-3 space-y-1">
            <div className="px-3 py-2">
              <div className="flex items-center justify-between text-gray-700">
                <div className="flex items-center">
                  <User size={18} className="mr-2" />
                  <span>Login or Create Account</span>
                </div>
                <ChevronRight size={16} />
              </div>
            </div>
            
            <div className="border-t border-gray-200 my-2"></div>
            
            {navItems.map((item, index) => (
              <a
                key={index}
                href="#"
                className="flex items-center px-3 py-2 text-base font-medium text-gray-700 hover:bg-gray-100 rounded-md"
              >
                {item.icon}
                <span className="ml-2">{item.name}</span>
              </a>
            ))}
          </div>
        </div>
      )}

      {/* Search Bar */}
      <div className="bg-blue-50 py-3">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center bg-white rounded-lg shadow-sm border border-gray-300 overflow-hidden">
            <div className="flex-1 flex">
              <div className="relative flex-1">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Search className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  type="text"
                  className="block w-full pl-10 pr-3 py-3 border-0 focus:ring-0 focus:outline-none text-gray-900 placeholder-gray-500 sm:text-sm"
                  placeholder="Where are you going?"
                />
              </div>
              <button className="px-6 bg-blue-600 text-white font-medium py-3 hover:bg-blue-700 transition-colors">
                Search
              </button>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
