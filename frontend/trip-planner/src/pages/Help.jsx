export default function Help() {
  return (
    <div className="min-h-screen bg-slate-900">
      <div className="max-w-5xl mx-auto px-6 py-16">
        <div className="text-center mb-10">
          <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">Help Center</h1>
          <p className="text-slate-300">Find answers, guides, and support for TripPlanner</p>
        </div>

        <div className="grid md:grid-cols-3 gap-6 mb-10">
          <div className="bg-slate-800 border border-slate-600 rounded-2xl p-6">
            <h3 className="text-white font-semibold mb-2">Getting Started</h3>
            <p className="text-slate-300 text-sm">Create an account, set up your profile, and start planning trips.</p>
          </div>
          <div className="bg-slate-800 border border-slate-600 rounded-2xl p-6">
            <h3 className="text-white font-semibold mb-2">Trip Planning</h3>
            <p className="text-slate-300 text-sm">Add destinations, dates, budgets, activities, and accommodation.</p>
          </div>
          <div className="bg-slate-800 border border-slate-600 rounded-2xl p-6">
            <h3 className="text-white font-semibold mb-2">Account & Security</h3>
            <p className="text-slate-300 text-sm">Manage your account, passwords, and data privacy settings.</p>
          </div>
        </div>

        <div className="bg-slate-800 border border-slate-600 rounded-2xl p-6">
          <h2 className="text-2xl text-white font-bold mb-4">Frequently Asked Questions</h2>
          <div className="space-y-4">
            <details className="group bg-slate-700/50 rounded-lg p-4">
              <summary className="cursor-pointer text-white font-medium">How do I create a trip?</summary>
              <p className="mt-2 text-slate-300 text-sm">Go to Plan Trip, add a title, destination, dates, and optional budget and description, then save.</p>
            </details>
            <details className="group bg-slate-700/50 rounded-lg p-4">
              <summary className="cursor-pointer text-white font-medium">Can I edit or delete my trips?</summary>
              <p className="mt-2 text-slate-300 text-sm">Yes. On My Trips, use the Edit button to update or Delete to remove a trip.</p>
            </details>
            <details className="group bg-slate-700/50 rounded-lg p-4">
              <summary className="cursor-pointer text-white font-medium">Is my data secure?</summary>
              <p className="mt-2 text-slate-300 text-sm">We use industry-standard security and never share your personal data with third parties.</p>
            </details>
          </div>
        </div>
      </div>
    </div>
  );
}


