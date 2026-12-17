export const COUNTRIES = [
  { name: 'Sri Lanka', code: 'LK', dialCode: '+94', minDigits: 9, maxDigits: 9, example: '771234567' },
  { name: 'United Kingdom', code: 'GB', dialCode: '+44', minDigits: 10, maxDigits: 10, example: '7700900123' },
  { name: 'United States', code: 'US', dialCode: '+1', minDigits: 10, maxDigits: 10, example: '4155550132' },
  { name: 'India', code: 'IN', dialCode: '+91', minDigits: 10, maxDigits: 10, example: '9876543210' },
  { name: 'Australia', code: 'AU', dialCode: '+61', minDigits: 9, maxDigits: 9, example: '412345678' },
  { name: 'Canada', code: 'CA', dialCode: '+1', minDigits: 10, maxDigits: 10, example: '4165550198' },
  { name: 'Germany', code: 'DE', dialCode: '+49', minDigits: 10, maxDigits: 11, example: '15123456789' },
  { name: 'France', code: 'FR', dialCode: '+33', minDigits: 9, maxDigits: 9, example: '612345678' },
  { name: 'United Arab Emirates', code: 'AE', dialCode: '+971', minDigits: 9, maxDigits: 9, example: '501234567' },
  { name: 'Singapore', code: 'SG', dialCode: '+65', minDigits: 8, maxDigits: 8, example: '91234567' },
  { name: 'Malaysia', code: 'MY', dialCode: '+60', minDigits: 9, maxDigits: 10, example: '123456789' },
  { name: 'Japan', code: 'JP', dialCode: '+81', minDigits: 10, maxDigits: 10, example: '9012345678' },
  { name: 'China', code: 'CN', dialCode: '+86', minDigits: 11, maxDigits: 11, example: '13800138000' },
  { name: 'Netherlands', code: 'NL', dialCode: '+31', minDigits: 9, maxDigits: 9, example: '612345678' },
  { name: 'Switzerland', code: 'CH', dialCode: '+41', minDigits: 9, maxDigits: 9, example: '791234567' },
  { name: 'Maldives', code: 'MV', dialCode: '+960', minDigits: 7, maxDigits: 7, example: '7771234' },
];

export const getCountryConfig = (countryName) =>
  COUNTRIES.find((c) => c.name.toLowerCase() === String(countryName || '').trim().toLowerCase()) ||
  COUNTRIES[0];

/**
 * Validates a digits-only local phone number against its country rules and returns normalized E.164.
 */
export const validateAndFormatCountryPhone = (countryName, rawLocalDigits) => {
  const country = getCountryConfig(countryName);
  const raw = String(rawLocalDigits || '').trim();

  if (!/^\d+$/.test(raw)) {
    return {
      valid: false,
      message: 'Phone number must contain only digits (0-9).',
    };
  }

  // Strip a leading zero if a user enters local format (e.g. 0771234567 for Sri Lanka -> 771234567)
  const digits =
    country.minDigits === country.maxDigits && raw.length === country.maxDigits + 1 && raw.startsWith('0')
      ? raw.slice(1)
      : raw;

  if (digits.length < country.minDigits || digits.length > country.maxDigits) {
    const expected =
      country.minDigits === country.maxDigits
        ? `${country.minDigits} digits`
        : `${country.minDigits}-${country.maxDigits} digits`;
    return {
      valid: false,
      message: `Phone number for ${country.name} (${country.dialCode}) must be ${expected} (e.g. ${country.example}).`,
    };
  }

  return {
    valid: true,
    country,
    localDigits: digits,
    e164: `${country.dialCode}${digits}`,
  };
};
