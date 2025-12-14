import mongoose from "mongoose";
import { config } from "./config.js";
import { seedDestinations } from "../seeders/destinationSeeder.js";

// In-memory storage for development
export const inMemoryDB = {
  users: [],
  trips: [],
  destinations: [],
  expenses: [],
  profiles: []
};

const connectDB = async () => {
  try {
    // Try to connect to MongoDB first
    const conn = await mongoose.connect(config.MONGODB_URI);
    console.log(`MongoDB Connected: ${conn.connection.host}`);
    
    // Seed destinations
    await seedDestinations();
  } catch (error) {
    console.log(`MongoDB connection failed: ${error.message}`);
    console.log("Using in-memory database for development...");
    
    // Initialize some sample data
    inMemoryDB.users = [
      {
        _id: "1",
        name: "Demo User",
        email: "demo@example.com",
        password: "$2b$10$kOWyP8EekmmWLpfUuFcoOeZ.H1M0CUkupk2I/xgxhELKBw8q/jvBi", // "demo123" hashed
        role: "user",
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        _id: "2",
        name: "Nakul",
        email: "nakul@gmail.com",
        password: "$2b$10$YFATtQXaf/GrkbKfNbPekOC60cOF75wm5P3HaUVq61fZRO63461GO", // "123456" hashed
        role: "user",
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        _id: "3",
        name: "Shreya",
        email: "shreya@gmail.com",
        password: "$2b$10$YFATtQXaf/GrkbKfNbPekOC60cOF75wm5P3HaUVq61fZRO63461GO", // "123456" hashed
        role: "user",
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        _id: "4",
        name: "Admin",
        email: "admin@triplanner.com",
        password: "$2b$10$YFATtQXaf/GrkbKfNbPekOC60cOF75wm5P3HaUVq61fZRO63461GO", // "admin123" hashed
        role: "admin",
        createdAt: new Date(),
        updatedAt: new Date()
      }
    ];
    
    inMemoryDB.trips = [
      {
        _id: "1",
        title: "Paris Adventure",
        destination: "Paris, France",
        startDate: "2024-06-01",
        endDate: "2024-06-07",
        budget: 5000,
        description: "A wonderful trip to Paris",
        activities: "Visit Eiffel Tower, Louvre Museum, Seine River cruise",
        accommodation: "Hotel near Champs-Élysées",
        transportation: "Flight",
        createdBy: "3",
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        _id: "2",
        title: "Tokyo Explorer",
        destination: "Tokyo, Japan",
        startDate: "2024-07-15",
        endDate: "2024-07-22",
        budget: 4000,
        description: "Exploring the vibrant culture of Tokyo",
        activities: "Shibuya Crossing, Tokyo Skytree, Traditional temples",
        accommodation: "Business hotel in Shibuya",
        transportation: "Flight",
        createdBy: "3",
        createdAt: new Date(),
        updatedAt: new Date()
      }
    ];

    inMemoryDB.expenses = [
      {
        _id: "1",
        trip: "1",
        user: "3",
        category: "food",
        amount: 45,
        description: "Lunch at Café de Flore",
        date: "2024-01-15",
        currency: "INR",
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        _id: "2",
        trip: "1",
        user: "3",
        category: "transport",
        amount: 12,
        description: "Metro day pass",
        date: "2024-01-15",
        currency: "INR",
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        _id: "3",
        trip: "1",
        user: "3",
        category: "activities",
        amount: 25,
        description: "Louvre Museum ticket",
        date: "2024-01-16",
        currency: "INR",
        createdAt: new Date(),
        updatedAt: new Date()
      }
    ];

    inMemoryDB.profiles = [
      {
        _id: "1",
        user: "3",
        fullName: "Shreya",
        phone: "+91 98765 43210",
        location: "Mumbai, India",
        bio: "Passionate traveler exploring the world one destination at a time.",
        travelPreferences: {
          budget: "medium",
          accommodation: "hotel",
          transportation: "flight",
          activities: ["sightseeing", "food", "culture"]
        },
        stats: {
          totalTrips: 2,
          countriesVisited: 2,
          totalSpent: 82,
          favoriteSeason: "Summer"
        },
        createdAt: new Date(),
        updatedAt: new Date()
      }
    ];
    
    // Seed destinations
    await seedDestinations();
    
    console.log("In-memory database initialized with sample data");
  }
};

export default connectDB;
