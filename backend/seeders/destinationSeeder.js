import Destination from '../models/Destination.js';
import { inMemoryDB } from '../config/db.js';

const destinations = [
  {
    name: "Paris, France",
    country: "France",
    category: "europe",
    description: "The City of Light with iconic landmarks, world-class museums, and romantic charm.",
    highlights: ["Eiffel Tower", "Louvre Museum", "Notre-Dame", "Champs-Élysées"],
    bestTime: "April-June, September-October",
    budget: "$$$$",
    rating: 4.8,
    image: "https://images.unsplash.com/photo-1502602898536-47ad22581b52?w=500",
    isPopular: true
  },
  {
    name: "Tokyo, Japan",
    country: "Japan",
    category: "asia",
    description: "A fascinating blend of ultra-modern and traditional culture.",
    highlights: ["Shibuya Crossing", "Tokyo Skytree", "Senso-ji Temple", "Harajuku"],
    bestTime: "March-May, September-November",
    budget: "$$$",
    rating: 4.9,
    image: "https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?w=500",
    isPopular: true
  },
  {
    name: "New York City, USA",
    country: "United States",
    category: "america",
    description: "The city that never sleeps, filled with iconic landmarks and endless entertainment.",
    highlights: ["Times Square", "Central Park", "Statue of Liberty", "Broadway"],
    bestTime: "April-June, September-November",
    budget: "$$$$",
    rating: 4.7,
    image: "https://images.unsplash.com/photo-1496442226666-8d4d0e62e6e9?w=500",
    isPopular: true
  },
  {
    name: "Bali, Indonesia",
    country: "Indonesia",
    category: "asia",
    description: "Tropical paradise with stunning beaches, temples, and vibrant culture.",
    highlights: ["Ubud Rice Terraces", "Tanah Lot Temple", "Seminyak Beach", "Mount Batur"],
    bestTime: "April-October",
    budget: "$$",
    rating: 4.6,
    image: "https://images.unsplash.com/photo-1537953773345-d172ccf13cf1?w=500",
    isPopular: true
  },
  {
    name: "Rome, Italy",
    country: "Italy",
    category: "europe",
    description: "The Eternal City with ancient history, incredible architecture, and amazing food.",
    highlights: ["Colosseum", "Vatican City", "Trevi Fountain", "Roman Forum"],
    bestTime: "April-June, September-October",
    budget: "$$$",
    rating: 4.8,
    image: "https://images.unsplash.com/photo-1515542622106-78bda8ba0e5b?w=500",
    isPopular: true
  },
  {
    name: "Dubai, UAE",
    country: "United Arab Emirates",
    category: "asia",
    description: "Modern metropolis with luxury shopping, ultramodern architecture, and desert adventures.",
    highlights: ["Burj Khalifa", "Palm Jumeirah", "Dubai Mall", "Desert Safari"],
    bestTime: "November-March",
    budget: "$$$$",
    rating: 4.5,
    image: "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?w=500",
    isPopular: true
  },
  {
    name: "Machu Picchu, Peru",
    country: "Peru",
    category: "america",
    description: "Ancient Incan citadel set high in the Andes Mountains.",
    highlights: ["Inca Trail", "Huayna Picchu", "Sacred Valley", "Cusco"],
    bestTime: "May-September",
    budget: "$$",
    rating: 4.9,
    image: "https://images.unsplash.com/photo-1587595431973-160d0d94add1?w=500",
    isPopular: true
  },
  {
    name: "Santorini, Greece",
    country: "Greece",
    category: "europe",
    description: "Stunning island with white-washed buildings, blue domes, and breathtaking sunsets.",
    highlights: ["Oia Village", "Red Beach", "Fira", "Wine Tasting"],
    bestTime: "April-November",
    budget: "$$$",
    rating: 4.7,
    image: "https://images.unsplash.com/photo-1570077188670-e3a8d69ac5ff?w=500",
    isPopular: true
  },
  {
    name: "Sydney, Australia",
    country: "Australia",
    category: "oceania",
    description: "Vibrant harbor city with iconic Opera House and stunning harbor views.",
    highlights: ["Sydney Opera House", "Harbour Bridge", "Bondi Beach", "Royal Botanic Gardens"],
    bestTime: "September-November, March-May",
    budget: "$$$",
    rating: 4.6,
    image: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=500",
    isPopular: false
  },
  {
    name: "Cape Town, South Africa",
    country: "South Africa",
    category: "africa",
    description: "Stunning coastal city with Table Mountain and beautiful beaches.",
    highlights: ["Table Mountain", "Robben Island", "V&A Waterfront", "Cape of Good Hope"],
    bestTime: "October-April",
    budget: "$$",
    rating: 4.5,
    image: "https://images.unsplash.com/photo-1580060839134-75a5edca2e99?w=500",
    isPopular: false
  }
];

export const seedDestinations = async () => {
  try {
    // Try to seed MongoDB first
    try {
      await Destination.deleteMany({});
      await Destination.insertMany(destinations);
      console.log('✅ Destinations seeded to MongoDB successfully');
    } catch (error) {
      console.log('⚠️ MongoDB not available, seeding in-memory database');
      // Seed in-memory database
      inMemoryDB.destinations = destinations.map(dest => ({
        _id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
        ...dest,
        createdAt: new Date(),
        updatedAt: new Date()
      }));
      console.log('✅ Destinations seeded to in-memory database successfully');
    }
  } catch (error) {
    console.error('❌ Error seeding destinations:', error);
  }
};

export default destinations;
