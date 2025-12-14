import { Link } from 'react-router-dom';

export default function Features() {
  const features = [
    {
      category: "Trip Management",
      icon: (
        <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
        </svg>
      ),
      items: [
        { name: "Create Custom Itineraries", desc: "Plan day-by-day activities and schedules" },
        { name: "Trip Timeline", desc: "Visual timeline of your entire journey" },
        { name: "Collaborative Planning", desc: "Share and plan trips with friends" },
        { name: "Trip Templates", desc: "Start with pre-made templates for popular destinations" }
      ]
    },
    {
      category: "Budget & Expenses",
      icon: (
        <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
      items: [
        { name: "Budget Planning", desc: "Set and track your trip budget" },
        { name: "Expense Tracking", desc: "Log expenses by category in real-time" },
        { name: "Multi-Currency Support", desc: "Track expenses in different currencies" },
        { name: "Budget Alerts", desc: "Get notified when approaching budget limits" }
      ]
    },
    {
      category: "Destinations",
      icon: (
        <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
      items: [
        { name: "50+ Destinations", desc: "Explore curated destinations worldwide" },
        { name: "Detailed Information", desc: "Get insights on attractions, culture, and tips" },
        { name: "User Reviews", desc: "Read reviews from fellow travelers" },
        { name: "Photo Galleries", desc: "Browse stunning destination photos" }
      ]
    },
    {
      category: "Travel Tools",
      icon: (
        <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" />
        </svg>
      ),
      items: [
        { name: "Currency Converter", desc: "Convert between 10+ major currencies" },
        { name: "Weather Forecast", desc: "5-day weather forecast for any destination" },
        { name: "Insurance Calculator", desc: "Estimate travel insurance costs" },
        { name: "Travel Checklist", desc: "Smart packing and pre-trip checklists" }
      ]
    },
    {
      category: "Bookings & Payments",
      icon: (
        <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
        </svg>
      ),
      items: [
        { name: "Secure Payments", desc: "Razorpay-powered secure transactions" },
        { name: "Booking Management", desc: "Track all your bookings in one place" },
        { name: "Instant Confirmation", desc: "Get booking confirmations immediately" },
        { name: "Flexible Cancellation", desc: "Easy cancellation with refund options" }
      ]
    },
    {
      category: "User Experience",
      icon: (
        <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
        </svg>
      ),
      items: [
        { name: "Responsive Design", desc: "Works perfectly on all devices" },
        { name: "Dark Mode", desc: "Easy on the eyes with dark theme" },
        { name: "Fast Performance", desc: "Lightning-fast page loads" },
        { name: "Intuitive Interface", desc: "Easy to use for everyone" }
      ]
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900 py-12 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-16">
          <h1 className="text-5xl md:text-6xl font-bold text-white mb-6">
            Powerful Features for Your Perfect Trip
          </h1>
          <p className="text-xl text-slate-300 max-w-3xl mx-auto">
            Everything you need to plan, book, and enjoy your travels - all in one place
          </p>
        </div>

        {/* Features Grid */}
        <div className="space-y-16">
          {features.map((feature, index) => (
            <div key={index} className="bg-slate-800/50 backdrop-blur-sm rounded-3xl p-8 border border-slate-700">
              <div className="flex items-center gap-4 mb-8">
                <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-2xl flex items-center justify-center text-white">
                  {feature.icon}
                </div>
                <h2 className="text-3xl font-bold text-white">{feature.category}</h2>
              </div>
              <div className="grid md:grid-cols-2 gap-6">
                {feature.items.map((item, itemIndex) => (
                  <div key={itemIndex} className="bg-slate-700/50 rounded-xl p-6 hover:bg-slate-700 transition-all">
                    <div className="flex items-start gap-3">
                      <div className="w-2 h-2 bg-blue-400 rounded-full mt-2"></div>
                      <div>
                        <h3 className="text-lg font-semibold text-white mb-2">{item.name}</h3>
                        <p className="text-slate-300">{item.desc}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* CTA Section */}
        <div className="mt-16 text-center bg-gradient-to-r from-blue-500 to-cyan-500 rounded-3xl p-12">
          <h2 className="text-4xl font-bold text-white mb-4">
            Ready to Experience All These Features?
          </h2>
          <p className="text-xl text-blue-100 mb-8">
            Join thousands of travelers who trust TripPlanner for their adventures
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link 
              to="/register"
              className="inline-flex items-center justify-center px-8 py-4 text-lg font-semibold rounded-lg bg-white text-blue-600 hover:bg-blue-50 transition-all shadow-lg hover:shadow-xl"
            >
              Get Started Free
            </Link>
            <Link 
              to="/tools"
              className="inline-flex items-center justify-center px-8 py-4 text-lg font-semibold rounded-lg bg-transparent border-2 border-white text-white hover:bg-white/10 transition-all"
            >
              Try Tools Now
            </Link>
          </div>
        </div>

        {/* Stats Section */}
        <div className="mt-16 grid md:grid-cols-4 gap-8">
          <div className="text-center">
            <div className="text-4xl font-bold text-blue-400 mb-2">10K+</div>
            <div className="text-slate-300">Happy Travelers</div>
          </div>
          <div className="text-center">
            <div className="text-4xl font-bold text-blue-400 mb-2">50+</div>
            <div className="text-slate-300">Destinations</div>
          </div>
          <div className="text-center">
            <div className="text-4xl font-bold text-blue-400 mb-2">24/7</div>
            <div className="text-slate-300">Support</div>
          </div>
          <div className="text-center">
            <div className="text-4xl font-bold text-blue-400 mb-2">99%</div>
            <div className="text-slate-300">Satisfaction</div>
          </div>
        </div>
      </div>
    </div>
  );
}
