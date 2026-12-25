import { PackageOpen } from "lucide-react";

export default function EmptyState({
  icon: Icon = PackageOpen,
  title = "لا توجد بيانات",
  description = "",
  action,
  className = "",
}) {
  return (
    <div className={`flex flex-col items-center justify-center py-12 text-center ${className}`}>
      <div className="w-14 h-14 rounded-2xl bg-[#F2F6F4] border border-[#E4ECE8] flex items-center justify-center mb-3.5">
        <Icon className="w-7 h-7 text-[#6E7F7B]" />
      </div>
      <h3 className="text-base font-bold text-[#0B2B26] mb-1">{title}</h3>
      {description && (
        <p className="text-xs text-[#6E7F7B] max-w-sm leading-relaxed">{description}</p>
      )}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
