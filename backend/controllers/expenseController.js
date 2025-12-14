import Expense from "../models/Expense.js";
import Trip from "../models/Trip.js";
import { inMemoryDB } from "../config/db.js";

// Create Expense
export const createExpense = async (req, res) => {
  try {
    let expense;
    try {
      expense = await Expense.create({
        ...req.body,
        user: req.user._id
      });
    } catch (error) {
      // MongoDB not available, create in in-memory
      expense = {
        _id: Date.now().toString(),
        ...req.body,
        user: req.user._id,
        createdAt: new Date(),
        updatedAt: new Date()
      };
      inMemoryDB.expenses.push(expense);
    }

    res.status(201).json({ 
      success: true, 
      message: "Expense created successfully",
      data: expense 
    });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// Get All Expenses
export const getExpenses = async (req, res) => {
  try {
    let expenses;
    try {
      expenses = await Expense.find({ user: req.user._id })
        .populate('trip', 'title destination')
        .sort({ date: -1 });
    } catch (error) {
      // MongoDB not available, get from in-memory
      expenses = inMemoryDB.expenses.filter(exp => exp.user === req.user._id);
    }
    
    res.status(200).json({ success: true, data: expenses });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Get Expenses by Trip
export const getExpensesByTrip = async (req, res) => {
  try {
    let expenses;
    try {
      expenses = await Expense.find({ 
        user: req.user._id, 
        trip: req.params.tripId 
      }).sort({ date: -1 });
    } catch (error) {
      // MongoDB not available, get from in-memory
      expenses = inMemoryDB.expenses.filter(exp => 
        exp.user === req.user._id && exp.trip === req.params.tripId
      );
    }
    
    res.status(200).json({ success: true, data: expenses });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Get Expense by ID
export const getExpenseById = async (req, res) => {
  try {
    let expense;
    try {
      expense = await Expense.findById(req.params.id).populate('trip', 'title destination');
    } catch (error) {
      // MongoDB not available, get from in-memory
      expense = inMemoryDB.expenses.find(exp => exp._id === req.params.id);
    }

    if (!expense) {
      return res.status(404).json({ success: false, message: "Expense not found" });
    }

    if (expense.user !== req.user._id) {
      return res.status(403).json({ success: false, message: "Not authorized to access this expense" });
    }
    
    res.status(200).json({ success: true, data: expense });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Update Expense
export const updateExpense = async (req, res) => {
  try {
    let expense;
    try {
      expense = await Expense.findById(req.params.id);
    } catch (error) {
      // MongoDB not available, get from in-memory
      expense = inMemoryDB.expenses.find(exp => exp._id === req.params.id);
    }

    if (!expense) {
      return res.status(404).json({ success: false, message: "Expense not found" });
    }

    if (expense.user !== req.user._id) {
      return res.status(403).json({ success: false, message: "Not authorized to update this expense" });
    }

    let updatedExpense;
    try {
      updatedExpense = await Expense.findByIdAndUpdate(req.params.id, req.body, { new: true });
    } catch (error) {
      // MongoDB not available, update in in-memory
      const index = inMemoryDB.expenses.findIndex(exp => exp._id === req.params.id);
      if (index !== -1) {
        inMemoryDB.expenses[index] = { ...inMemoryDB.expenses[index], ...req.body, updatedAt: new Date() };
        updatedExpense = inMemoryDB.expenses[index];
      }
    }

    res.status(200).json({ success: true, message: "Expense updated", data: updatedExpense });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// Delete Expense
export const deleteExpense = async (req, res) => {
  try {
    let expense;
    try {
      expense = await Expense.findById(req.params.id);
    } catch (error) {
      // MongoDB not available, get from in-memory
      expense = inMemoryDB.expenses.find(exp => exp._id === req.params.id);
    }

    if (!expense) {
      return res.status(404).json({ success: false, message: "Expense not found" });
    }

    if (expense.user !== req.user._id) {
      return res.status(403).json({ success: false, message: "Not authorized to delete this expense" });
    }

    try {
      await Expense.findByIdAndDelete(req.params.id);
    } catch (error) {
      // MongoDB not available, delete from in-memory
      const index = inMemoryDB.expenses.findIndex(exp => exp._id === req.params.id);
      if (index !== -1) {
        inMemoryDB.expenses.splice(index, 1);
      }
    }

    res.status(200).json({ success: true, message: "Expense deleted successfully" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Get Expense Statistics
export const getExpenseStats = async (req, res) => {
  try {
    let expenses;
    try {
      expenses = await Expense.find({ user: req.user._id });
    } catch (error) {
      // MongoDB not available, get from in-memory
      expenses = inMemoryDB.expenses.filter(exp => exp.user === req.user._id);
    }

    const stats = {
      totalExpenses: expenses.length,
      totalAmount: expenses.reduce((sum, exp) => sum + exp.amount, 0),
      categoryBreakdown: {},
      monthlyBreakdown: {}
    };

    // Calculate category breakdown
    expenses.forEach(expense => {
      if (!stats.categoryBreakdown[expense.category]) {
        stats.categoryBreakdown[expense.category] = { count: 0, amount: 0 };
      }
      stats.categoryBreakdown[expense.category].count++;
      stats.categoryBreakdown[expense.category].amount += expense.amount;
    });

    res.status(200).json({ success: true, data: stats });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
