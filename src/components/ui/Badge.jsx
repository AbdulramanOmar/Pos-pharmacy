const STATUS_MAP = {
  pending: {
    label: "معلق",
    color: "bg-[#FEF4E4] text-[#B45309]",
    dot: "bg-[#F59E0B]",
  },
  preparing: {
    label: "قيد التجهيز",
    color: "bg-[#EBF3FE] text-[#1D4ED8]",
    dot: "bg-[#3B82F6]",
  },
  ready: {
    label: "جاهز",
    color: "bg-[#F3EEFE] text-[#6D28D9]",
    dot: "bg-[#8B5CF6]",
  },
  completed: {
    label: "مكتمل",
    color: "bg-[#E7F8EE] text-[#15803D]",
    dot: "bg-[#22C55E]",
  },
  cancelled: {
    label: "ملغي",
    color: "bg-[#FEECEE] text-[#B91C1C]",
    dot: "bg-[#EF4444]",
  },
};

const PAYMENT_MAP = {
  cash: { label: "نقداً", color: "bg-[#E7F8EE] text-[#15803D]" },
  bankak: { label: "بنكك", color: "bg-[#EBF3FE] text-[#1D4ED8]" },
};

export default function Badge({ type = "status", value, className = "" }) {
  const map = type === "payment" ? PAYMENT_MAP : STATUS_MAP;
  const config = map[value] || {
    label: value,
    color: "bg-[#EEF2F0] text-[#4F635E]",
    dot: "bg-[#839591]",
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold ${config.color} ${className}`}
    >
      {config.dot && (
        <span className={`w-1.5 h-1.5 rounded-full ${config.dot}`} />
      )}
      {config.label}
    </span>
  );
}

export { STATUS_MAP, PAYMENT_MAP };
