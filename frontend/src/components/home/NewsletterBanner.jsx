import { useState } from 'react';
import { MailCheck } from 'lucide-react';
import toast from 'react-hot-toast';
import { publicService } from '../../services/publicService';

export default function NewsletterBanner() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email.trim()) return;
    setLoading(true);
    try {
      const res = await publicService.subscribeNewsletter(email.trim());
      toast.success(res.message || 'Subscribed successfully!');
      setEmail('');
    } catch (err) {
      toast.error(err.friendlyMessage || 'Subscription failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="py-16">
      <div className="container-page">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#151F19] via-[#20392C] to-[#2c4f3d] px-6 py-12 text-[#F7F4EB] shadow-soft sm:px-12">
          <div className="mx-auto max-w-2xl text-center">
            <MailCheck className="mx-auto h-9 w-9 text-[#C9B580]" />
            <h2 className="mt-3 font-serif text-2xl font-medium sm:text-4xl">
              Get Curated Sri Lankan Travel Routes
            </h2>
            <p className="mt-2 text-sm text-[#D9D3C4]">
              Subscribe for seasonal destination guides, boutique hotel openings, and local tips.
            </p>
            <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-3 sm:flex-row">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email address"
                className="flex-1 rounded-xl border border-[#D9D3C4]/35 bg-[#F7F4EB]/95 px-4 py-3 text-sm text-[#151F19] placeholder:text-[#20392C]/60 focus:outline-none focus:ring-2 focus:ring-[#C9B580]"
              />
              <button
                type="submit"
                disabled={loading}
                className="rounded-xl bg-[#C9B580] px-6 py-3 text-sm font-bold text-[#151F19] transition hover:bg-[#d6c595] disabled:opacity-60"
              >
                {loading ? 'Subscribing...' : 'Subscribe Now'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
