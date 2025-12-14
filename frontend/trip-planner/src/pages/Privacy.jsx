export default function Privacy() {
  return (
    <div className="min-h-screen bg-slate-900">
      <div className="max-w-4xl mx-auto px-6 py-16">
        <h1 className="text-4xl md:text-5xl font-bold text-white mb-6">Privacy Policy</h1>
        <p className="text-slate-300 mb-8">Effective date: January 1, 2025</p>

        <div className="space-y-8 text-slate-300">
          <section>
            <h2 className="text-xl text-white font-semibold mb-2">1. Information We Collect</h2>
            <p>We collect account details (name, email), trip information (destinations, dates, budgets), and minimal technical data (device, browser) to provide our service.</p>
          </section>
          <section>
            <h2 className="text-xl text-white font-semibold mb-2">2. How We Use Your Data</h2>
            <p>We use your data to plan trips, sync across devices, improve features, and ensure account security. We do not sell your data.</p>
          </section>
          <section>
            <h2 className="text-xl text-white font-semibold mb-2">3. Data Sharing</h2>
            <p>We only share data with essential service providers (e.g., hosting) under strict contracts. We do not share personal data with advertisers.</p>
          </section>
          <section>
            <h2 className="text-xl text-white font-semibold mb-2">4. Your Rights</h2>
            <p>You can access, update, export, or delete your data at any time from your account or by contacting support.</p>
          </section>
          <section>
            <h2 className="text-xl text-white font-semibold mb-2">5. Security</h2>
            <p>We use encryption in transit and at rest, with role-based access and regular audits to keep your data safe.</p>
          </section>
          <section>
            <h2 className="text-xl text-white font-semibold mb-2">6. Contact</h2>
            <p>For privacy questions, contact us at privacy@tripplanner.app.</p>
          </section>
        </div>
      </div>
    </div>
  );
}


