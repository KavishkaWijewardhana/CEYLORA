export default function PrivacyPolicy() {
  return (
    <div className="py-12">
      <div className="container-page max-w-3xl">
        <div className="rounded-3xl border border-sand-200 bg-white p-8 shadow-card sm:p-10">
          <p className="text-xs font-bold uppercase tracking-widest text-teal-700">Legal</p>
          <h1 className="mt-2 text-3xl font-extrabold text-forest-800">Privacy Policy</h1>
          <p className="mt-2 text-xs text-forest-500">Last updated: December 2026</p>

          <div className="mt-6 space-y-5 text-sm leading-relaxed text-forest-700">
            <section>
              <h2 className="text-base font-bold text-forest-800">1. Information We Collect</h2>
              <p className="mt-1">
                Ceylon Escape collects account registration details, booking requests, reviews, and
                contact inquiries strictly to deliver Sri Lankan destination discovery, hotel
                reservations, and tour guide coordination.
              </p>
            </section>
            <section>
              <h2 className="text-base font-bold text-forest-800">2. Partner Verification Data</h2>
              <p className="mt-1">
                Hotel owners and tour guides submit business profiles, images, and certifications
                for administrative verification prior to public listing.
              </p>
            </section>
            <section>
              <h2 className="text-base font-bold text-forest-800">3. Security & Cookies</h2>
              <p className="mt-1">
                Passwords are salted and hashed with bcrypt, and authentication sessions rely on
                signed JSON Web Tokens with secure HTTP-only cookies where enabled.
              </p>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
