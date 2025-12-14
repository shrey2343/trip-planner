import Destination from "../models/Destination.js";
import { inMemoryDB } from "../config/db.js";

// Get All Destinations (Public - for browsing)
export const getDestinations = async (req, res) => {
  try {
    const { category, search } = req.query;
    let destinations;

    try {
      let query = {};
      if (category && category !== 'all') {
        query.category = category;
      }
      if (search) {
        query.$or = [
          { name: { $regex: search, $options: 'i' } },
          { description: { $regex: search, $options: 'i' } }
        ];
      }
      destinations = await Destination.find(query).sort({ isPopular: -1, rating: -1 });
    } catch (error) {
      // MongoDB not available, get from in-memory
      destinations = inMemoryDB.destinations || [];
      if (category && category !== 'all') {
        destinations = destinations.filter(dest => dest.category === category);
      }
      if (search) {
        destinations = destinations.filter(dest => 
          dest.name.toLowerCase().includes(search.toLowerCase()) ||
          dest.description.toLowerCase().includes(search.toLowerCase())
        );
      }
    }

    res.status(200).json({ success: true, data: destinations });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Get Popular Destinations
export const getPopularDestinations = async (req, res) => {
  try {
    let destinations;
    try {
      destinations = await Destination.find({ isPopular: true }).sort({ rating: -1 }).limit(8);
    } catch (error) {
      // MongoDB not available, get from in-memory
      destinations = (inMemoryDB.destinations || []).filter(dest => dest.isPopular).slice(0, 8);
    }

    res.status(200).json({ success: true, data: destinations });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Get Destination by ID
export const getDestinationById = async (req, res) => {
  try {
    let destination;
    try {
      destination = await Destination.findById(req.params.id);
    } catch (error) {
      // MongoDB not available, get from in-memory
      destination = (inMemoryDB.destinations || []).find(dest => dest._id === req.params.id);
    }

    if (!destination) {
      return res.status(404).json({ success: false, message: "Destination not found" });
    }

    res.status(200).json({ success: true, data: destination });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Create Destination (Admin only)
export const createDestination = async (req, res) => {
  try {
    let destination;
    try {
      destination = await Destination.create(req.body);
    } catch (error) {
      // MongoDB not available, create in in-memory
      destination = {
        _id: Date.now().toString(),
        ...req.body,
        createdAt: new Date(),
        updatedAt: new Date()
      };
      if (!inMemoryDB.destinations) inMemoryDB.destinations = [];
      inMemoryDB.destinations.push(destination);
    }

    res.status(201).json({
      success: true,
      message: "Destination created successfully",
      data: destination,
    });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// Update Destination (Admin only)
export const updateDestination = async (req, res) => {
  try {
    let destination;
  try {
      destination = await Destination.findByIdAndUpdate(req.params.id, req.body, { new: true });
  } catch (error) {
      // MongoDB not available, update in in-memory
      const index = (inMemoryDB.destinations || []).findIndex(dest => dest._id === req.params.id);
      if (index !== -1) {
        inMemoryDB.destinations[index] = { 
          ...inMemoryDB.destinations[index], 
          ...req.body, 
          updatedAt: new Date() 
        };
        destination = inMemoryDB.destinations[index];
      }
    }

    if (!destination) {
      return res.status(404).json({ success: false, message: "Destination not found" });
    }

    res.status(200).json({ success: true, message: "Destination updated", data: destination });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// Delete Destination (Admin only)
export const deleteDestination = async (req, res) => {
  try {
    let destination;
    try {
      destination = await Destination.findById(req.params.id);
    } catch (error) {
      // MongoDB not available, get from in-memory
      destination = (inMemoryDB.destinations || []).find(dest => dest._id === req.params.id);
    }

    if (!destination) {
      return res.status(404).json({ success: false, message: "Destination not found" });
    }

    try {
    await Destination.findByIdAndDelete(req.params.id);
    } catch (error) {
      // MongoDB not available, delete from in-memory
      const index = (inMemoryDB.destinations || []).findIndex(dest => dest._id === req.params.id);
      if (index !== -1) {
        inMemoryDB.destinations.splice(index, 1);
      }
    }

    res.status(200).json({ success: true, message: "Destination deleted successfully" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
