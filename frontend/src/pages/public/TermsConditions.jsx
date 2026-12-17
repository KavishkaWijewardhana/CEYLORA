export default function TermsConditions() {
  return (
    <div className="py-12">
      <div className="container-page max-w-3xl">
        <div className="rounded-3xl border border-sand-200 bg-white p-8 shadow-card sm:p-10">
          <p className="text-xs font-bold uppercase tracking-widest text-teal-700">Legal</p>
          <h1 className="mt-2 text-3xl font-extrabold text-forest-800">Terms & Conditions</h1>
          <p className="mt-2 text-xs text-forest-500">Last updated: December 2026</p>

          <div className="mt-6 space-y-5 text-sm leading-relaxed text-forest-700">
            <section>
              <h2 className="text-base font-bold text-forest-800">1. Platform Role & Approvals</h2>
              <p className="mt-1">
                Ceylon Escape connects tourists with verified Sri Lankan accommodations and
                licensed tour guides. Partners become visible only after administrator review and
                approval.
              </p>
            </section>
            <section>
              <h2 className="text-base font-bold text-forest-800">2. Booking & Payment Status</h2>
              <p className="mt-1">
                Reservation confirmations depend on real-time room inventory or guide
                availability. Bookings are never marked as paid without verified payment gateway
                confirmation.
              </p>
            </section>
            <section>
              <h2 className="text-base font-bold text-forest-800">3. Reviews & Conduct</h2>
              <p className="mt-1">
                Only authenticated travelers with eligible stays may publish hotel reviews.
                Administrators reserve the right to moderate inappropriate or fraudulent content.
              </p>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
