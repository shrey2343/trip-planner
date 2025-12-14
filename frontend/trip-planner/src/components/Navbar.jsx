import { Link, useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import logo from "../assets/logo/1.jpeg";

const Navbar = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  useEffect(() => {
    const userData = localStorage.getItem("user");
    if (userData) {
      setUser(JSON.parse(userData));
    }

    // Listen for storage changes to update user state
    const handleStorageChange = () => {
      const userData = localStorage.getItem("user");
      if (userData) {
        setUser(JSON.parse(userData));
      } else {
        setUser(null);
      }
    };

    // Listen for custom auth events
    const handleAuthChange = () => {
      const userData = localStorage.getItem("user");
      if (userData) {
        setUser(JSON.parse(userData));
      } else {
        setUser(null);
      }
    };

    window.addEventListener('storage', handleStorageChange);
    window.addEventListener('authStateChanged', handleAuthChange);
    
    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('authStateChanged', handleAuthChange);
    };
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setUser(null);
    navigate("/");
  };

  return (
    <nav className="fixed top-0 left-0 w-full z-50 bg-gray-900/95 backdrop-blur-md border-b border-gray-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 md:h-20">
          
          {/* Logo + Brand */}
          <div className="flex items-center space-x-3 md:space-x-4">
            <Link to="/" className="flex items-center space-x-3 group no-underline">
              <div className="relative flex-shrink-0">
                <div className="w-10 h-10 md:w-12 md:h-12 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-500 p-0.5 shadow-lg group-hover:shadow-blue-500/50 transition-all duration-300">
                  <img 
                    src={logo} 
                    alt="TripPlanner Logo" 
                    className="w-full h-full rounded-lg object-cover" 
                  />
                </div>
                <div className="absolute -top-1 -right-1 w-3 h-3 bg-blue-400 rounded-full animate-pulse shadow-lg shadow-blue-400/50"></div>
              </div>
              <div className="flex flex-col">
                <h1 className="text-xl md:text-2xl font-bold text-white tracking-tight group-hover:text-blue-400 transition-colors">
                  TripPlanner
                </h1>
                <div className="text-[10px] md:text-xs text-blue-400 font-medium tracking-wide">
                  Your Journey Begins
                </div>
              </div>
            </Link>
          </div>

          {/* Navigation Links - Show different links based on auth status */}
          <div className="hidden md:flex items-center space-x-8">
            {/* Home link for everyone */}
            <Link to="/" className="text-slate-300 font-medium transition-all duration-150 py-2 group no-underline">
              <span className="relative">
                Home
                <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-blue-400 transition-all duration-300 group-hover:w-full"></span>
              </span>
            </Link>
            <Link to="/destinations" className="text-slate-300 font-medium transition-all duration-150 py-2 group no-underline">
              <span className="relative">
                Destinations
                <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-blue-400 transition-all duration-300 group-hover:w-full"></span>
              </span>
            </Link>
            <Link to="/features" className="text-slate-300 font-medium transition-all duration-150 py-2 group no-underline">
              <span className="relative">
                Features
                <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-blue-400 transition-all duration-300 group-hover:w-full"></span>
              </span>
            </Link>
            <Link to="/tools" className="text-slate-300 font-medium transition-all duration-150 py-2 group no-underline">
              <span className="relative">
                Tools
                <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-blue-400 transition-all duration-300 group-hover:w-full"></span>
              </span>
            </Link>
            
            {user ? (
              // Authenticated user navigation
              <>
                <Link to="/trips" className="text-slate-300 font-medium transition-all duration-150 py-2 group no-underline">
                  <span className="relative">
                    My Trips
                    <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-blue-400 transition-all duration-300 group-hover:w-full"></span>
                  </span>
                </Link>
                <Link to="/bookings" className="text-slate-300 font-medium transition-all duration-150 py-2 group no-underline">
                  <span className="relative">
                    Bookings
                    <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-blue-400 transition-all duration-300 group-hover:w-full"></span>
                  </span>
                </Link>
                {/* My Bookings link removed */}
                <Link to="/plan-trip" className="text-slate-300 font-medium transition-all duration-150 py-2 group no-underline">
                  <span className="relative">
                    Plan Trip
                    <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-blue-400 transition-all duration-300 group-hover:w-full"></span>
                  </span>
                </Link>
                <Link to="/likes" className="text-slate-300 font-medium transition-all duration-150 py-2 group no-underline">
                  <span className="relative">
                    Likes
                    <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-blue-400 transition-all duration-300 group-hover:w-full"></span>
                  </span>
                </Link>
                <Link to="/cart" className="text-slate-300 font-medium transition-all duration-150 py-2 group no-underline">
                  <span className="relative">
                    Cart
                    <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-blue-400 transition-all duration-300 group-hover:w-full"></span>
                  </span>
                </Link>
                {user.role === 'admin' && (
                  <Link to="/admin" className="text-slate-300 font-medium transition-all duration-150 py-2 group no-underline">
                    <span className="relative">
                      Admin Panel
                      <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-red-400 transition-all duration-300 group-hover:w-full"></span>
                    </span>
                  </Link>
                )}
              </>
            ) : (
              // Non-authenticated user navigation
              <>
                <Link to="/about" className="text-slate-300 font-medium transition-all duration-150 py-2 group no-underline">
                  <span className="relative">
                    About
                    <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-blue-400 transition-all duration-300 group-hover:w-full"></span>
                  </span>
                </Link>
                <Link to="/contact" className="text-slate-300 font-medium transition-all duration-150 py-2 group no-underline">
                  <span className="relative">
                    Contact
                    <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-blue-400 transition-all duration-300 group-hover:w-full"></span>
                  </span>
                </Link>
              </>
            )}
          </div>

          {/* Mobile Menu Toggle */}
          <div className="md:hidden flex items-center">
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="text-slate-300 hover:text-white p-2 focus:outline-none focus:ring-2 focus:ring-blue-500 rounded-md"
              aria-label="Toggle menu"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
          </div>

          {/* User Menu / Sign In Button */}
          <div className="flex items-center space-x-4">
            {user ? (
              <div className="relative">
                <button
                  onClick={() => setIsMenuOpen(!isMenuOpen)}
                  className="flex items-center space-x-2 text-white hover:text-blue-400 transition-colors"
                >
                  <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-full flex items-center justify-center">
                    <span className="text-sm font-semibold text-white">
                      {user.name.charAt(0).toUpperCase()}
                    </span>
                  </div>
                  <span className="hidden sm:block text-sm font-medium">{user.name}</span>
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </button>

                {/* Dropdown Menu */}
                {isMenuOpen && (
                  <div className="absolute right-0 mt-2 w-48 bg-slate-800 border border-slate-600 rounded-lg shadow-xl py-2 z-50">
                    <div className="px-4 py-2 border-b border-slate-600">
                      <p className="text-sm text-slate-400">Signed in as</p>
                      <p className="text-sm font-medium text-white">{user.email}</p>
                    </div>
                    <Link
                      to="/profile"
                      className="block px-4 py-2 text-sm text-slate-400 hover:text-white hover:bg-slate-700 transition-colors"
                      onClick={() => setIsMenuOpen(false)}
                    >
                      Profile Settings
                    </Link>
                    <button
                      onClick={handleLogout}
                      className="block w-full text-left px-4 py-2 text-red-500 hover:text-red-400 hover:bg-red-500/10 transition-colors"
                    >
                      Sign Out
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center space-x-3">
                <Link 
                  to="/login"
                  className="text-slate-300 hover:text-white transition-colors font-medium"
                >
                  Sign In
                </Link>
                <Link 
                  to="/register"
                  className="inline-flex items-center justify-center px-4 py-2 text-sm font-semibold border-none rounded-lg cursor-pointer transition-all duration-300 gap-2 bg-blue-500 text-white shadow-md hover:bg-blue-600 hover:-translate-y-0.5 hover:shadow-lg"
                >
                  Sign Up
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      <div className={`md:hidden fixed inset-0 bg-gray-900/95 backdrop-blur-sm z-40 transition-all duration-300 ease-in-out transform ${isMenuOpen ? 'opacity-100 translate-x-0' : 'opacity-0 -translate-x-full pointer-events-none'}`}>
        <div className="absolute top-0 left-0 w-4/5 max-w-xs h-full bg-gray-800 shadow-xl overflow-y-auto">
          <div className="flex items-center justify-between p-4 border-b border-gray-700">
            <div className="flex items-center space-x-3">
              <div className="relative flex-shrink-0">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-500 p-0.5 shadow-lg">
                  <img 
                    src={logo} 
                    alt="TripPlanner Logo" 
                    className="w-full h-full rounded-lg object-cover" 
                  />
                </div>
                <div className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-blue-400 rounded-full animate-pulse"></div>
              </div>
              <div className="flex flex-col">
                <span className="text-lg font-bold text-white">TripPlanner</span>
                <span className="text-[10px] text-blue-400 font-medium">Your Journey Begins</span>
              </div>
            </div>
            <button 
              onClick={() => setIsMenuOpen(false)}
              className="text-gray-400 hover:text-white p-2 focus:outline-none"
              aria-label="Close menu"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
          <nav className="p-4">
            <Link to="/" className="block py-2.5 px-4 rounded hover:bg-gray-700 text-gray-300 hover:text-white transition-colors" onClick={() => setIsMenuOpen(false)}>
              Home
            </Link>
            <Link to="/destinations" className="block py-2.5 px-4 rounded hover:bg-gray-700 text-gray-300 hover:text-white transition-colors" onClick={() => setIsMenuOpen(false)}>
              Destinations
            </Link>
            <Link to="/features" className="block py-2.5 px-4 rounded hover:bg-gray-700 text-gray-300 hover:text-white transition-colors" onClick={() => setIsMenuOpen(false)}>
              Features
            </Link>
            <Link to="/tools" className="block py-2.5 px-4 rounded hover:bg-gray-700 text-gray-300 hover:text-white transition-colors" onClick={() => setIsMenuOpen(false)}>
              Tools
            </Link>
            {user ? (
              <>
                <Link to="/trips" className="block py-2.5 px-4 rounded hover:bg-gray-700 text-gray-300 hover:text-white transition-colors" onClick={() => setIsMenuOpen(false)}>
                  My Trips
                </Link>
                <Link to="/bookings" className="block py-2.5 px-4 rounded hover:bg-gray-700 text-gray-300 hover:text-white transition-colors" onClick={() => setIsMenuOpen(false)}>
                  Bookings
                </Link>
                <Link to="/plan-trip" className="block py-2.5 px-4 rounded hover:bg-gray-700 text-gray-300 hover:text-white transition-colors" onClick={() => setIsMenuOpen(false)}>
                  Plan Trip
                </Link>
                <Link to="/likes" className="block py-2.5 px-4 rounded hover:bg-gray-700 text-gray-300 hover:text-white transition-colors" onClick={() => setIsMenuOpen(false)}>
                  Likes
                </Link>
                <Link to="/cart" className="block py-2.5 px-4 rounded hover:bg-gray-700 text-gray-300 hover:text-white transition-colors" onClick={() => setIsMenuOpen(false)}>
                  Cart
                </Link>
                {user.role === 'admin' && (
                  <Link to="/admin" className="block py-2.5 px-4 rounded hover:bg-gray-700 text-red-400 hover:text-red-300 transition-colors" onClick={() => setIsMenuOpen(false)}>
                    Admin Panel
                  </Link>
                )}
                <div className="border-t border-gray-700 my-2"></div>
                <Link to="/profile" className="block py-2.5 px-4 rounded hover:bg-gray-700 text-gray-300 hover:text-white transition-colors" onClick={() => setIsMenuOpen(false)}>
                  Profile Settings
                </Link>
                <button 
                  onClick={() => {
                    handleLogout();
                    setIsMenuOpen(false);
                  }}
                  className="w-full text-left py-2.5 px-4 rounded hover:bg-red-500/10 text-red-500 hover:text-red-400 transition-colors"
                >
                  Sign Out
                </button>
              </>
            ) : (
              <>
                <Link to="/about" className="block py-2.5 px-4 rounded hover:bg-gray-700 text-gray-300 hover:text-white transition-colors" onClick={() => setIsMenuOpen(false)}>
                  About
                </Link>
                <Link to="/contact" className="block py-2.5 px-4 rounded hover:bg-gray-700 text-gray-300 hover:text-white transition-colors" onClick={() => setIsMenuOpen(false)}>
                  Contact
                </Link>
                <div className="border-t border-gray-700 my-2"></div>
                <Link to="/login" className="block py-2.5 px-4 text-center rounded bg-blue-600 hover:bg-blue-700 text-white transition-colors" onClick={() => setIsMenuOpen(false)}>
                  Sign In
                </Link>
                <Link to="/register" className="block py-2.5 px-4 mt-2 text-center rounded border border-blue-500 text-blue-400 hover:bg-blue-500/10 transition-colors" onClick={() => setIsMenuOpen(false)}>
                  Create Account
                </Link>
              </>
            )}
          </nav>
        </div>
        
        {/* Overlay to close menu when clicking outside */}
        <div 
          className={`absolute inset-0 bg-black/50 transition-opacity duration-300 ${isMenuOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
          onClick={() => setIsMenuOpen(false)}
        ></div>
      </div>
    </nav>
  );
};

export default Navbar;
