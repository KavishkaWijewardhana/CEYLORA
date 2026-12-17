export const COUNTRIES = [
  { name: 'Sri Lanka', code: 'LK', flag: '🇱🇰', dialCode: '+94', minDigits: 9, maxDigits: 9, example: '771234567' },
  { name: 'United Kingdom', code: 'GB', flag: '🇬🇧', dialCode: '+44', minDigits: 10, maxDigits: 10, example: '7700900123' },
  { name: 'United States', code: 'US', flag: '🇺🇸', dialCode: '+1', minDigits: 10, maxDigits: 10, example: '4155550132' },
  { name: 'India', code: 'IN', flag: '🇮🇳', dialCode: '+91', minDigits: 10, maxDigits: 10, example: '9876543210' },
  { name: 'Australia', code: 'AU', flag: '🇦🇺', dialCode: '+61', minDigits: 9, maxDigits: 9, example: '412345678' },
  { name: 'Canada', code: 'CA', flag: '🇨🇦', dialCode: '+1', minDigits: 10, maxDigits: 10, example: '4165550198' },
  { name: 'Germany', code: 'DE', flag: '🇩🇪', dialCode: '+49', minDigits: 10, maxDigits: 11, example: '15123456789' },
  { name: 'France', code: 'FR', flag: '🇫🇷', dialCode: '+33', minDigits: 9, maxDigits: 9, example: '612345678' },
  { name: 'United Arab Emirates', code: 'AE', flag: '🇦🇪', dialCode: '+971', minDigits: 9, maxDigits: 9, example: '501234567' },
  { name: 'Singapore', code: 'SG', flag: '🇸🇬', dialCode: '+65', minDigits: 8, maxDigits: 8, example: '91234567' },
  { name: 'Malaysia', code: 'MY', flag: '🇲🇾', dialCode: '+60', minDigits: 9, maxDigits: 10, example: '123456789' },
  { name: 'Japan', code: 'JP', flag: '🇯🇵', dialCode: '+81', minDigits: 10, maxDigits: 10, example: '9012345678' },
  { name: 'China', code: 'CN', flag: '🇨🇳', dialCode: '+86', minDigits: 11, maxDigits: 11, example: '13800138000' },
  { name: 'Netherlands', code: 'NL', flag: '🇳🇱', dialCode: '+31', minDigits: 9, maxDigits: 9, example: '612345678' },
  { name: 'Switzerland', code: 'CH', flag: '🇨🇭', dialCode: '+41', minDigits: 9, maxDigits: 9, example: '791234567' },
  { name: 'Maldives', code: 'MV', flag: '🇲🇻', dialCode: '+960', minDigits: 7, maxDigits: 7, example: '7771234' },
];

export const getCountryByName = (countryName) =>
  COUNTRIES.find((c) => c.name.toLowerCase() === String(countryName || '').trim().toLowerCase()) ||
  COUNTRIES[0];

/**
 * Splits a stored E.164 phone (e.g. "+94771234567") into { countryName, localDigits }.
 */
export const parseStoredPhone = (storedPhone, fallbackCountry = 'Sri Lanka') => {
  const country = getCountryByName(fallbackCountry);
  if (!storedPhone) return { countryName: country.name, localDigits: '' };
  const cleaned = String(storedPhone).trim();
  if (cleaned.startsWith(country.dialCode)) {
    return {
      countryName: country.name,
      localDigits: cleaned.slice(country.dialCode.length).replace(/\D/g, ''),
    };
  }
  const matched = [...COUNTRIES]
    .sort((a, b) => b.dialCode.length - a.dialCode.length)
    .find((c) => cleaned.startsWith(c.dialCode));
  if (matched) {
    return {
      countryName: matched.name,
      localDigits: cleaned.slice(matched.dialCode.length).replace(/\D/g, ''),
    };
  }
  return { countryName: country.name, localDigits: cleaned.replace(/\D/g, '') };
};
