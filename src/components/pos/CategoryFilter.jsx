import { LayoutGrid } from "lucide-react";

export default function CategoryFilter({ categories, selected, onSelect }) {
  return (
    <div className="flex gap-2 overflow-x-auto pb-1">
      <button
        onClick={() => onSelect(null)}
        className={`flex items-center gap-2 px-4 py-2 rounded-full text-xs font-bold whitespace-nowrap transition-all duration-200 cursor-pointer ${
          selected === null
            ? "bg-[#0B2B26] text-[#D6F865] shadow-sm"
            : "bg-white text-[#4F635E] border border-[#E6ECE9] hover:border-[#0F3D34]/30 hover:text-[#0B2B26]"
        }`}
      >
        <LayoutGrid className="w-3.5 h-3.5" />
        الكل
      </button>
      {categories.map((cat) => (
        <button
          key={cat.id}
          onClick={() => onSelect(cat.id)}
          className={`px-4 py-2 rounded-full text-xs font-bold whitespace-nowrap transition-all duration-200 cursor-pointer ${
            selected === cat.id
              ? "bg-[#0B2B26] text-[#D6F865] shadow-sm"
              : "bg-white text-[#4F635E] border border-[#E6ECE9] hover:border-[#0F3D34]/30 hover:text-[#0B2B26]"
          }`}
        >
          {cat.name}
          {cat.product_count > 0 && (
            <span
              className={`mr-1.5 text-[11px] tabular-nums ${
                selected === cat.id ? "text-[#D6F865]/80" : "text-[#8A9B97]"
              }`}
            >
              ({cat.product_count})
            </span>
          )}
        </button>
      ))}
    </div>
  );
}
