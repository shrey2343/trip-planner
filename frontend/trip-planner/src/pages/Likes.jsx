import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

export default function Likes() {
  const [liked, setLiked] = useState([]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem("likedDestinationsData");
      setLiked(raw ? JSON.parse(raw) : []);
    } catch (_) {
      setLiked([]);
    }
  }, []);

  const removeLike = (id) => {
    const updated = liked.filter((d) => d._id !== id);
    setLiked(updated);
    localStorage.setItem("likedDestinationsData", JSON.stringify(updated));
    try {
      const idsRaw = localStorage.getItem("likedDestinations");
      if (idsRaw) {
        const ids = JSON.parse(idsRaw).filter((x) => x !== id);
        localStorage.setItem("likedDestinations", JSON.stringify(ids));
      }
    } catch (_) {}
  };

  return (
    <div className="min-h-screen bg-slate-900 pt-20">
      <div className="max-w-6xl mx-auto px-6 py-10">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl md:text-3xl font-bold text-white">Likes</h1>
          <Link to="/destinations" className="text-sm bg-blue-500 text-white px-3 py-2 rounded-lg hover:bg-blue-600">Add more</Link>
        </div>

        {liked.length === 0 ? (
          <div className="text-center py-16">
            <p className="text-slate-300 mb-4">No liked trips yet.</p>
            <Link to="/destinations" className="bg-blue-500 text-white px-5 py-2 rounded-lg hover:bg-blue-600">Browse Destinations</Link>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {liked.map((d) => (
              <div key={d._id} className="bg-slate-800 rounded-xl overflow-hidden border border-slate-600 shadow">
                <div className="relative h-36 overflow-hidden">
                  <img src={d.localImage || d.image} alt={d.name} className="w-full h-full object-cover" onError={(e) => { e.currentTarget.src = "/images/placeholder-temple.jpg"; }} />
                </div>
                <div className="p-4">
                  <div className="flex items-center justify-between mb-1">
                    <h3 className="text-base font-semibold text-white">{d.name}</h3>
                    <button onClick={() => removeLike(d._id)} className="text-xs bg-red-500 text-white px-2 py-1 rounded hover:bg-red-600">Remove</button>
                  </div>
                  <p className="text-xs text-slate-300 line-clamp-2 mb-2">{d.description}</p>
                  <div className="flex flex-wrap gap-1">
                    {(d.highlights || []).slice(0, 3).map((h, i) => (
                      <span key={i} className="text-[11px] bg-slate-700 text-slate-300 px-2 py-0.5 rounded-full">{h}</span>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
