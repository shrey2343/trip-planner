import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { destinationAPI } from "../services/api.js";
import PaymentModal from "../components/PaymentModal.jsx";

export default function Destinations() {
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [peopleCount, setPeopleCount] = useState(0);
  const [season, setSeason] = useState("");
  const [destinations, setDestinations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [selectedDestination, setSelectedDestination] = useState(null);
  const [detailDestination, setDetailDestination] = useState(null);
  const [likedIds, setLikedIds] = useState(() => {
    try {
      const ids = localStorage.getItem("likedDestinations");
      return ids ? JSON.parse(ids) : [];
    } catch (_) { return []; }
  });

  // Load destinations from API
  useEffect(() => {
    const loadDestinations = async () => {
      try {
        setLoading(true);
        const response = await destinationAPI.getDestinations({
          category: selectedCategory === "all" ? undefined : selectedCategory,
          search: searchTerm || undefined
        });
        const apiData = response.data.data || [];
        // Ensure MP temples, 12 Jyotirlingas, and famous Indian temples are present
        const combined = [
          ...apiData,
          ...getMpTemples(),
          ...getJyotirlingas(),
          ...getFamousTemplesIndia()
        ];
        // Remove Paris card(s)
        setDestinations(combined.filter(d => (d.name || '').toLowerCase() !== 'paris, france'));
        setError(null);
      } catch (err) {
        console.error("Error loading destinations:", err);
        setError("Failed to load destinations");
        // Fallback to mock data plus temple sets
        const combined = [
          ...getMockDestinations(),
          ...getMpTemples(),
          ...getJyotirlingas(),
          ...getFamousTemplesIndia()
        ];
        setDestinations(combined.filter(d => (d.name || '').toLowerCase() !== 'paris, france'));
      } finally {
        setLoading(false);
      }
    };

    loadDestinations();
  }, [selectedCategory, searchTerm]);

  // Payment handling functions
  const handleBookNow = (destination) => {
    setSelectedDestination(destination);
    setShowPaymentModal(true);
  };

  const handlePaymentSuccess = (paymentData) => {
    console.log('Payment successful:', paymentData);
    // You can add additional success handling here
    // For example, show a success notification, redirect, etc.
  };

  const handleClosePaymentModal = () => {
    setShowPaymentModal(false);
    setSelectedDestination(null);
  };

  const openDetail = (destination) => {
    setDetailDestination(destination);
  };

  const closeDetail = () => {
    setDetailDestination(null);
  };

  const toggleLike = (destination) => {
    // toggle ids
    const exists = likedIds.includes(destination._id);
    const newIds = exists
      ? likedIds.filter((id) => id !== destination._id)
      : [...likedIds, destination._id];
    setLikedIds(newIds);
    localStorage.setItem("likedDestinations", JSON.stringify(newIds));

    // persist full cards list
    try {
      const raw = localStorage.getItem("likedDestinationsData");
      const list = raw ? JSON.parse(raw) : [];
      const filtered = list.filter((d) => d._id !== destination._id);
      const finalList = exists ? filtered : [...filtered, destination];
      localStorage.setItem("likedDestinationsData", JSON.stringify(finalList));
    } catch (_) {}
  };

  // Mock data fallback
  const getMockDestinations = () => [
    {
      _id: 1,
      name: "Paris, France",
      category: "europe",
      image: "/images/Paris1.webp",
      localImage: "/images/Paris1.webp",
      description: "The City of Light with iconic landmarks, world-class museums, and romantic charm.",
      highlights: ["Eiffel Tower", "Louvre Museum", "Notre-Dame", "Champs-Élysées"],
      bestTime: "April-June, September-October",

      rating: 4.8,
      basePrice: 75000
    },
    {
      _id: 2,
      name: "Tokyo, Japan",
      category: "asia",
      image: "https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?w=500",
      localImage: "/images/tokyo.webp",
      description: "A fascinating blend of ultra-modern and traditional culture.",
      highlights: ["Shibuya Crossing", "Tokyo Skytree", "Senso-ji Temple", "Harajuku"],
      bestTime: "March-May, September-November",

      rating: 4.9,
      basePrice: 65000
    },
    {
      _id: 3,
      name: "New York City, USA",
      category: "america",
      image: "https://images.unsplash.com/photo-1496442226666-8d4d0e62e6e9?w=500",
      localImage: "/images/newyork.webp",
      description: "The city that never sleeps, filled with iconic landmarks and endless entertainment.",
      highlights: ["Times Square", "Central Park", "Statue of Liberty", "Broadway"],
      bestTime: "April-June, September-November",

      rating: 4.7,
      basePrice: 85000
    },
    {
      _id: 4,
      name: "Bali, Indonesia",
      category: "asia",
      image: "https://images.unsplash.com/photo-1537953773345-d172ccf13cf1?w=500",
      localImage: "/images/bali.webp",
      description: "Tropical paradise with stunning beaches, temples, and vibrant culture.",
      highlights: ["Ubud Rice Terraces", "Tanah Lot Temple", "Seminyak Beach", "Mount Batur"],
      bestTime: "April-October",

      rating: 4.6,
      basePrice: 35000
    },
    {
      _id: 5,
      name: "Rome, Italy",
      category: "europe",
      image: "https://images.unsplash.com/photo-1515542622106-78bda8ba0e5b?w=500",
      localImage: "/images/rome.webp",
      description: "The Eternal City with ancient history, incredible architecture, and amazing food.",
      highlights: ["Colosseum", "Vatican City", "Trevi Fountain", "Roman Forum"],
      bestTime: "April-June, September-October",

      rating: 4.8,
      basePrice: 55000
    },
    {
      _id: 6,
      name: "Dubai, UAE",
      category: "asia",
      image: "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?w=500",
      localImage: "/images/dubai.webp",
      description: "Modern metropolis with luxury shopping, ultramodern architecture, and desert adventures.",
      highlights: ["Burj Khalifa", "Palm Jumeirah", "Dubai Mall", "Desert Safari"],
      bestTime: "November-March",

      rating: 4.5,
      basePrice: 70000
    },
    {
      _id: 7,
      name: "Machu Picchu, Peru",
      category: "america",
      image: "https://images.unsplash.com/photo-1587595431973-160d0d94add1?w=500",
      localImage: "/images/machu-picchu.webp",
      description: "Ancient Incan citadel set high in the Andes Mountains.",
      highlights: ["Inca Trail", "Huayna Picchu", "Sacred Valley", "Cusco"],
      bestTime: "May-September",

      rating: 4.9,
      basePrice: 45000
    },
    {
      _id: 8,
      name: "Santorini, Greece",
      category: "europe",
      image: "https://images.unsplash.com/photo-1570077188670-e3a8d69ac5ff?w=500",
      localImage: "/images/santorini.webp",
      description: "Stunning island with white-washed buildings, blue domes, and breathtaking sunsets.",
      highlights: ["Oia Village", "Red Beach", "Fira", "Wine Tasting"],
      bestTime: "April-November",

      rating: 4.7,
      basePrice: 60000
    }
  ];

  // Madhya Pradesh famous temples (local suggestions)
  const getMpTemples = () => [
    {
      _id: "mp-ujjain-mahakal",
      name: "Mahakaleshwar Jyotirlinga, Ujjain (MP)",
      category: "temples",
      region: "mp",
      image: "/images/mahakaleshwar.webp",
      localImage: "/images/mahakaleshwar.webp",
      description: "One of the twelve Jyotirlingas, revered Shiva temple on the banks of Shipra.",
      highlights: ["Bhasma Aarti", "Ram Ghat", "Kal Bhairav"],
      bestTime: "October-March",
      seasons: ["winter", "monsoon", "post-monsoon"],
      recommendedGroupSizes: { min: 1, max: 50 },

      rating: 4.8,
      basePrice: 5000
    },
    {
      _id: "mp-omkareshwar",
      name: "Shri Omkareshwar Jyotirlinga, Khandwa (MP)",
      category: "temples",
      region: "mp",
      image: "/images/omkareshwar.webp",
      localImage: "/images/omkareshwar.webp",
      description: "Island temple on Narmada shaped like the sacred Om symbol.",
      highlights: ["Narmada Aarti", "Parikrama Path", "Mamleshwar"],
      bestTime: "October-March",
      seasons: ["winter", "post-monsoon"],
      recommendedGroupSizes: { min: 1, max: 30 },

      rating: 4.7,
      basePrice: 4500
    },
    {
      _id: "mp-khajuraho",
      name: "Khajuraho Temples, Chhatarpur (MP)",
      category: "temples",
      region: "mp",
      image: "/images/khajuraho.webp",
      localImage: "/images/khajuraho.webp",
      description: "UNESCO World Heritage site famed for exquisite temple architecture.",
      highlights: ["Western Group", "Sound & Light Show", "Jagdambi Temple"],
      bestTime: "October-March",
      seasons: ["winter"],
      recommendedGroupSizes: { min: 2, max: 20 },

      rating: 4.6,
      basePrice: 12000
    },
    {
      _id: "mp-chitrakoot",
      name: "Chitrakoot Temples (MP/UP)",
      category: "temples",
      region: "mp",
      image: "https://source.unsplash.com/featured/?Chitrakoot,Ramghat,temple",
      localImage: "/images/chitrakoot.webp",
      description: "Mythological town of Lord Rama's exile, serene ghats and caves.",
      highlights: ["Ramghat", "Gupt Godavari", "Kamadgiri"],
      bestTime: "October-March",
      seasons: ["winter", "post-monsoon"],
      recommendedGroupSizes: { min: 2, max: 15 },

      rating: 4.5,
      basePrice: 8000
    }
  ];

  // 12 Jyotirlingas across India
  const getJyotirlingas = () => [
    {
      _id: "jyotir-somnath",
      name: "Somnath Jyotirlinga, Gujarat",
      category: "jyotirlinga",
      region: "india",
      image: "https://source.unsplash.com/featured/?Somnath,temple,Gujarat",
      localImage: "/images/somnath.webp",
      description: "First of the twelve Jyotirlingas on the western coast at Prabhas Patan.",
      highlights: ["Arabian Sea View", "Evening Aarti", "Sound & Light Show"],
      bestTime: "October-March",
      seasons: ["winter", "post-monsoon"],
      recommendedGroupSizes: { min: 1, max: 50 },

      rating: 4.8,
      basePrice: 12000
    },
    {
      _id: "jyotir-mallikarjun",
      name: "Mallikarjun (Srisailam), Andhra Pradesh",
      category: "jyotirlinga",
      region: "india",
      image: "https://source.unsplash.com/featured/?Srisailam,Mallikarjun,temple",
      localImage: "/images/srisailam.webp",
      description: "Picturesque temple on the Nallamala hills on the banks of Krishna river.",
      highlights: ["Krishna River", "Srisailam Dam", "Akkamahadevi Caves"],
      bestTime: "October-March",
      seasons: ["winter", "post-monsoon"],
      recommendedGroupSizes: { min: 1, max: 40 },

      rating: 4.7,
      basePrice: 11000
    },
    {
      _id: "jyotir-mahakal",
      name: "Mahakaleshwar, Ujjain (MP)",
      category: "jyotirlinga",
      region: "mp",
      image: "/images/mahakaleshwar.webp",
      localImage: "/images/mahakaleshwar.webp",
      description: "Famed for the Bhasma Aarti; one of the most revered Jyotirlingas.",
      highlights: ["Bhasma Aarti", "Ram Ghat", "Kal Bhairav"],
      bestTime: "October-March",
      seasons: ["winter", "post-monsoon", "monsoon"],
      recommendedGroupSizes: { min: 1, max: 50 },
   
      rating: 4.9,
      basePrice: 6000
    },
    {
      _id: "jyotir-omkareshwar",
      name: "Omkareshwar, Khandwa (MP)",
      category: "jyotirlinga",
      region: "mp",
      image: "https://source.unsplash.com/featured/?Omkareshwar,Narmada,temple",
      localImage: "/images/omkareshwar.webp",
      description: "Island temple in the shape of sacred Om on river Narmada.",
      highlights: ["Narmada Aarti", "Parikrama", "Mamleshwar"],
      bestTime: "October-March",
      seasons: ["winter", "post-monsoon"],
      recommendedGroupSizes: { min: 1, max: 30 },

      rating: 4.7,
      basePrice: 7000
    },
    {
      _id: "jyotir-kedarnath",
      name: "Kedarnath, Uttarakhand",
      category: "jyotirlinga",
      region: "india",
      image: "https://source.unsplash.com/featured/?Kedarnath,temple,Himalaya",
      localImage: "/images/kedarnath.webp",
      description: "Sacred Himalayan shrine, part of Char Dham; open in summer.",
      highlights: ["Himalayan Views", "Trek", "Mandakini River"],
      bestTime: "May-June, September-October",
      seasons: ["summer", "post-monsoon"],
      recommendedGroupSizes: { min: 1, max: 20 },

      rating: 4.9,
      basePrice: 20000
    },
    {
      _id: "jyotir-bhimashankar",
      name: "Bhimashankar, Maharashtra",
      category: "jyotirlinga",
      region: "india",
      image: "https://source.unsplash.com/featured/?Bhimashankar,temple,Maharashtra",
      localImage: "/images/bhimashankar.webp",
      description: "In the Sahyadri hills; popular for lush monsoon treks.",
      highlights: ["Wildlife Sanctuary", "Monsoon Trails"],
      bestTime: "October-March",
      seasons: ["winter", "post-monsoon", "monsoon"],
      recommendedGroupSizes: { min: 1, max: 25 },

      rating: 4.6,
      basePrice: 9000
    },
    {
      _id: "jyotir-vishwanath",
      name: "Kashi Vishwanath, Varanasi (UP)",
      category: "jyotirlinga",
      region: "india",
      image: "https://source.unsplash.com/featured/?Kashi,Vishwanath,Varanasi,temple",
      localImage: "/images/Kashi.webp",
      description: "Iconic Shiva temple on the ghats of the Ganga in the world’s oldest city.",
      highlights: ["Ganga Aarti", "Dashashwamedh Ghat"],
      bestTime: "October-March",
      seasons: ["winter", "post-monsoon"],
      recommendedGroupSizes: { min: 1, max: 40 },
    
      rating: 4.8,
      basePrice: 10000
    },
    {
      _id: "jyotir-trimbakeshwar",
      name: "Trimbakeshwar, Nashik (MH)",
      category: "jyotirlinga",
      region: "india",
      image: "https://source.unsplash.com/featured/?Trimbakeshwar,temple,Nashik",
      localImage: "/images/trimbakeshwar.webp",
      description: "Near the origin of river Godavari; important place for rituals.",
      highlights: ["Godavari Origin", "Kushavarta Kund"],
      bestTime: "October-March",
      seasons: ["winter", "post-monsoon"],
      recommendedGroupSizes: { min: 1, max: 35 },

      rating: 4.6,
      basePrice: 8000
    },
    {
      _id: "jyotir-nageshwar",
      name: "Nageshwar, Dwarka (Gujarat)",
      category: "jyotirlinga",
      region: "india",
      image: "https://source.unsplash.com/featured/?Nageshwar,temple,Dwarka",
      localImage: "/images/nageshwar.webp",
      description: "Near Dwarka; popular for coastal pilgrimages.",
      highlights: ["Dwarkadhish Temple", "Coastline"],
      bestTime: "October-March",
      seasons: ["winter", "post-monsoon"],
      recommendedGroupSizes: { min: 1, max: 40 },

      rating: 4.5,
      basePrice: 10000
    },
    {
      _id: "jyotir-viswanath-aurangabad",
      name: "Grishneshwar, Aurangabad (MH)",
      category: "jyotirlinga",
      region: "india",
      image: "https://source.unsplash.com/featured/?Grishneshwar,temple,Aurangabad",
      localImage: "/images/grishneshwar.webp",
      description: "Near Ellora Caves; the twelfth Jyotirlinga.",
      highlights: ["Ellora Caves", "Daulatabad Fort"],
      bestTime: "October-March",
      seasons: ["winter", "post-monsoon"],
      recommendedGroupSizes: { min: 1, max: 30 },
      
      rating: 4.5,
      basePrice: 9000
    },
    {
      _id: "jyotir-vaidyanath",
      name: "Baidyanath (Deoghar, Jharkhand)",
      category: "jyotirlinga",
      region: "india",
      image: "https://source.unsplash.com/featured/?Baidyanath,Deoghar,temple",
      localImage: "/images/baidyanath.webp",
      description: "Also known as Vaidyanath; major pilgrimage in eastern India.",
      highlights: ["Shrawan Mela", "Naulakha Temple"],
      bestTime: "October-March",
      seasons: ["winter", "post-monsoon"],
      recommendedGroupSizes: { min: 1, max: 40 },
     
      rating: 4.5,
      basePrice: 10000
    },
    {
      _id: "jyotir-rameshwaram",
      name: "Ramanathaswamy (Rameswaram, TN)",
      category: "jyotirlinga",
      region: "india",
      image: "https://source.unsplash.com/featured/?Rameshwaram,temple,ramanathaswamy",
      localImage: "/images/Ramanathaswamy1.webp",
      description: "Famous for the longest corridor among all Hindu temples.",
      highlights: ["Temple Corridor", "Dhanushkodi"],
      bestTime: "October-March",
      seasons: ["winter", "post-monsoon"],
      recommendedGroupSizes: { min: 1, max: 50 },
 
      rating: 4.7,
      basePrice: 18000
    },
    
  ];

  // Famous temples across India (non-Jyotirlinga)
  const getFamousTemplesIndia = () => [
    {
      _id: "in-kashi-vishwanath-corridor",
      name: "Kashi Vishwanath Corridor, Varanasi",
      category: "temples-india",
      region: "india",
      image: "https://source.unsplash.com/featured/?Varanasi,ghats,temple",
      localImage: "/images/corridor.webp",
      description: "Revitalized corridor connecting the temple to Ganga ghats.",
      highlights: ["Dashashwamedh Ghat", "Boat Ride"],
      bestTime: "October-March",
      seasons: ["winter", "post-monsoon"],
      recommendedGroupSizes: { min: 1, max: 50 },
  
      rating: 4.8,
      basePrice: 12000
    },
    {
      _id: "in-badrinath",
      name: "Badrinath Temple, Uttarakhand",
      category: "temples-india",
      region: "india",
      image: "https://source.unsplash.com/featured/?Badrinath,temple,Himalaya",
      localImage: "/images/Badrinath.webp",
      description: "Part of Char Dham; sacred Vishnu temple in the Himalayas.",
      highlights: ["Alaknanda River", "Tapt Kund"],
      bestTime: "May-June, September-October",
      seasons: ["summer", "post-monsoon"],
      recommendedGroupSizes: { min: 1, max: 25 },
    
      rating: 4.8,
      basePrice: 22000
    },
    {
      _id: "in-meenakshi",
      name: "Meenakshi Amman Temple, Madurai",
      category: "temples-india",
      region: "india",
      image: "https://source.unsplash.com/featured/?Meenakshi,temple,Madurai",
      localImage: "/images/Madurai.webp",
      description: "Iconic Dravidian architecture with towering gopurams.",
      highlights: ["Gopurams", "Halls of Thousand Pillars"],
      bestTime: "October-March",
      seasons: ["winter", "post-monsoon"],
      recommendedGroupSizes: { min: 1, max: 40 },

      rating: 4.9,
      basePrice: 15000
    },
    {
      _id: "in-jagannath",
      name: "Jagannath Temple, Puri",
      category: "temples-india",
      region: "india",
      image: "https://source.unsplash.com/featured/?Jagannath,temple,Puri",
      localImage: "/images/jagannath.webp",
      description: "Famous for Rath Yatra and mahaprasad traditions.",
      highlights: ["Rath Yatra", "Sea Beach"],
      bestTime: "October-March",
      seasons: ["winter", "post-monsoon"],
      recommendedGroupSizes: { min: 1, max: 50 },
   
      rating: 4.7,
      basePrice: 14000
    }
  ];

  const categories = [
    { id: "all", name: "All Destinations", icon: "🌍" },
    { id: "europe", name: "Europe", icon: "🏰" },
    { id: "asia", name: "Asia", icon: "🏯" },
    { id: "america", name: "Americas", icon: "🗽" },
    { id: "temples", name: "Temples (MP)", icon: "🛕" },
    { id: "jyotirlinga", name: "12 Jyotirlinga", icon: "🕉️" },
    { id: "temples-india", name: "Temples (India)", icon: "🇮🇳" }
  ];

  const filteredDestinations = destinations.filter(dest => {
    const matchesCategory = selectedCategory === "all" || dest.category === selectedCategory;
    const matchesSearch = dest.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         dest.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesSeason = !season || (Array.isArray(dest.seasons) && dest.seasons.includes(season));
    const matchesPeople = !peopleCount || (
      dest.recommendedGroupSizes &&
      peopleCount >= (dest.recommendedGroupSizes.min || 1) &&
      peopleCount <= (dest.recommendedGroupSizes.max || 9999)
    );
    return matchesCategory && matchesSearch && matchesSeason && matchesPeople;
  });

  const getBudgetColor = (budget) => {
    switch(budget) {
      case "$": return "text-green-400";
      case "$$": return "text-yellow-400";
      case "$$$": return "text-orange-400";
      case "$$$$": return "text-red-400";
      default: return "text-gray-400";
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 pt-20">
      <div className="max-w-7xl mx-auto px-6 py-12">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">
            Explore <span className="bg-gradient-to-r from-blue-400 to-cyan-400 bg-clip-text text-transparent">Destinations</span>
          </h1>
          <p className="text-xl text-slate-300 max-w-2xl mx-auto">
            Discover amazing places around the world and start planning your next adventure
          </p>
        </div>

        {/* Search and Filter */}
        <div className="mb-8">
          <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
            {/* Search */}
            <div className="relative flex-1 max-w-md">
              <svg className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <input
                type="text"
                placeholder="Search destinations..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-3 bg-slate-800 border border-slate-600 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* Category Filter */}
            <div className="flex gap-2 flex-wrap">
              {categories.map(category => (
                <button
                  key={category.id}
                  onClick={() => setSelectedCategory(category.id)}
                  className={`px-4 py-2 rounded-lg font-medium transition-all duration-300 ${
                    selectedCategory === category.id
                      ? "bg-blue-500 text-white"
                      : "bg-slate-800 text-slate-300 hover:bg-slate-700"
                  }`}
                >
                  <span className="mr-2">{category.icon}</span>
                  {category.name}
                </button>
              ))}
            </div>
          </div>

          {/* Additional Filters */}
          <div className="mt-4 grid sm:grid-cols-2 md:grid-cols-3 gap-3">
            <div>
              <label className="block text-slate-300 text-sm mb-2">How many people?</label>
              <input
                type="number"
                min="0"
                value={peopleCount}
                onChange={(e) => setPeopleCount(Number(e.target.value))}
                placeholder="e.g., 4"
                className="w-full px-3 py-2 bg-slate-800 border border-slate-600 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-slate-300 text-sm mb-2">Preferred season</label>
              <select
                value={season}
                onChange={(e) => setSeason(e.target.value)}
                className="w-full px-3 py-2 bg-slate-800 border border-slate-600 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">Any</option>
                <option value="winter">Winter (Oct-Mar)</option>
                <option value="post-monsoon">Post-Monsoon</option>
                <option value="monsoon">Monsoon</option>
                <option value="summer">Summer</option>
              </select>
            </div>
            <div className="flex items-end">
              <button
                onClick={() => { setPeopleCount(0); setSeason(""); }}
                className="w-full bg-slate-700 text-white px-4 py-2 rounded-lg hover:bg-slate-600 transition-colors"
              >
                Clear Extra Filters
              </button>
            </div>
          </div>
        </div>

                 {/* Loading State */}
         {loading && (
           <div className="text-center py-12">
             <div className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
             <p className="text-slate-300">Loading destinations...</p>
           </div>
         )}

         {/* Error State */}
         {error && (
           <div className="text-center py-12">
             <div className="w-16 h-16 bg-red-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
               <svg className="w-8 h-8 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                 <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
               </svg>
             </div>
             <h3 className="text-xl font-semibold text-white mb-2">Error Loading Destinations</h3>
             <p className="text-slate-300 mb-6">{error}</p>
             <button
               onClick={() => window.location.reload()}
               className="bg-blue-500 text-white px-6 py-2 rounded-lg hover:bg-blue-600 transition-colors"
             >
               Try Again
             </button>
           </div>
         )}

                 {/* Destinations Grid */}
        {!loading && !error && (
          <>
            {filteredDestinations.length > 0 ? (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {filteredDestinations.map(destination => (
                  <div
                    key={destination._id}
                    onClick={() => openDetail(destination)}
                    className="bg-gradient-to-br from-slate-800 to-slate-700 rounded-2xl overflow-hidden border border-slate-600 hover:border-blue-500 transition-all duration-300 hover:-translate-y-2 group shadow-lg hover:shadow-2xl cursor-pointer"
                  >
                   {/* Image */}
                   <div className="relative h-48 overflow-hidden">
                     <img
                       src={destination.localImage || destination.image}
                       alt={destination.name}
                       onError={(e) => { e.currentTarget.src = "/images/placeholder-temple.jpg"; }}
                       className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                     />
                                    <div className="absolute top-4 right-4 bg-gradient-to-r from-yellow-500 to-orange-500 backdrop-blur-sm rounded-full px-2 py-1 flex items-center shadow-lg">
                       <svg className="w-4 h-4 text-yellow-400 mr-1" fill="currentColor" viewBox="0 0 20 20">
                         <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                       </svg>
                       <span className="text-white text-sm font-medium">{destination.rating}</span>
                     </div>
                   </div>

                   {/* Content */}
                   <div className="p-6">
                     <div className="flex items-center justify-between mb-2">
                       <h3 className="text-lg font-bold text-white">{destination.name}</h3>
                       {/* Budget removed as requested */}
                     </div>

                     {/* Price Display */}
                     <div className="mb-3">
                       <div className="flex items-center justify-between">
                         <span className="text-sm text-slate-400">Starting from</span>
                         <span className="text-xl font-bold text-green-400">
                           ₹{destination.basePrice?.toLocaleString() || '50,000'}
                         </span>
                       </div>
                       <div className="text-xs text-slate-500 mt-1">
                         per person • 7 days, 6 nights
                       </div>
                     </div>

                     <p className="text-slate-300 text-sm mb-4 line-clamp-2">
                       {destination.description}
                     </p>

                     {/* Highlights */}
                     <div className="mb-4">
                       <div className="flex flex-wrap gap-1">
                         {destination.highlights.slice(0, 2).map((highlight, index) => (
                           <span key={index} className="text-xs bg-slate-700 text-slate-300 px-2 py-1 rounded-full">
                             {highlight}
                           </span>
                         ))}
                         {destination.highlights.length > 2 && (
                           <span className="text-xs bg-slate-700 text-slate-300 px-2 py-1 rounded-full">
                             +{destination.highlights.length - 2} more
                           </span>
                         )}
                       </div>
                     </div>

                     {/* Best Time */}
                     <div className="mb-4">
                       <p className="text-xs text-slate-400">
                         <span className="font-medium">Best time:</span> {destination.bestTime}
                       </p>
                     </div>

                     {/* Action Buttons */}
                     <div className="flex gap-2">
                      <button
                        onClick={(e) => { e.stopPropagation(); handleBookNow(destination); }}
                        className="flex-1 bg-gradient-to-r from-green-500 to-emerald-500 text-white py-2 px-3 rounded-lg text-sm font-medium hover:from-green-600 hover:to-emerald-600 transition-all duration-300 text-center shadow-lg hover:shadow-xl"
                      >
                        Book Now
                      </button>
                      <Link
                        to="/plan-trip"
                        state={{ destination: destination.name }}
                        onClick={(e) => e.stopPropagation()}
                        className="bg-gradient-to-r from-blue-500 to-cyan-500 text-white py-2 px-3 rounded-lg text-sm font-medium hover:from-blue-600 hover:to-cyan-600 transition-all duration-300 shadow-lg hover:shadow-xl"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                        </svg>
                      </Link>
                      <button onClick={(e) => { e.stopPropagation(); toggleLike(destination); }} className={`bg-gradient-to-r from-slate-700 to-slate-600 text-white py-2 px-3 rounded-lg text-sm font-medium transition-all duration-300 shadow-lg hover:shadow-xl ${likedIds.includes(destination._id) ? 'ring-2 ring-pink-500' : ''}`}>
                       <svg className={`w-4 h-4 ${likedIds.includes(destination._id) ? 'text-pink-400' : ''}`} fill={likedIds.includes(destination._id) ? 'currentColor' : 'none'} stroke="currentColor" viewBox="0 0 24 24">
                         <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                       </svg>
                     </button>
                   </div>
                 </div>
               </div>
             ))}
           </div>
         ) : (
           <div className="text-center py-12">
             <div className="w-24 h-24 bg-slate-800 rounded-full flex items-center justify-center mx-auto mb-4">
               <svg className="w-12 h-12 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                 <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
               </svg>
             </div>
             <h3 className="text-xl font-semibold text-white mb-2">No destinations found</h3>
             <p className="text-slate-300 mb-6">Try adjusting your search or filter criteria</p>
             <button
               onClick={() => {
                 setSearchTerm("");
                 setSelectedCategory("all");
               }}
               className="bg-blue-500 text-white px-6 py-2 rounded-lg hover:bg-blue-600 transition-colors"
             >
               Clear Filters
             </button>
           </div>
         )}
       </>
     )}

        {/* CTA Section */}
        <div className="mt-16 bg-gradient-to-r from-blue-500/20 to-cyan-500/20 rounded-2xl p-8 border border-blue-500/30 text-center">
          <h2 className="text-2xl font-bold text-white mb-4">
            Ready to Start Your Adventure?
          </h2>
          <p className="text-slate-300 mb-6">
            Choose your destination and let us help you plan the perfect trip
          </p>
          <Link
            to="/plan-trip"
            className="inline-flex items-center px-6 py-3 bg-blue-500 text-white font-semibold rounded-lg hover:bg-blue-600 transition-colors"
          >
            <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
            </svg>
            Start Planning
          </Link>
        </div>
      </div>

      {/* Payment Modal */}
      <PaymentModal
        isOpen={showPaymentModal}
        onClose={handleClosePaymentModal}
        destination={selectedDestination}
        onPaymentSuccess={handlePaymentSuccess}
      />

      {/* Detail Modal */}
      {detailDestination && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4" onClick={closeDetail}>
          <div className="bg-slate-800 border border-slate-600 rounded-2xl max-w-3xl w-full max-h-[85vh] my-4 overflow-hidden flex flex-col" onClick={(e) => e.stopPropagation()}>
            {/* Fixed banner */}
            <div className="relative h-48 sm:h-56 flex-shrink-0 overflow-hidden">
              <img
                src={detailDestination.localImage || detailDestination.image}
                alt={detailDestination.name}
                onError={(e) => { e.currentTarget.src = "/images/placeholder-temple.jpg"; }}
                className="w-full h-full object-cover"
              />
              <button onClick={closeDetail} className="absolute top-3 right-3 bg-black/40 hover:bg-black/60 text-white rounded-full p-2">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12"/></svg>
              </button>
            </div>
            <div className="p-5 sm:p-6 space-y-4 overflow-y-auto flex-1">
              <div className="flex items-start justify-between gap-4">
                <h3 className="text-2xl font-bold text-white">{detailDestination.name}</h3>
                <span className={`text-lg font-bold ${getBudgetColor(detailDestination.budget)}`}>{detailDestination.budget}</span>
              </div>

              <p className="text-slate-300 text-sm">{detailDestination.description}</p>

              <div>
                <h4 className="text-white font-semibold mb-2">Places to visit</h4>
                <div className="flex flex-wrap gap-2">
                  {(detailDestination.highlights || []).map((place, idx) => (
                    <span key={idx} className="text-xs bg-slate-700 text-slate-300 px-2 py-1 rounded-full">{place}</span>
                  ))}
                </div>
              </div>

              <div className="grid sm:grid-cols-3 gap-3 text-sm">
                <div className="bg-slate-700/50 rounded-lg p-3 text-slate-300"><span className="text-white font-medium">Best time:</span> {detailDestination.bestTime}</div>
                <div className="bg-slate-700/50 rounded-lg p-3 text-slate-300"><span className="text-white font-medium">Rating:</span> {detailDestination.rating}</div>
                <div className="bg-slate-700/50 rounded-lg p-3 text-slate-300"><span className="text-white font-medium">Starting from:</span> ₹{(detailDestination.basePrice || 50000).toLocaleString()}</div>
              </div>

              <div className="flex gap-3 pt-2">
                <button onClick={() => { setDetailDestination(null); handleBookNow(detailDestination); }} className="flex-1 bg-green-500 hover:bg-green-600 text-white py-2 rounded-lg">Book Now</button>
                <Link to="/plan-trip" state={{ destination: detailDestination.name }} onClick={() => setDetailDestination(null)} className="flex-1 text-center bg-blue-500 hover:bg-blue-600 text-white py-2 rounded-lg">Plan Trip</Link>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
