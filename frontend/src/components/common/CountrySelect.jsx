import { useEffect, useRef, useState } from 'react';
import { ChevronDown, Search, Check } from 'lucide-react';
import { COUNTRIES, getCountryByName } from '../../utils/countries';
import CountryFlag from './CountryFlag';

export default function CountrySelect({ value, onChange, disabled = false }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const containerRef = useRef(null);

  const selected = getCountryByName(value);

  useEffect(() => {
    const handleOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    const handleEsc = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, []);

  const filtered = COUNTRIES.filter((c) => {
    if (!query.trim()) return true;
    const q = query.toLowerCase();
    return (
      c.name.toLowerCase().includes(q) ||
      c.dialCode.includes(q) ||
      c.code.toLowerCase().includes(q)
    );
  });

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        disabled={disabled}
        onClick={() => setOpen((prev) => !prev)}
        aria-haspopup="listbox"
        aria-expanded={open}
        className="mt-1.5 flex w-full items-center justify-between gap-2 rounded-xl border border-sand-300 bg-ivory-100 px-3.5 py-2.5 text-left text-sm text-forest-800 transition hover:bg-white focus:border-teal-600 focus:bg-white focus:outline-none disabled:opacity-60"
      >
        <span className="flex min-w-0 items-center gap-2.5">
          <CountryFlag code={selected.code} />
          <span className="truncate font-medium">
            {selected.name} ({selected.dialCode})
          </span>
        </span>
        <ChevronDown
          className={`h-4 w-4 shrink-0 text-forest-500 transition-transform ${
            open ? 'rotate-180' : ''
          }`}
        />
      </button>

      {open && (
        <div className="absolute left-0 right-0 z-50 mt-1.5 overflow-hidden rounded-2xl border border-sand-200 bg-white shadow-soft">
          <div className="border-b border-sand-100 p-2">
            <div className="relative">
              <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-forest-400" />
              <input
                type="text"
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search country or +code..."
                className="w-full rounded-lg border border-sand-200 bg-ivory-100 py-1.5 pl-8 pr-2.5 text-xs text-forest-800 focus:border-teal-600 focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <ul role="listbox" className="max-h-60 overflow-y-auto py-1">
            {filtered.length ? (
              filtered.map((c) => {
                const isSelected = c.name === selected.name;
                return (
                  <li key={c.code}>
                    <button
                      type="button"
                      role="option"
                      aria-selected={isSelected}
                      onClick={() => {
                        onChange(c.name);
                        setOpen(false);
                        setQuery('');
                      }}
                      className={`flex w-full items-center justify-between gap-2 px-3.5 py-2 text-left text-sm transition ${
                        isSelected
                          ? 'bg-forest-50 font-bold text-forest-800'
                          : 'text-forest-700 hover:bg-ivory-100'
                      }`}
                    >
                      <span className="flex items-center gap-2.5">
                        <CountryFlag code={c.code} />
                        <span>{c.name}</span>
                        <span className="text-xs font-semibold text-teal-700">
                          ({c.dialCode})
                        </span>
                      </span>
                      {isSelected && <Check className="h-4 w-4 text-teal-700" />}
                    </button>
                  </li>
                );
              })
            ) : (
              <li className="px-3.5 py-4 text-center text-xs text-forest-500">
                No matching countries
              </li>
            )}
          </ul>
        </div>
      )}
    </div>
  );
}
