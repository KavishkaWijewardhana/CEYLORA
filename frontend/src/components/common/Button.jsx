export default function Button({
  children,
  variant = 'primary',
  size = 'md',
  className = '',
  type = 'button',
  ...props
}) {
  const base =
    'inline-flex items-center justify-center gap-2 rounded-xl font-semibold transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60';

  const variants = {
    primary: 'bg-forest-700 text-ivory-50 hover:bg-forest-600 focus:ring-teal-600',
    secondary: 'border border-sand-300 bg-white text-forest-700 hover:bg-sand-100 focus:ring-forest-400',
    accent: 'bg-gold-500 text-forest-900 hover:bg-gold-400 focus:ring-gold-400',
    teal: 'bg-teal-700 text-white hover:bg-teal-600 focus:ring-teal-500',
    ghost: 'bg-transparent text-forest-700 hover:bg-sand-100 focus:ring-forest-400',
  };

  const sizes = {
    sm: 'px-3.5 py-2 text-xs',
    md: 'px-5 py-2.5 text-sm',
    lg: 'px-6 py-3 text-base',
  };

  return (
    <button
      type={type}
      className={`${base} ${variants[variant] || variants.primary} ${sizes[size] || sizes.md} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
