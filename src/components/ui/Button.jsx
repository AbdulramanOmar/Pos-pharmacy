export default function Button({
  children,
  variant = "primary",
  size = "md",
  className = "",
  disabled = false,
  loading = false,
  type = "button",
  onClick,
  ...props
}) {
  const baseClasses =
    "inline-flex items-center justify-center gap-2 font-semibold rounded-xl transition-all duration-200 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-offset-2 active:scale-[0.98]";

  const variants = {
    primary:
      "bg-[#0B2B26] text-white hover:bg-[#113D36] focus:ring-[#0F3D34] shadow-sm hover:shadow-md",
    lime:
      "bg-[#D6F865] text-[#0B2B26] hover:bg-[#c7ee48] focus:ring-[#D6F865] shadow-sm font-bold",
    secondary:
      "bg-[#EEF2F0] text-[#0B2B26] hover:bg-[#E2E8E5] focus:ring-[#98A8A3]",
    danger:
      "bg-red-600 text-white hover:bg-red-700 focus:ring-red-500 shadow-sm",
    ghost:
      "bg-transparent text-[#4F635E] hover:bg-[#EEF2F0] hover:text-[#0B2B26] focus:ring-[#98A8A3]",
    outline:
      "border border-[#D5DFDC] bg-white text-[#0B2B26] hover:bg-[#F6F8F7] hover:border-[#0B2B26]/30 focus:ring-[#0F3D34]",
  };

  const sizes = {
    sm: "px-3 py-1.5 text-xs rounded-lg",
    md: "px-4 py-2.5 text-sm",
    lg: "px-6 py-3 text-base",
    xl: "px-8 py-4 text-lg",
    icon: "p-2",
  };

  return (
    <button
      type={type}
      className={`${baseClasses} ${variants[variant] || variants.primary} ${sizes[size]} ${className}`}
      disabled={disabled || loading}
      onClick={onClick}
      {...props}
    >
      {loading && (
        <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
          <circle
            className="opacity-25"
            cx="12"
            cy="12"
            r="10"
            stroke="currentColor"
            strokeWidth="4"
          />
          <path
            className="opacity-75"
            fill="currentColor"
            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
          />
        </svg>
      )}
      {children}
    </button>
  );
}
