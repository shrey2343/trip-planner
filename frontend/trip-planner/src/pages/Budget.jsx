import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { expenseAPI, tripAPI } from "../services/api.js";

export default function Budget() {
  const [user, setUser] = useState(null);
  const [expenses, setExpenses] = useState([]);
  const [trips, setTrips] = useState([]);
  const [showAddExpense, setShowAddExpense] = useState(false);
  const [selectedTrip, setSelectedTrip] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [newExpense, setNewExpense] = useState({
    tripId: "",
    category: "food",
    amount: "",
    description: "",
    date: new Date().toISOString().split('T')[0]
  });

  const expenseCategories = [
    { id: "food", name: "Food & Dining", icon: "🍽️", color: "bg-orange-500" },
    { id: "transport", name: "Transportation", icon: "🚗", color: "bg-blue-500" },
    { id: "accommodation", name: "Accommodation", icon: "🏨", color: "bg-purple-500" },
    { id: "activities", name: "Activities", icon: "🎯", color: "bg-green-500" },
    { id: "shopping", name: "Shopping", icon: "🛍️", color: "bg-pink-500" },
    { id: "other", name: "Other", icon: "📝", color: "bg-gray-500" }
  ];

  useEffect(() => {
    const userData = localStorage.getItem("user");
    if (userData) {
      setUser(JSON.parse(userData));
      loadData();
    }
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      setError(null);

      // Load trips and expenses in parallel
      const [tripsResponse, expensesResponse] = await Promise.all([
        tripAPI.getTrips(),
        expenseAPI.getExpenses()
      ]);

      setTrips(tripsResponse.data.data || []);
      setExpenses(expensesResponse.data.data || []);
    } catch (err) {
      console.error("Error loading data:", err);
      setError("Failed to load data");
      // Fallback to mock data
      loadMockData();
    } finally {
      setLoading(false);
    }
  };

  const loadMockData = () => {
    // Mock trips data
    const mockTrips = [
      { _id: "1", title: "Paris Adventure", budget: 2500, destination: "Paris, France" },
      { _id: "2", title: "Tokyo Explorer", budget: 3000, destination: "Tokyo, Japan" },
      { _id: "3", title: "Bali Getaway", budget: 1500, destination: "Bali, Indonesia" }
    ];

    // Mock expenses data
    const mockExpenses = [
      { _id: "1", trip: "1", category: "food", amount: 45, description: "Lunch at Café de Flore", date: "2024-01-15" },
      { _id: "2", trip: "1", category: "transport", amount: 12, description: "Metro day pass", date: "2024-01-15" },
      { _id: "3", trip: "1", category: "activities", amount: 25, description: "Louvre Museum ticket", date: "2024-01-16" },
      { _id: "4", trip: "2", category: "food", amount: 32, description: "Sushi dinner", date: "2024-01-20" },
      { _id: "5", trip: "2", category: "accommodation", amount: 120, description: "Hotel night", date: "2024-01-20" },
      { _id: "6", trip: "3", category: "activities", amount: 50, description: "Volcano hiking tour", date: "2024-01-25" }
    ];

    setTrips(mockTrips);
    setExpenses(mockExpenses);
  };

  const handleAddExpense = async (e) => {
    e.preventDefault();
    try {
      const expenseData = {
        ...newExpense,
        trip: newExpense.tripId,
        amount: parseFloat(newExpense.amount)
      };
      
      const response = await expenseAPI.createExpense(expenseData);
      setExpenses([response.data.data, ...expenses]);
      
      setNewExpense({
        tripId: "",
        category: "food",
        amount: "",
        description: "",
        date: new Date().toISOString().split('T')[0]
      });
      setShowAddExpense(false);
    } catch (err) {
      console.error("Error adding expense:", err);
      alert("Failed to add expense. Please try again.");
    }
  };

  const filteredExpenses = selectedTrip === "all" 
    ? expenses 
    : expenses.filter(exp => exp.trip === selectedTrip);

  const totalSpent = filteredExpenses.reduce((sum, exp) => sum + exp.amount, 0);
  const totalBudget = selectedTrip === "all" 
    ? trips.reduce((sum, trip) => sum + trip.budget, 0)
    : trips.find(trip => trip._id === selectedTrip)?.budget || 0;

  const budgetUsed = totalBudget > 0 ? (totalSpent / totalBudget) * 100 : 0;

  const expensesByCategory = expenseCategories.map(category => {
    const categoryExpenses = filteredExpenses.filter(exp => exp.category === category.id);
    const total = categoryExpenses.reduce((sum, exp) => sum + exp.amount, 0);
    return { ...category, total, count: categoryExpenses.length };
  }).filter(cat => cat.total > 0);

  const getCategoryInfo = (categoryId) => {
    return expenseCategories.find(cat => cat.id === categoryId) || expenseCategories[0];
  };

  const getTripName = (tripId) => {
    const trip = trips.find(t => t._id === tripId);
    return trip ? trip.title : "Unknown Trip";
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-slate-900 pt-20 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-3xl font-bold text-white mb-4">Please Sign In</h1>
          <p className="text-slate-300 mb-6">You need to be signed in to track your expenses</p>
          <Link to="/login" className="bg-blue-500 text-white px-6 py-3 rounded-lg hover:bg-blue-600 transition-colors">
            Sign In
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 pt-20">
      <div className="max-w-6xl mx-auto px-6 py-12">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-8">
          <div>
            <h1 className="text-4xl font-bold text-white mb-2">
              <span className="bg-gradient-to-r from-green-400 to-blue-400 bg-clip-text text-transparent">Budget</span> Tracker
            </h1>
            <p className="text-slate-300">Keep track of your travel expenses and stay within budget</p>
          </div>
          <button
            onClick={() => setShowAddExpense(true)}
            className="mt-4 md:mt-0 bg-gradient-to-r from-blue-500 to-cyan-500 text-white px-6 py-3 rounded-lg hover:from-blue-600 hover:to-cyan-600 transition-all duration-300 flex items-center shadow-lg hover:shadow-xl"
          >
            <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
            </svg>
            Add Expense
          </button>
        </div>

        {/* Trip Filter */}
        <div className="mb-8">
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setSelectedTrip("all")}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                selectedTrip === "all"
                  ? "bg-blue-500 text-white"
                  : "bg-slate-800 text-slate-300 hover:bg-slate-700"
              }`}
            >
              All Trips
            </button>
                         {trips.map(trip => (
               <button
                 key={trip._id}
                 onClick={() => setSelectedTrip(trip._id)}
                 className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                   selectedTrip === trip._id
                     ? "bg-blue-500 text-white"
                     : "bg-slate-800 text-slate-300 hover:bg-slate-700"
                 }`}
               >
                 {trip.title}
               </button>
             ))}
          </div>
        </div>

        {/* Budget Overview */}
                 <div className="grid md:grid-cols-3 gap-6 mb-8">
           <div className="bg-gradient-to-br from-blue-500/20 to-cyan-500/20 rounded-2xl p-6 border border-blue-500/30 backdrop-blur-sm">
             <h3 className="text-lg font-semibold text-white mb-2">Total Budget</h3>
             <p className="text-3xl font-bold bg-gradient-to-r from-blue-400 to-cyan-400 bg-clip-text text-transparent">₹{totalBudget.toLocaleString()}</p>
           </div>
           <div className="bg-gradient-to-br from-green-500/20 to-emerald-500/20 rounded-2xl p-6 border border-green-500/30 backdrop-blur-sm">
             <h3 className="text-lg font-semibold text-white mb-2">Total Spent</h3>
             <p className="text-3xl font-bold bg-gradient-to-r from-green-400 to-emerald-400 bg-clip-text text-transparent">₹{totalSpent.toLocaleString()}</p>
           </div>
           <div className={`rounded-2xl p-6 border backdrop-blur-sm ${totalBudget - totalSpent >= 0 ? 'bg-gradient-to-br from-cyan-500/20 to-blue-500/20 border-cyan-500/30' : 'bg-gradient-to-br from-red-500/20 to-pink-500/20 border-red-500/30'}`}>
             <h3 className="text-lg font-semibold text-white mb-2">Remaining</h3>
             <p className={`text-3xl font-bold ${totalBudget - totalSpent >= 0 ? 'bg-gradient-to-r from-cyan-400 to-blue-400 bg-clip-text text-transparent' : 'bg-gradient-to-r from-red-400 to-pink-400 bg-clip-text text-transparent'}`}>
               ₹{(totalBudget - totalSpent).toLocaleString()}
             </p>
           </div>
         </div>

        {/* Budget Progress */}
        <div className="bg-slate-800 rounded-2xl p-6 border border-slate-600 mb-8">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-white">Budget Usage</h3>
            <span className={`text-sm font-medium ${budgetUsed > 100 ? 'text-red-400' : budgetUsed > 80 ? 'text-yellow-400' : 'text-green-400'}`}>
              {budgetUsed.toFixed(1)}%
            </span>
          </div>
          <div className="w-full bg-slate-700 rounded-full h-3">
            <div
              className={`h-3 rounded-full transition-all duration-500 ${
                budgetUsed > 100 ? 'bg-red-500' : budgetUsed > 80 ? 'bg-yellow-500' : 'bg-green-500'
              }`}
              style={{ width: `${Math.min(budgetUsed, 100)}%` }}
            ></div>
          </div>
        </div>

        {/* Category Breakdown */}
        {expensesByCategory.length > 0 && (
          <div className="bg-slate-800 rounded-2xl p-6 border border-slate-600 mb-8">
            <h3 className="text-lg font-semibold text-white mb-6">Spending by Category</h3>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {expensesByCategory.map(category => (
                <div key={category.id} className="flex items-center p-4 bg-slate-700 rounded-lg">
                  <div className={`w-12 h-12 ${category.color} rounded-lg flex items-center justify-center mr-4`}>
                    <span className="text-2xl">{category.icon}</span>
                  </div>
                  <div>
                    <p className="text-white font-medium">{category.name}</p>
                    <p className="text-slate-300 text-sm">₹{category.total.toLocaleString()}</p>
                    <p className="text-slate-400 text-xs">{category.count} expenses</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Recent Expenses */}
        <div className="bg-slate-800 rounded-2xl p-6 border border-slate-600">
          <h3 className="text-lg font-semibold text-white mb-6">Recent Expenses</h3>
          {filteredExpenses.length > 0 ? (
            <div className="space-y-4">
              {filteredExpenses.slice(0, 10).map(expense => {
                const category = getCategoryInfo(expense.category);
                return (
                  <div key={expense.id} className="flex items-center justify-between p-4 bg-slate-700 rounded-lg">
                    <div className="flex items-center">
                      <div className={`w-10 h-10 ${category.color} rounded-lg flex items-center justify-center mr-4`}>
                        <span className="text-lg">{category.icon}</span>
                      </div>
                      <div>
                        <p className="text-white font-medium">{expense.description}</p>
                        <p className="text-slate-400 text-sm">{getTripName(expense.tripId)} • {new Date(expense.date).toLocaleDateString()}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-white font-semibold">₹{expense.amount.toLocaleString()}</p>
                      <p className="text-slate-400 text-sm">{category.name}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="text-center py-8">
              <div className="w-16 h-16 bg-slate-700 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" />
                </svg>
              </div>
              <p className="text-slate-300 mb-4">No expenses recorded yet</p>
              <button
                onClick={() => setShowAddExpense(true)}
                className="bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600 transition-colors"
              >
                Add Your First Expense
              </button>
            </div>
          )}
        </div>

        {/* Add Expense Modal */}
        {showAddExpense && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-slate-800 rounded-2xl p-8 max-w-md w-full">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-white">Add Expense</h2>
                <button
                  onClick={() => setShowAddExpense(false)}
                  className="text-slate-400 hover:text-white"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              <form onSubmit={handleAddExpense} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-white mb-2">Trip</label>
                  <select
                    value={newExpense.tripId}
                    onChange={(e) => setNewExpense({...newExpense, tripId: e.target.value})}
                    className="w-full px-3 py-2 bg-slate-700 border border-slate-500 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  >
                    <option value="">Select a trip</option>
                                         {trips.map(trip => (
                       <option key={trip._id} value={trip._id}>{trip.title}</option>
                     ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-white mb-2">Category</label>
                  <select
                    value={newExpense.category}
                    onChange={(e) => setNewExpense({...newExpense, category: e.target.value})}
                    className="w-full px-3 py-2 bg-slate-700 border border-slate-500 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    {expenseCategories.map(category => (
                      <option key={category.id} value={category.id}>
                        {category.icon} {category.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-white mb-2">Amount (₹)</label>
                  <input
                    type="number"
                    step="0.01"
                    value={newExpense.amount}
                    onChange={(e) => setNewExpense({...newExpense, amount: e.target.value})}
                    className="w-full px-3 py-2 bg-slate-700 border border-slate-500 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-white mb-2">Description</label>
                  <input
                    type="text"
                    value={newExpense.description}
                    onChange={(e) => setNewExpense({...newExpense, description: e.target.value})}
                    className="w-full px-3 py-2 bg-slate-700 border border-slate-500 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-white mb-2">Date</label>
                  <input
                    type="date"
                    value={newExpense.date}
                    onChange={(e) => setNewExpense({...newExpense, date: e.target.value})}
                    className="w-full px-3 py-2 bg-slate-700 border border-slate-500 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>

                <div className="flex gap-4 pt-4">
                  <button
                    type="submit"
                    className="flex-1 bg-blue-500 text-white py-2 px-4 rounded-lg hover:bg-blue-600 transition-colors"
                  >
                    Add Expense
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowAddExpense(false)}
                    className="flex-1 bg-slate-600 text-white py-2 px-4 rounded-lg hover:bg-slate-700 transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
