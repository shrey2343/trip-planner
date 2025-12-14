import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";

export default function Profile() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [activeTab, setActiveTab] = useState("profile");
  const [isEditing, setIsEditing] = useState(false);
  const [profileData, setProfileData] = useState({
    name: "",
    email: "",
    phone: "",
    location: "",
    bio: "",
    travelPreferences: {
      budget: "medium",
      accommodation: "hotel",
      transportation: "flight",
      activities: ["sightseeing", "food"]
    }
  });

  const [stats, setStats] = useState({
    totalTrips: 0,
    countriesVisited: 0,
    totalSpent: 0,
    favoriteSeason: "Summer"
  });

  useEffect(() => {
    const userData = localStorage.getItem("user");
    if (userData) {
      const parsedUser = JSON.parse(userData);
      setUser(parsedUser);
      setProfileData({
        ...profileData,
        name: parsedUser.name || "",
        email: parsedUser.email || ""
      });
      loadUserStats();
    } else {
      navigate("/login");
    }
  }, []);

  const loadUserStats = () => {
    // Mock user statistics
    setStats({
      totalTrips: 8,
      countriesVisited: 12,
      totalSpent: 45000,
      favoriteSeason: "Summer"
    });
  };

  const handleProfileUpdate = (e) => {
    e.preventDefault();
    // Update user data in localStorage
    const updatedUser = { ...user, name: profileData.name };
    localStorage.setItem("user", JSON.stringify(updatedUser));
    setUser(updatedUser);
    setIsEditing(false);
    
    // Show success message
    alert("Profile updated successfully!");
  };

  const handleDeleteAccount = () => {
    if (window.confirm("Are you sure you want to delete your account? This action cannot be undone.")) {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      navigate("/");
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/");
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-slate-900 pt-20 flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  const tabs = [
    { id: "profile", name: "Profile", icon: "👤" },
    { id: "preferences", name: "Preferences", icon: "⚙️" },
    { id: "stats", name: "Travel Stats", icon: "📊" },
    { id: "security", name: "Security", icon: "🔒" }
  ];

  const budgetOptions = [
    { value: "budget", label: "Budget (< ₹50,000)", icon: "💰" },
    { value: "medium", label: "Medium (₹50,000 - ₹2,00,000)", icon: "💳" },
    { value: "luxury", label: "Luxury (> ₹2,00,000)", icon: "💎" }
  ];

  const accommodationOptions = [
    { value: "hostel", label: "Hostel", icon: "🏠" },
    { value: "hotel", label: "Hotel", icon: "🏨" },
    { value: "resort", label: "Resort", icon: "🏖️" },
    { value: "apartment", label: "Apartment", icon: "🏢" }
  ];

  const activityOptions = [
    { value: "sightseeing", label: "Sightseeing", icon: "🏛️" },
    { value: "food", label: "Food & Dining", icon: "🍽️" },
    { value: "adventure", label: "Adventure Sports", icon: "🏔️" },
    { value: "culture", label: "Cultural Experiences", icon: "🎭" },
    { value: "nightlife", label: "Nightlife", icon: "🌃" },
    { value: "shopping", label: "Shopping", icon: "🛍️" }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 pt-20">
      <div className="max-w-6xl mx-auto px-6 py-12">
        {/* Header */}
        <div className="bg-gradient-to-br from-slate-800 to-slate-700 rounded-2xl p-8 border border-slate-600 mb-8 shadow-xl">
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <div className="w-20 h-20 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-full flex items-center justify-center mr-6">
                <span className="text-3xl font-bold text-white">
                  {user.name.charAt(0).toUpperCase()}
                </span>
              </div>
              <div>
                <h1 className="text-3xl font-bold text-white mb-2">{user.name}</h1>
                <p className="text-slate-300">{user.email}</p>
                <p className="text-slate-400 text-sm">Member since January 2024</p>
              </div>
            </div>
            <div className="flex gap-4">
                             <Link
                 to="/trips"
                 className="bg-gradient-to-r from-blue-500 to-cyan-500 text-white px-4 py-2 rounded-lg hover:from-blue-600 hover:to-cyan-600 transition-all duration-300 flex items-center shadow-lg hover:shadow-xl"
               >
                 <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                   <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-1.447-.894L15 4m0 13V4m-6 3l6-3" />
                 </svg>
                 My Trips
               </Link>
               <button
                 onClick={handleLogout}
                 className="bg-gradient-to-r from-slate-600 to-slate-500 text-white px-4 py-2 rounded-lg hover:from-slate-700 hover:to-slate-600 transition-all duration-300 shadow-lg hover:shadow-xl"
               >
                 Sign Out
               </button>
            </div>
          </div>
        </div>

        <div className="grid lg:grid-cols-4 gap-8">
          {/* Sidebar */}
          <div className="lg:col-span-1">
            <div className="bg-slate-800 rounded-2xl p-6 border border-slate-600">
              <nav className="space-y-2">
                {tabs.map(tab => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`w-full flex items-center px-4 py-3 rounded-lg text-left transition-colors ${
                      activeTab === tab.id
                        ? "bg-blue-500 text-white"
                        : "text-slate-300 hover:bg-slate-700"
                    }`}
                  >
                    <span className="mr-3 text-lg">{tab.icon}</span>
                    {tab.name}
                  </button>
                ))}
              </nav>
            </div>
          </div>

          {/* Content */}
          <div className="lg:col-span-3">
            <div className="bg-slate-800 rounded-2xl p-8 border border-slate-600">
              {/* Profile Tab */}
              {activeTab === "profile" && (
                <div>
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="text-2xl font-bold text-white">Profile Information</h2>
                    <button
                      onClick={() => setIsEditing(!isEditing)}
                      className="bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600 transition-colors"
                    >
                      {isEditing ? "Cancel" : "Edit Profile"}
                    </button>
                  </div>

                  <form onSubmit={handleProfileUpdate} className="space-y-6">
                    <div className="grid md:grid-cols-2 gap-6">
                      <div>
                        <label className="block text-sm font-medium text-white mb-2">Full Name</label>
                        <input
                          type="text"
                          value={profileData.name}
                          onChange={(e) => setProfileData({...profileData, name: e.target.value})}
                          disabled={!isEditing}
                          className="w-full px-3 py-2 bg-slate-700 border border-slate-500 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-white mb-2">Email</label>
                        <input
                          type="email"
                          value={profileData.email}
                          disabled
                          className="w-full px-3 py-2 bg-slate-700 border border-slate-500 text-white rounded-lg opacity-50"
                        />
                        <p className="text-xs text-slate-400 mt-1">Email cannot be changed</p>
                      </div>
                    </div>

                    <div className="grid md:grid-cols-2 gap-6">
                      <div>
                        <label className="block text-sm font-medium text-white mb-2">Phone</label>
                        <input
                          type="tel"
                          value={profileData.phone}
                          onChange={(e) => setProfileData({...profileData, phone: e.target.value})}
                          disabled={!isEditing}
                          className="w-full px-3 py-2 bg-slate-700 border border-slate-500 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
                          placeholder="+91 98765 43210"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-white mb-2">Location</label>
                        <input
                          type="text"
                          value={profileData.location}
                          onChange={(e) => setProfileData({...profileData, location: e.target.value})}
                          disabled={!isEditing}
                          className="w-full px-3 py-2 bg-slate-700 border border-slate-500 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
                          placeholder="Mumbai, India"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-white mb-2">Bio</label>
                      <textarea
                        value={profileData.bio}
                        onChange={(e) => setProfileData({...profileData, bio: e.target.value})}
                        disabled={!isEditing}
                        rows="4"
                        className="w-full px-3 py-2 bg-slate-700 border border-slate-500 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 resize-none"
                        placeholder="Tell us about yourself and your travel experiences..."
                      />
                    </div>

                    {isEditing && (
                      <div className="flex gap-4">
                        <button
                          type="submit"
                          className="bg-green-500 text-white px-6 py-2 rounded-lg hover:bg-green-600 transition-colors"
                        >
                          Save Changes
                        </button>
                        <button
                          type="button"
                          onClick={() => setIsEditing(false)}
                          className="bg-slate-600 text-white px-6 py-2 rounded-lg hover:bg-slate-700 transition-colors"
                        >
                          Cancel
                        </button>
                      </div>
                    )}
                  </form>
                </div>
              )}

              {/* Preferences Tab */}
              {activeTab === "preferences" && (
                <div>
                  <h2 className="text-2xl font-bold text-white mb-6">Travel Preferences</h2>
                  
                  <div className="space-y-8">
                    <div>
                      <h3 className="text-lg font-semibold text-white mb-4">Budget Range</h3>
                      <div className="grid md:grid-cols-3 gap-4">
                        {budgetOptions.map(option => (
                          <div
                            key={option.value}
                            className={`p-4 rounded-lg border-2 cursor-pointer transition-all ${
                              profileData.travelPreferences.budget === option.value
                                ? "border-blue-500 bg-blue-500/10"
                                : "border-slate-600 hover:border-slate-500"
                            }`}
                            onClick={() => setProfileData({
                              ...profileData,
                              travelPreferences: { ...profileData.travelPreferences, budget: option.value }
                            })}
                          >
                            <div className="text-center">
                              <div className="text-2xl mb-2">{option.icon}</div>
                              <div className="text-white font-medium">{option.label}</div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div>
                      <h3 className="text-lg font-semibold text-white mb-4">Preferred Accommodation</h3>
                      <div className="grid md:grid-cols-4 gap-4">
                        {accommodationOptions.map(option => (
                          <div
                            key={option.value}
                            className={`p-4 rounded-lg border-2 cursor-pointer transition-all ${
                              profileData.travelPreferences.accommodation === option.value
                                ? "border-blue-500 bg-blue-500/10"
                                : "border-slate-600 hover:border-slate-500"
                            }`}
                            onClick={() => setProfileData({
                              ...profileData,
                              travelPreferences: { ...profileData.travelPreferences, accommodation: option.value }
                            })}
                          >
                            <div className="text-center">
                              <div className="text-2xl mb-2">{option.icon}</div>
                              <div className="text-white text-sm">{option.label}</div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div>
                      <h3 className="text-lg font-semibold text-white mb-4">Favorite Activities</h3>
                      <div className="grid md:grid-cols-3 gap-4">
                        {activityOptions.map(option => (
                          <div
                            key={option.value}
                            className={`p-4 rounded-lg border-2 cursor-pointer transition-all ${
                              profileData.travelPreferences.activities.includes(option.value)
                                ? "border-blue-500 bg-blue-500/10"
                                : "border-slate-600 hover:border-slate-500"
                            }`}
                            onClick={() => {
                              const activities = profileData.travelPreferences.activities.includes(option.value)
                                ? profileData.travelPreferences.activities.filter(a => a !== option.value)
                                : [...profileData.travelPreferences.activities, option.value];
                              setProfileData({
                                ...profileData,
                                travelPreferences: { ...profileData.travelPreferences, activities }
                              });
                            }}
                          >
                            <div className="text-center">
                              <div className="text-xl mb-2">{option.icon}</div>
                              <div className="text-white text-sm">{option.label}</div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Stats Tab */}
              {activeTab === "stats" && (
                <div>
                  <h2 className="text-2xl font-bold text-white mb-6">Travel Statistics</h2>
                  
                  <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                    <div className="bg-gradient-to-r from-blue-500 to-cyan-500 rounded-xl p-6 text-white text-center">
                      <div className="text-3xl font-bold mb-2">{stats.totalTrips}</div>
                      <div className="text-blue-100">Total Trips</div>
                    </div>
                    <div className="bg-gradient-to-r from-cyan-500 to-purple-500 rounded-xl p-6 text-white text-center">
                      <div className="text-3xl font-bold mb-2">{stats.countriesVisited}</div>
                      <div className="text-cyan-100">Countries Visited</div>
                    </div>
                    <div className="bg-gradient-to-r from-purple-500 to-pink-500 rounded-xl p-6 text-white text-center">
                      <div className="text-3xl font-bold mb-2">₹{stats.totalSpent.toLocaleString()}</div>
                      <div className="text-purple-100">Total Spent</div>
                    </div>
                    <div className="bg-gradient-to-r from-pink-500 to-red-500 rounded-xl p-6 text-white text-center">
                      <div className="text-3xl font-bold mb-2">{stats.favoriteSeason}</div>
                      <div className="text-pink-100">Favorite Season</div>
                    </div>
                  </div>

                  <div className="bg-slate-700 rounded-xl p-6">
                    <h3 className="text-lg font-semibold text-white mb-4">Recent Achievements</h3>
                    <div className="space-y-3">
                      <div className="flex items-center">
                        <div className="w-8 h-8 bg-yellow-500 rounded-full flex items-center justify-center mr-3">
                          <span className="text-lg">🏆</span>
                        </div>
                        <div>
                          <p className="text-white font-medium">Frequent Traveler</p>
                          <p className="text-slate-400 text-sm">Completed 5+ trips</p>
                        </div>
                      </div>
                      <div className="flex items-center">
                        <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center mr-3">
                          <span className="text-lg">🌍</span>
                        </div>
                        <div>
                          <p className="text-white font-medium">Globe Trotter</p>
                          <p className="text-slate-400 text-sm">Visited 10+ countries</p>
                        </div>
                      </div>
                      <div className="flex items-center">
                        <div className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center mr-3">
                          <span className="text-lg">💰</span>
                        </div>
                        <div>
                          <p className="text-white font-medium">Budget Master</p>
                          <p className="text-slate-400 text-sm">Stayed within budget 90% of the time</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Security Tab */}
              {activeTab === "security" && (
                <div>
                  <h2 className="text-2xl font-bold text-white mb-6">Security Settings</h2>
                  
                  <div className="space-y-6">
                    <div className="bg-slate-700 rounded-xl p-6">
                      <h3 className="text-lg font-semibold text-white mb-4">Password</h3>
                      <p className="text-slate-300 mb-4">Keep your account secure with a strong password</p>
                      <button className="bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600 transition-colors">
                        Change Password
                      </button>
                    </div>

                    <div className="bg-slate-700 rounded-xl p-6">
                      <h3 className="text-lg font-semibold text-white mb-4">Two-Factor Authentication</h3>
                      <p className="text-slate-300 mb-4">Add an extra layer of security to your account</p>
                      <div className="flex items-center justify-between">
                        <span className="text-slate-300">2FA Status: <span className="text-red-400">Disabled</span></span>
                        <button className="bg-green-500 text-white px-4 py-2 rounded-lg hover:bg-green-600 transition-colors">
                          Enable 2FA
                        </button>
                      </div>
                    </div>

                    <div className="bg-slate-700 rounded-xl p-6">
                      <h3 className="text-lg font-semibold text-white mb-4">Active Sessions</h3>
                      <p className="text-slate-300 mb-4">Manage devices that are signed into your account</p>
                      <div className="space-y-3">
                        <div className="flex items-center justify-between p-3 bg-slate-800 rounded-lg">
                          <div>
                            <p className="text-white">Current Session</p>
                            <p className="text-slate-400 text-sm">Chrome on Windows • Mumbai, India</p>
                          </div>
                          <span className="text-green-400 text-sm">Active</span>
                        </div>
                      </div>
                    </div>

                    <div className="bg-red-900/20 border border-red-500/30 rounded-xl p-6">
                      <h3 className="text-lg font-semibold text-red-400 mb-4">Danger Zone</h3>
                      <p className="text-slate-300 mb-4">Once you delete your account, there is no going back. Please be certain.</p>
                      <button
                        onClick={handleDeleteAccount}
                        className="bg-red-500 text-white px-4 py-2 rounded-lg hover:bg-red-600 transition-colors"
                      >
                        Delete Account
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
