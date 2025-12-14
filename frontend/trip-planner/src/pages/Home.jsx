import { Link, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";

export default function Home() {
  const [user, setUser] = useState(null);

  useEffect(() => {
    const userData = localStorage.getItem("user");
    if (userData) {
      setUser(JSON.parse(userData));
    }
  }, []);

  return (
    <div className="min-h-screen relative overflow-hidden bg-slate-900">
      {/* Video Background */}
      <div className="fixed inset-0 w-full h-full z-0">
        <video
          autoPlay
          loop
          muted
          playsInline
          className="absolute w-full h-full object-cover"
          poster="/videos/background-poster.jpg"
        >
          <source src="/videos/background.mp4" type="video/mp4" />
          Your browser does not support the video tag.
        </video>
        <div className="absolute inset-0 bg-black/60"></div>
      </div>

      {/* Main Content */}
      <div className="relative z-10 max-w-6xl mx-auto px-6 py-20">
        <div className="text-center max-w-5xl mx-auto">
          {/* Welcome Message for Logged-in Users */}
          {user && (
            <div className="mb-8 p-4 bg-blue-500/20 border border-blue-500/30 rounded-lg">
              <p className="text-blue-300 text-lg">
                Welcome back, <span className="font-semibold text-white">{user.name}</span>! Ready to plan your next adventure?
              </p>
            </div>
          )}
          
          {/* Hero Section */}
          <div className="mb-16">
            <div className="inline-flex items-center space-x-2 bg-slate-800/80 border border-slate-600/50 px-4 py-2 rounded-full mb-8 backdrop-blur-sm">
              <span className="w-2 h-2 bg-blue-400 rounded-full"></span>
              <span className="text-sm font-medium text-white">Plan your next adventure</span>
            </div>
            
            <h1 className="text-5xl md:text-7xl font-bold mb-6 text-white drop-shadow-lg">
              An easier trip, <span className="bg-gradient-to-r from-blue-400 to-cyan-400 bg-clip-text text-transparent">every time</span>
            </h1>
            
            <p className="text-xl md:text-2xl text-white/90 mb-8 max-w-3xl mx-auto leading-relaxed drop-shadow-md">
              All your travel plans in one app — smart, simple, and stress-free. 
              <br />
              <span className="text-blue-200/90 font-medium">Plan with ease, travel with confidence.</span>
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
              <Link to="/register" className="inline-flex items-center justify-center px-8 py-4 text-lg font-semibold border-none rounded-lg cursor-pointer transition-all duration-300 gap-2 bg-blue-500 text-white shadow-md hover:bg-blue-600 hover:-translate-y-0.5 hover:shadow-lg">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                </svg>
        Get Started
              </Link>
              <Link to={user ? "/trips" : "/login"} className="inline-flex items-center justify-center px-8 py-4 text-lg font-semibold border-2 border-slate-500 rounded-lg cursor-pointer transition-all duration-300 gap-2 bg-transparent text-slate-300 hover:bg-slate-600 hover:border-blue-500 hover:text-white hover:-translate-y-0.5">
                {/* <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4 553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-1.447-.894L15 4m0 13V4m-6 3l6-3" />
                </svg> */}
                {user ? "My Trips" : "Explore Trips"}
              </Link>
            </div>
          </div>

          {/* Features Section */}
          <div className="mb-16">
            <h2 className="text-3xl font-bold text-white text-center mb-8">
              Everything You Need for Your Perfect Trip
            </h2>
            <div className="grid md:grid-cols-3 gap-6 mb-8">
              <Link to="/destinations" className="bg-slate-800 rounded-2xl p-6 shadow-md transition-all duration-300 border border-slate-600 hover:-translate-y-1 hover:border-blue-500">
                <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-2xl flex items-center justify-center mb-4 mx-auto">
                  <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <h3 className="text-xl font-semibold mb-2 text-white text-center">Explore Destinations</h3>
                <p className="text-slate-300 text-center">Browse 50+ amazing destinations worldwide with detailed information and reviews</p>
              </Link>

              <Link to="/tools" className="bg-slate-800 rounded-2xl p-6 shadow-md transition-all duration-300 border border-slate-600 hover:-translate-y-1 hover:border-blue-500">
                <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-2xl flex items-center justify-center mb-4 mx-auto">
                  <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" />
                  </svg>
                </div>
                <h3 className="text-xl font-semibold mb-2 text-white text-center">Travel Tools</h3>
                <p className="text-slate-300 text-center">Currency converter, weather forecast, and insurance calculator - all in one place</p>
              </Link>

              <div className="bg-slate-800 rounded-2xl p-6 shadow-md transition-all duration-300 border border-slate-600 hover:-translate-y-1">
                <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-2xl flex items-center justify-center mb-4 mx-auto">
                  <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
                  </svg>
                </div>
                <h3 className="text-xl font-semibold mb-2 text-white text-center">Trip Planning</h3>
                <p className="text-slate-300 text-center">Create detailed itineraries, manage budgets, and track expenses effortlessly</p>
              </div>

              <div className="bg-slate-800 rounded-2xl p-6 shadow-md transition-all duration-300 border border-slate-600 hover:-translate-y-1">
                <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-2xl flex items-center justify-center mb-4 mx-auto">
                  <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
                  </svg>
                </div>
                <h3 className="text-xl font-semibold mb-2 text-white text-center">Secure Payments</h3>
                <p className="text-slate-300 text-center">Book with confidence using our secure payment gateway powered by Razorpay</p>
              </div>

              <div className="bg-slate-800 rounded-2xl p-6 shadow-md transition-all duration-300 border border-slate-600 hover:-translate-y-1">
                <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-2xl flex items-center justify-center mb-4 mx-auto">
                  <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                </div>
                <h3 className="text-xl font-semibold mb-2 text-white text-center">Travel Checklist</h3>
                <p className="text-slate-300 text-center">Never forget essentials with our smart packing and pre-trip checklist</p>
              </div>

              <div className="bg-slate-800 rounded-2xl p-6 shadow-md transition-all duration-300 border border-slate-600 hover:-translate-y-1">
                <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-2xl flex items-center justify-center mb-4 mx-auto">
                  <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                  </svg>
                </div>
                <h3 className="text-xl font-semibold mb-2 text-white text-center">Expense Tracking</h3>
                <p className="text-slate-300 text-center">Monitor your spending in real-time and stay within budget during your trip</p>
              </div>
            </div>
          </div>

          {/* Stats Section */}
          <div className="bg-gradient-to-r from-blue-500 to-cyan-500 rounded-3xl p-8 text-white mb-16">
            <div className="grid md:grid-cols-4 gap-8 text-center">
              <div>
                <div className="text-3xl md:text-4xl font-bold mb-2">10K+</div>
                <div className="text-blue-100">Happy Travelers</div>
              </div>
              <div>
                <div className="text-3xl md:text-4xl font-bold mb-2">50+</div>
                <div className="text-blue-100">Countries</div>
              </div>
              <div>
                <div className="text-3xl md:text-4xl font-bold mb-2">24/7</div>
                <div className="text-blue-100">Support</div>
              </div>
              <div>
                <div className="text-3xl md:text-4xl font-bold mb-2">99%</div>
                <div className="text-blue-100">Satisfaction</div>
              </div>
            </div>
          </div>

          {/* CTA Section */}
          <div>
            <h2 className="text-3xl md:text-4xl font-bold mb-6 text-white">
              Ready to start your journey?
            </h2>
            <p className="text-lg text-slate-300 mb-8 max-w-2xl mx-auto">
              Join thousands of travelers who trust TripPlanner for their adventures. 
              Create your first trip in minutes.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
              <Link to={user ? "/plan-trip" : "/register"} className="inline-flex items-center justify-center px-8 py-4 text-lg font-semibold border-none rounded-lg cursor-pointer transition-all duration-300 gap-2 bg-blue-500 text-white shadow-md hover:bg-blue-600 hover:-translate-y-0.5 hover:shadow-lg">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                </svg>
                {user ? "Plan New Trip" : "Start Planning Now"}
              </Link>
              <Link to="/features" className="inline-flex items-center justify-center px-8 py-4 text-lg font-semibold border-2 border-slate-500 rounded-lg cursor-pointer transition-all duration-300 gap-2 bg-transparent text-slate-300 hover:bg-slate-600 hover:border-blue-500 hover:text-white hover:-translate-y-0.5">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
                View All Features
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
