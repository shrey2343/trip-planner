import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

export default function Cart() {
  const [items, setItems] = useState([]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem("cartItemsData");
      setItems(raw ? JSON.parse(raw) : []);
    } catch (_) {
      setItems([]);
    }
  }, []);

  const save = (next) => {
    setItems(next);
    localStorage.setItem("cartItemsData", JSON.stringify(next));
    // notify navbar badge
    window.dispatchEvent(new Event("storage"));
  };

  const removeItem = (id) => {
    const next = items.filter((i) => i._id !== id);
    save(next);
  };

  const changeQty = (id, delta) => {
    const next = items.map((i) => i._id === id ? { ...i, qty: Math.max(1, (i.qty || 1) + delta) } : i);
    save(next);
  };

  const total = items.reduce((sum, i) => sum + (i.basePrice || 0) * (i.qty || 1), 0);

  return (
    <div className="min-h-screen bg-slate-900 pt-20">
      <div className="max-w-5xl mx-auto px-6 py-10">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl md:text-3xl font-bold text-white">Cart</h1>
          <Link to="/destinations" className="text-sm bg-blue-500 text-white px-3 py-2 rounded-lg hover:bg-blue-600">Add more</Link>
        </div>

        {items.length === 0 ? (
          <div className="text-center py-16">
            <p className="text-slate-300 mb-4">Your cart is empty.</p>
            <Link to="/destinations" className="bg-blue-500 text-white px-5 py-2 rounded-lg hover:bg-blue-600">Browse Destinations</Link>
          </div>
        ) : (
          <div className="grid md:grid-cols-3 gap-6">
            <div className="md:col-span-2 space-y-4">
              {items.map((i) => (
                <div key={i._id} className="flex items-center gap-4 bg-slate-800 border border-slate-600 rounded-xl p-4">
                  <div className="w-24 h-20 overflow-hidden rounded-lg flex-shrink-0">
                    <img src={i.localImage || i.image} alt={i.name} className="w-full h-full object-cover" onError={(e) => { e.currentTarget.src = "/images/placeholder-temple.jpg"; }} />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <h3 className="text-white font-semibold text-sm md:text-base">{i.name}</h3>
                      <button onClick={() => removeItem(i._id)} className="text-xs bg-red-500 text-white px-2 py-1 rounded hover:bg-red-600">Remove</button>
                    </div>
                    <div className="text-slate-300 text-xs md:text-sm">₹{(i.basePrice || 0).toLocaleString()} per person</div>
                    <div className="flex items-center gap-2 mt-2">
                      <button onClick={() => changeQty(i._id, -1)} className="w-6 h-6 bg-slate-700 text-white rounded">-</button>
                      <span className="text-white text-sm">{i.qty || 1}</span>
                      <button onClick={() => changeQty(i._id, 1)} className="w-6 h-6 bg-slate-700 text-white rounded">+</button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <div className="bg-slate-800 border border-slate-600 rounded-xl p-4 h-fit">
              <h2 className="text-white font-semibold mb-3">Summary</h2>
              <div className="flex items-center justify-between text-slate-300 mb-2">
                <span>Items</span>
                <span>{items.length}</span>
              </div>
              <div className="flex items-center justify-between text-white font-bold text-lg mt-2">
                <span>Total</span>
                <span>₹{total.toLocaleString()}</span>
              </div>
              <button className="mt-4 w-full bg-green-500 hover:bg-green-600 text-white py-2 rounded-lg">Checkout</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
