export default function CountryFlag({ code = 'LK', className = 'h-4 w-6 rounded-[3px] shadow-sm ring-1 ring-black/10 shrink-0' }) {
  const c = String(code).toUpperCase();

  switch (c) {
    case 'LK': // Sri Lanka
      return (
        <svg viewBox="0 0 24 16" className={className} aria-hidden="true">
          <rect width="24" height="16" fill="#FFBE29" />
          <rect x="1" y="1.5" width="3" height="13" fill="#00534E" />
          <rect x="4" y="1.5" width="3" height="13" fill="#EB7400" />
          <rect x="8.5" y="1.5" width="14" height="13" fill="#8D153A" />
          <circle cx="15.5" cy="8" r="3" fill="#FFBE29" />
        </svg>
      );
    case 'GB': // United Kingdom
      return (
        <svg viewBox="0 0 24 16" className={className} aria-hidden="true">
          <rect width="24" height="16" fill="#012169" />
          <path d="M0 0L24 16M24 0L0 16" stroke="#FFFFFF" strokeWidth="3" />
          <path d="M0 0L24 16M24 0L0 16" stroke="#C8102E" strokeWidth="1.4" />
          <path d="M12 0V16M0 8H24" stroke="#FFFFFF" strokeWidth="4.5" />
          <path d="M12 0V16M0 8H24" stroke="#C8102E" strokeWidth="2.5" />
        </svg>
      );
    case 'US': // United States
      return (
        <svg viewBox="0 0 24 16" className={className} aria-hidden="true">
          <rect width="24" height="16" fill="#FFFFFF" />
          <path d="M0 1H24M0 3.5H24M0 6H24M0 8.5H24M0 11H24M0 13.5H24M0 15.5H24" stroke="#B22234" strokeWidth="1.2" />
          <rect width="11" height="8.5" fill="#3C3B6E" />
          <circle cx="3" cy="2.5" r="0.6" fill="#FFF" />
          <circle cx="6" cy="2.5" r="0.6" fill="#FFF" />
          <circle cx="9" cy="2.5" r="0.6" fill="#FFF" />
          <circle cx="4.5" cy="4.5" r="0.6" fill="#FFF" />
          <circle cx="7.5" cy="4.5" r="0.6" fill="#FFF" />
          <circle cx="3" cy="6.5" r="0.6" fill="#FFF" />
          <circle cx="6" cy="6.5" r="0.6" fill="#FFF" />
          <circle cx="9" cy="6.5" r="0.6" fill="#FFF" />
        </svg>
      );
    case 'IN': // India
      return (
        <svg viewBox="0 0 24 16" className={className} aria-hidden="true">
          <rect width="24" height="5.33" fill="#FF9933" />
          <rect y="5.33" width="24" height="5.34" fill="#FFFFFF" />
          <rect y="10.67" width="24" height="5.33" fill="#138808" />
          <circle cx="12" cy="8" r="1.8" fill="none" stroke="#000080" strokeWidth="0.7" />
        </svg>
      );
    case 'AU': // Australia
      return (
        <svg viewBox="0 0 24 16" className={className} aria-hidden="true">
          <rect width="24" height="16" fill="#00008B" />
          <rect width="10" height="7" fill="#012169" />
          <path d="M0 0L10 7M10 0L0 7" stroke="#FFF" strokeWidth="1.4" />
          <path d="M5 0V7M0 3.5H10" stroke="#FFF" strokeWidth="2.2" />
          <path d="M5 0V7M0 3.5H10" stroke="#C8102E" strokeWidth="1.2" />
          <circle cx="5" cy="11.5" r="1.3" fill="#FFF" />
          <circle cx="18" cy="4.5" r="0.9" fill="#FFF" />
          <circle cx="20" cy="8" r="0.9" fill="#FFF" />
          <circle cx="17" cy="11" r="0.9" fill="#FFF" />
        </svg>
      );
    case 'CA': // Canada
      return (
        <svg viewBox="0 0 24 16" className={className} aria-hidden="true">
          <rect width="24" height="16" fill="#FFFFFF" />
          <rect width="6" height="16" fill="#FF0000" />
          <rect x="18" width="6" height="16" fill="#FF0000" />
          <path d="M12 3.5L13.2 6.5L15.5 6L14 8.5L15 9.5L12.5 9.8V12.5H11.5V9.8L9 9.5L10 8.5L8.5 6L10.8 6.5Z" fill="#FF0000" />
        </svg>
      );
    case 'DE': // Germany
      return (
        <svg viewBox="0 0 24 16" className={className} aria-hidden="true">
          <rect width="24" height="5.33" fill="#000000" />
          <rect y="5.33" width="24" height="5.34" fill="#DD0000" />
          <rect y="10.67" width="24" height="5.33" fill="#FFCE00" />
        </svg>
      );
    case 'FR': // France
      return (
        <svg viewBox="0 0 24 16" className={className} aria-hidden="true">
          <rect width="8" height="16" fill="#0055A4" />
          <rect x="8" width="8" height="16" fill="#FFFFFF" />
          <rect x="16" width="8" height="16" fill="#EF4135" />
        </svg>
      );
    case 'AE': // UAE
      return (
        <svg viewBox="0 0 24 16" className={className} aria-hidden="true">
          <rect x="6" width="18" height="5.33" fill="#00732F" />
          <rect x="6" y="5.33" width="18" height="5.34" fill="#FFFFFF" />
          <rect x="6" y="10.67" width="18" height="5.33" fill="#000000" />
          <rect width="6" height="16" fill="#FF0000" />
        </svg>
      );
    case 'SG': // Singapore
      return (
        <svg viewBox="0 0 24 16" className={className} aria-hidden="true">
          <rect width="24" height="8" fill="#EF3340" />
          <rect y="8" width="24" height="8" fill="#FFFFFF" />
          <circle cx="5.5" cy="4" r="2.2" fill="#FFFFFF" />
          <circle cx="6.4" cy="4" r="1.9" fill="#EF3340" />
        </svg>
      );
    case 'MY': // Malaysia
      return (
        <svg viewBox="0 0 24 16" className={className} aria-hidden="true">
          <rect width="24" height="16" fill="#FFFFFF" />
          <path d="M0 1H24M0 3.5H24M0 6H24M0 8.5H24M0 11H24M0 13.5H24" stroke="#CC0001" strokeWidth="1.2" />
          <rect width="12" height="8.5" fill="#010066" />
          <circle cx="5" cy="4.2" r="2" fill="#FFCC00" />
          <circle cx="5.7" cy="4.2" r="1.6" fill="#010066" />
          <circle cx="7.8" cy="4.2" r="1" fill="#FFCC00" />
        </svg>
      );
    case 'JP': // Japan
      return (
        <svg viewBox="0 0 24 16" className={className} aria-hidden="true">
          <rect width="24" height="16" fill="#FFFFFF" />
          <circle cx="12" cy="8" r="4.2" fill="#BC002D" />
        </svg>
      );
    case 'CN': // China
      return (
        <svg viewBox="0 0 24 16" className={className} aria-hidden="true">
          <rect width="24" height="16" fill="#DE2910" />
          <circle cx="5" cy="4.5" r="1.7" fill="#FFDE00" />
          <circle cx="8.5" cy="2.5" r="0.6" fill="#FFDE00" />
          <circle cx="9.5" cy="4.3" r="0.6" fill="#FFDE00" />
          <circle cx="8.5" cy="6.2" r="0.6" fill="#FFDE00" />
        </svg>
      );
    case 'NL': // Netherlands
      return (
        <svg viewBox="0 0 24 16" className={className} aria-hidden="true">
          <rect width="24" height="5.33" fill="#AE1C28" />
          <rect y="5.33" width="24" height="5.34" fill="#FFFFFF" />
          <rect y="10.67" width="24" height="5.33" fill="#21468B" />
        </svg>
      );
    case 'CH': // Switzerland
      return (
        <svg viewBox="0 0 24 16" className={className} aria-hidden="true">
          <rect width="24" height="16" fill="#D52B1E" />
          <rect x="10.2" y="3.5" width="3.6" height="9" fill="#FFFFFF" />
          <rect x="7.5" y="6.2" width="9" height="3.6" fill="#FFFFFF" />
        </svg>
      );
    case 'MV': // Maldives
      return (
        <svg viewBox="0 0 24 16" className={className} aria-hidden="true">
          <rect width="24" height="16" fill="#D21034" />
          <rect x="4" y="3" width="16" height="10" fill="#007E3A" />
          <circle cx="12.5" cy="8" r="2.6" fill="#FFFFFF" />
          <circle cx="13.5" cy="8" r="2.3" fill="#007E3A" />
        </svg>
      );
    default:
      return (
        <span className="inline-flex h-4 w-6 items-center justify-center rounded-[3px] bg-forest-100 text-[10px] font-bold text-forest-800">
          {c}
        </span>
      );
  }
}
