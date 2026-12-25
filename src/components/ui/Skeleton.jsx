export default function Skeleton({ className = "", rounded = "rounded-xl" }) {
  return <div className={`skeleton ${rounded} ${className}`} />;
}

export function TableSkeleton({ rows = 5, cols = 4 }) {
  return (
    <div className="space-y-3">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="flex gap-4">
          {Array.from({ length: cols }).map((_, j) => (
            <Skeleton key={j} className="h-10 flex-1" />
          ))}
        </div>
      ))}
    </div>
  );
}

export function CardSkeleton() {
  return (
    <div className="bg-white rounded-[22px] p-6 border border-[#E8ECEA]">
      <Skeleton className="h-4 w-24 mb-4" />
      <Skeleton className="h-8 w-36 mb-3" />
      <Skeleton className="h-5 w-28 rounded-full" />
    </div>
  );
}

export function ProductCardSkeleton() {
  return (
    <div className="bg-white rounded-[20px] p-4 border border-[#E8ECEA] min-h-[140px] flex flex-col justify-between">
      <div>
        <Skeleton className="h-4 w-16 mb-2.5 rounded-full" />
        <Skeleton className="h-5 w-3/4 mb-1.5" />
        <Skeleton className="h-3 w-1/2" />
      </div>
      <div className="flex items-center justify-between pt-3 border-t border-[#EEF2F0]">
        <Skeleton className="h-5 w-20" />
        <Skeleton className="w-9 h-9 rounded-full" />
      </div>
    </div>
  );
}
