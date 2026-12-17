import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Compass, Mail, MapPin, Phone, Send } from 'lucide-react';
import toast from 'react-hot-toast';
import { publicService } from '../../services/publicService';

export default function Footer() {
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubscribe = async (e) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubmitting(true);
    try {
      const res = await publicService.subscribeNewsletter(email.trim());
      toast.success(res.message || 'Subscribed to Ceylon Escape!');
      setEmail('');
    } catch (err) {
      toast.error(err.friendlyMessage || 'Could not subscribe at the moment');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <footer className="border-t border-forest-800 bg-forest-900 text-ivory-200">
      <div className="container-page py-14">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div>
            <Link to="/" className="flex items-center gap-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-forest-700 text-gold-300">
                <Compass className="h-5 w-5" />
              </div>
              <span className="text-xl font-extrabold tracking-tight text-white">
                Ceylon Escape
              </span>
            </Link>
            <p className="mt-4 text-sm leading-relaxed text-sand-300">
              Curated Sri Lankan travel discovery, verified boutique hotel stays, and licensed
              local tour guides across all nine provinces of the island.
            </p>
            <div className="mt-5 space-y-2 text-xs text-sand-300">
              <p className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-gold-400" />
                42 Galle Face Terrace, Colombo 03, Sri Lanka
              </p>
              <p className="flex items-center gap-2">
                <Phone className="h-4 w-4 text-gold-400" />
                +94 11 245 8900
              </p>
              <p className="flex items-center gap-2">
                <Mail className="h-4 w-4 text-gold-400" />
                concierge@ceylonescape.lk
              </p>
            </div>
          </div>

          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-gold-300">
              Discover
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-sand-200">
              <li>
                <Link to="/explore" className="hover:text-white transition">
                  Explore by Province
                </Link>
              </li>
              <li>
                <Link to="/destinations" className="hover:text-white transition">
                  All Destinations
                </Link>
              </li>
              <li>
                <Link to="/hotels" className="hover:text-white transition">
                  Verified Hotels & Stays
                </Link>
              </li>
              <li>
                <Link to="/guides" className="hover:text-white transition">
                  Licensed Tour Guides
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-gold-300">
              Platform & Legal
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-sand-200">
              <li>
                <Link to="/about" className="hover:text-white transition">
                  About Ceylon Escape
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-white transition">
                  Contact Travel Desk
                </Link>
              </li>
              <li>
                <Link to="/privacy-policy" className="hover:text-white transition">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link to="/terms-and-conditions" className="hover:text-white transition">
                  Terms & Conditions
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-gold-300">
              Travel Inspiration
            </h3>
            <p className="mt-4 text-sm text-sand-300">
              Receive seasonal Sri Lankan itineraries, monsoon coast guides, and boutique stay picks.
            </p>
            <form onSubmit={handleSubscribe} className="mt-4 flex gap-2">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                aria-label="Email for newsletter"
                className="w-full rounded-xl border border-forest-600 bg-forest-800 px-3.5 py-2.5 text-sm text-white placeholder:text-sand-400 focus:border-gold-400 focus:outline-none"
              />
              <button
                type="submit"
                disabled={submitting}
                aria-label="Subscribe to newsletter"
                className="inline-flex shrink-0 items-center justify-center rounded-xl bg-gold-500 px-3.5 py-2.5 text-forest-900 transition hover:bg-gold-400 disabled:opacity-60"
              >
                <Send className="h-4 w-4" />
              </button>
            </form>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-forest-800 pt-6 text-xs text-sand-400 sm:flex-row">
          <p>© {new Date().getFullYear()} Ceylon Escape. Crafted for Sri Lankan Tourism.</p>
          <div className="flex items-center gap-4">
            <Link to="/privacy-policy" className="hover:text-white">
              Privacy
            </Link>
            <Link to="/terms-and-conditions" className="hover:text-white">
              Terms
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
