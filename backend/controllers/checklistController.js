import { inMemoryDB } from "../config/db.js";

// Get checklist for a trip
export const getChecklist = async (req, res) => {
  try {
    const { tripId } = req.params;
    
    // Find checklist in memory
    const checklist = inMemoryDB.checklists?.find(
      c => c.tripId === tripId && c.userId === req.user._id
    );

    if (!checklist) {
      // Return default checklist
      const defaultChecklist = generateDefaultChecklist(tripId, req.user._id);
      res.status(200).json({ success: true, data: defaultChecklist });
    } else {
      res.status(200).json({ success: true, data: checklist });
    }
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Create or update checklist
export const saveChecklist = async (req, res) => {
  try {
    const { tripId } = req.params;
    const { items } = req.body;

    if (!inMemoryDB.checklists) {
      inMemoryDB.checklists = [];
    }

    const existingIndex = inMemoryDB.checklists.findIndex(
      c => c.tripId === tripId && c.userId === req.user._id
    );

    const checklist = {
      _id: existingIndex >= 0 ? inMemoryDB.checklists[existingIndex]._id : Date.now().toString(),
      tripId,
      userId: req.user._id,
      items,
      updatedAt: new Date()
    };

    if (existingIndex >= 0) {
      inMemoryDB.checklists[existingIndex] = checklist;
    } else {
      checklist.createdAt = new Date();
      inMemoryDB.checklists.push(checklist);
    }

    res.status(200).json({ 
      success: true, 
      message: "Checklist saved successfully",
      data: checklist 
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Generate default checklist
function generateDefaultChecklist(tripId, userId) {
  return {
    _id: Date.now().toString(),
    tripId,
    userId,
    items: [
      { id: 1, category: 'Documents', text: 'Passport', checked: false },
      { id: 2, category: 'Documents', text: 'Visa', checked: false },
      { id: 3, category: 'Documents', text: 'Travel insurance', checked: false },
      { id: 4, category: 'Documents', text: 'Flight tickets', checked: false },
      { id: 5, category: 'Documents', text: 'Hotel bookings', checked: false },
      { id: 6, category: 'Money', text: 'Credit/Debit cards', checked: false },
      { id: 7, category: 'Money', text: 'Cash (local currency)', checked: false },
      { id: 8, category: 'Health', text: 'Medications', checked: false },
      { id: 9, category: 'Health', text: 'First aid kit', checked: false },
      { id: 10, category: 'Electronics', text: 'Phone charger', checked: false },
      { id: 11, category: 'Electronics', text: 'Power bank', checked: false },
      { id: 12, category: 'Electronics', text: 'Camera', checked: false },
      { id: 13, category: 'Clothing', text: 'Comfortable shoes', checked: false },
      { id: 14, category: 'Clothing', text: 'Weather-appropriate clothes', checked: false },
      { id: 15, category: 'Toiletries', text: 'Toothbrush & toothpaste', checked: false },
      { id: 16, category: 'Toiletries', text: 'Sunscreen', checked: false }
    ],
    createdAt: new Date(),
    updatedAt: new Date()
  };
}
