import Trip from "../models/Trip.js";
import { inMemoryDB } from "../config/db.js";

export const createTrip = async (req, res) => {
  try {
    // Add payment status and timestamp
    const tripData = {
      ...req.body,
      createdBy: req.user._id,
      paymentStatus: 'completed', // Since trip is only created after successful payment
      paymentDate: new Date(),
      status: 'confirmed' // Trip is confirmed after payment
    };

    let trip;
    try {
      trip = await Trip.create(tripData);
    } catch (error) {
      // MongoDB not available, create in in-memory
      trip = {
        _id: Date.now().toString(),
        ...tripData,
        createdAt: new Date(),
        updatedAt: new Date()
      };
      inMemoryDB.trips.push(trip);
    }

    console.log('Trip created with payment:', {
      tripId: trip._id,
      title: trip.title,
      budget: trip.budget,
      paymentStatus: trip.paymentStatus
    });

    res.status(201).json({
      success: true,
      message: "Trip created successfully with payment confirmed",
      data: trip
    });
  } catch (error) {
    console.error('Trip creation error:', error);
    res.status(400).json({ success: false, message: error.message });
  }
};

export const getTrips = async (req, res) => {
  try {
    let trips;
    try {
      trips = await Trip.find({ createdBy: req.user._id }).populate("createdBy", "name email");
    } catch (error) {
      // MongoDB not available, get from in-memory
      trips = inMemoryDB.trips.filter(trip => trip.createdBy === req.user._id);
    }
    res.status(200).json({ success: true, data: trips });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getTripById = async (req, res) => {
  try {
    let trip;
    try {
      trip = await Trip.findById(req.params.id).populate("createdBy", "name email");
    } catch (error) {
      // MongoDB not available, get from in-memory
      trip = inMemoryDB.trips.find(t => t._id === req.params.id);
    }

    if (!trip) {
      return res.status(404).json({ success: false, message: "Trip not found" });
    }
    
    if (trip.createdBy !== req.user._id) {
      return res.status(403).json({ success: false, message: "Not authorized to access this trip" });
    }
    
    res.status(200).json({ success: true, data: trip });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const updateTrip = async (req, res) => {
  try {
    let trip;
    try {
      trip = await Trip.findById(req.params.id);
    } catch (error) {
      // MongoDB not available, get from in-memory
      trip = inMemoryDB.trips.find(t => t._id === req.params.id);
    }

    if (!trip) {
      return res.status(404).json({ success: false, message: "Trip not found" });
    }
    
    if (trip.createdBy !== req.user._id) {
      return res.status(403).json({ success: false, message: "Not authorized to update this trip" });
    }
    
    let updatedTrip;
    try {
      updatedTrip = await Trip.findByIdAndUpdate(req.params.id, req.body, { new: true });
    } catch (error) {
      // MongoDB not available, update in in-memory
      const index = inMemoryDB.trips.findIndex(t => t._id === req.params.id);
      if (index !== -1) {
        inMemoryDB.trips[index] = { ...inMemoryDB.trips[index], ...req.body, updatedAt: new Date() };
        updatedTrip = inMemoryDB.trips[index];
      }
    }

    res.status(200).json({ success: true, message: "Trip updated", data: updatedTrip });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

export const deleteTrip = async (req, res) => {
  try {
    let trip;
    try {
      trip = await Trip.findById(req.params.id);
    } catch (error) {
      // MongoDB not available, get from in-memory
      trip = inMemoryDB.trips.find(t => t._id === req.params.id);
    }

    if (!trip) {
      return res.status(404).json({ success: false, message: "Trip not found" });
    }
    
    if (trip.createdBy !== req.user._id) {
      return res.status(403).json({ success: false, message: "Not authorized to delete this trip" });
    }
    
    try {
      await Trip.findByIdAndDelete(req.params.id);
    } catch (error) {
      // MongoDB not available, delete from in-memory
      const index = inMemoryDB.trips.findIndex(t => t._id === req.params.id);
      if (index !== -1) {
        inMemoryDB.trips.splice(index, 1);
      }
    }

    res.status(200).json({ success: true, message: "Trip deleted successfully" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

