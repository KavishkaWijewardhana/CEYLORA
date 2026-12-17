import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { Search, Compass, ChevronDown } from 'lucide-react';
import { DESTINATION_CATEGORIES } from '../../utils/constants';
import sigiriyaHeroImg from '../../assets/images/sigiriya-hero.jpg';

export default function HeroSection({ stats, videoSrc = null }) {
  const navigate = useNavigate();
  const shouldReduceMotion = useReducedMotion();
  const [searchTerm, setSearchTerm] = useState('');
  const [category, setCategory] = useState('All');

  const handleSearch = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (searchTerm.trim()) params.set('search', searchTerm.trim());
    if (category && category !== 'All') params.set('category', category);
    navigate(`/destinations?${params.toString()}`);
  };

  const scrollToContent = () => {
    const target = document.getElementById('featured-destinations');
    if (target) {
      target.scrollIntoView({ behavior: shouldReduceMotion ? 'auto' : 'smooth' });
    }
  };

  return (
    <section className="relative flex min-h-screen w-full flex-col justify-between overflow-hidden bg-[#151F19] text-[#F7F4EB]">
      {/* Edge-to-edge Sri Lankan Sigiriya landscape media layer */}
      <motion.div
        initial={shouldReduceMotion ? false : { opacity: 0.85, scale: 1.03 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={shouldReduceMotion ? { duration: 0 } : { duration: 22, ease: 'easeOut' }}
        className="pointer-events-none absolute inset-0"
      >
        {videoSrc ? (
          <video
            autoPlay
            muted
            loop
            playsInline
            poster={sigiriyaHeroImg}
            className="h-full w-full object-cover object-center"
          >
            <source src={videoSrc} type="video/mp4" />
          </video>
        ) : (
          <div
            role="img"
            aria-label="Aerial view of Sigiriya Rock Fortress surrounded by lush emerald Sri Lankan forest at golden sunlight"
            className="h-full w-full bg-center"
            style={{
              backgroundImage: `url(${sigiriyaHeroImg})`,
              backgroundSize: 'cover',
              backgroundPosition: 'center',
              backgroundRepeat: 'no-repeat',
              imageRendering: 'auto',
            }}
          />
        )}

        {/* Subtle gradient overlay preserving rich forest greens and soft golden sunlight */}
        <div
          aria-hidden="true"
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(21, 31, 25, 0.52) 0%, rgba(32, 57, 44, 0.18) 38%, rgba(21, 31, 25, 0.34) 72%, rgba(21, 31, 25, 0.72) 100%)',
          }}
        />
        <div
          aria-hidden="true"
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse at center, rgba(21, 31, 25, 0.38) 0%, rgba(21, 31, 25, 0.08) 65%, rgba(21, 31, 25, 0) 85%)',
          }}
        />
      </motion.div>

      {/* Main Centered Luxury Editorial Content */}
      <div className="container-page relative z-10 flex flex-1 flex-col items-center justify-center pt-28 pb-10 text-center sm:pt-32">
        <motion.div
          initial={shouldReduceMotion ? false : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.85, ease: 'easeOut' }}
          className="mx-auto max-w-4xl"
        >
          <span className="inline-block font-nav text-[11px] font-medium uppercase tracking-[0.3em] text-[#C9B580] drop-shadow-sm sm:text-xs">
            Pearl of the Indian Ocean
          </span>

          <h1 className="mt-5 font-serif text-4xl font-normal leading-[1.08] tracking-[-0.01em] text-[#F7F4EB] drop-shadow-[0_2px_18px_rgba(21,31,25,0.48)] sm:text-6xl lg:text-[4.75rem]">
            Discover the Wonder of{' '}
            <span className="block sm:inline">
              <em className="italic font-normal text-[#F7F4EB]">Sri Lanka</em>
            </span>
          </h1>

          <p className="mx-auto mt-6 max-w-2xl text-sm font-light leading-relaxed text-[#F7F4EB]/92 drop-shadow-[0_1px_10px_rgba(21,31,25,0.5)] sm:text-base sm:leading-relaxed">
            From misty tea highlands in Ella and ancient citadels in Sigiriya to golden southern
            surf coves and verified boutique stays—plan your authentic island escape with licensed
            local guides.
          </p>
        </motion.div>

        {/* Frosted-Glass Warm Ivory Search Bar */}
        <motion.form
          onSubmit={handleSearch}
          initial={shouldReduceMotion ? false : { opacity: 0, y: 22 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.85, delay: 0.18, ease: 'easeOut' }}
          className="mt-9 grid w-full max-w-4xl gap-2.5 rounded-2xl border border-[#D9D3C4]/60 bg-[#F7F4EB]/90 p-2.5 shadow-[0_20px_50px_rgba(21,31,25,0.28)] backdrop-blur-xl sm:grid-cols-12"
        >
          <div className="relative sm:col-span-5">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#20392C]/65" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search Kandy, Ella, Sigiriya, beaches..."
              className="w-full rounded-xl border border-[#D9D3C4]/70 bg-[#FFFFFF]/75 py-3 pl-10 pr-4 text-sm font-medium text-[#151F19] placeholder:text-[#20392C]/55 transition focus:border-[#20392C]/50 focus:bg-[#FFFFFF] focus:outline-none"
            />
          </div>

          <div className="relative sm:col-span-4">
            <Compass className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#20392C]/65" />
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              aria-label="Travel category"
              className="w-full appearance-none rounded-xl border border-[#D9D3C4]/70 bg-[#FFFFFF]/75 py-3 pl-10 pr-8 text-sm font-medium text-[#151F19] transition focus:border-[#20392C]/50 focus:bg-[#FFFFFF] focus:outline-none"
            >
              {DESTINATION_CATEGORIES.map((cat) => (
                <option key={cat} value={cat} className="bg-[#F7F4EB] text-[#151F19]">
                  {cat === 'All' ? 'All Travel Categories' : cat}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#20392C]/65" />
          </div>

          <div className="sm:col-span-3">
            <button
              type="submit"
              className="flex h-full w-full items-center justify-center gap-2 rounded-xl bg-[#20392C] px-5 py-3 text-sm font-semibold tracking-wide text-[#F7F4EB] transition duration-300 hover:bg-[#151F19] focus:outline-none focus:ring-2 focus:ring-[#C9B580]"
            >
              Explore Destinations
            </button>
          </div>
        </motion.form>

        {/* Homepage Statistics in Warm Ivory & Champagne Accents */}
        <motion.div
          initial={shouldReduceMotion ? false : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.85, delay: 0.32, ease: 'easeOut' }}
          className="mt-10 flex flex-wrap items-center justify-center gap-6 text-center sm:gap-10"
        >
          <div>
            <span className="block font-serif text-3xl font-normal tracking-tight text-[#F7F4EB] drop-shadow-sm sm:text-4xl">
              {stats?.destinations || 33}+
            </span>
            <span className="mt-1 block font-nav text-[11px] font-medium uppercase tracking-[0.16em] text-[#D9D3C4]">
              Curated Destinations
            </span>
          </div>

          <div className="hidden h-9 w-px bg-[#D9D3C4]/35 sm:block" />

          <div>
            <span className="block font-serif text-3xl font-normal tracking-tight text-[#F7F4EB] drop-shadow-sm sm:text-4xl">
              {stats?.hotels || 0}
            </span>
            <span className="mt-1 block font-nav text-[11px] font-medium uppercase tracking-[0.16em] text-[#D9D3C4]">
              Verified Hotels
            </span>
          </div>

          <div className="hidden h-9 w-px bg-[#D9D3C4]/35 sm:block" />

          <div>
            <span className="block font-serif text-3xl font-normal tracking-tight text-[#F7F4EB] drop-shadow-sm sm:text-4xl">
              {stats?.guides || 0}
            </span>
            <span className="mt-1 block font-nav text-[11px] font-medium uppercase tracking-[0.16em] text-[#D9D3C4]">
              Approved Local Guides
            </span>
          </div>
        </motion.div>
      </div>

      {/* Subtle Floating Scroll-Down Indicator */}
      <div className="relative z-10 flex justify-center pb-7">
        <button
          type="button"
          onClick={scrollToContent}
          aria-label="Scroll down to featured destinations"
          className="group relative flex h-20 w-20 items-center justify-center focus:outline-none"
        >
          <span className="absolute inset-0 rounded-full border border-dashed border-[#D9D3C4]/45 transition duration-500 group-hover:scale-105 group-hover:border-[#C9B580]" />
          <span className="absolute inset-2.5 rounded-full border border-dashed border-[#D9D3C4]/25" />
          <motion.span
            animate={shouldReduceMotion ? undefined : { y: [0, 3, 0], opacity: [0.85, 1, 0.85] }}
            transition={
              shouldReduceMotion
                ? undefined
                : { duration: 2.8, repeat: Infinity, ease: 'easeInOut' }
            }
            className="flex flex-col items-center font-nav text-[9px] font-semibold uppercase tracking-[0.22em] text-[#F7F4EB] group-hover:text-[#C9B580]"
          >
            <span>Scroll</span>
            <span>Down</span>
          </motion.span>
        </button>
      </div>
    </section>
  );
}
