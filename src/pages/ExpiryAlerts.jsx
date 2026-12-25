import { useState } from "react";
import { useExpiringBatches } from "../hooks/useBatches";
import EmptyState from "../components/ui/EmptyState";
import { TableSkeleton } from "../components/ui/Skeleton";
import {
  AlertTriangle,
  Ban,
  Calendar,
  Pill,
  Clock,
  ShieldAlert,
  Search,
  Filter,
  ArrowDown,
  ArrowUp,
  X,
  RefreshCw,
  Package,
} from "lucide-react";

const getUrgencyLevel = (daysLeft) => {
  if (daysLeft <= 0) return { label: "منتهي الصلاحية", color: "red", priority: 0 };
  if (daysLeft <= 30) return { label: "حرج - أقل من شهر", color: "red", priority: 1 };
  if (daysLeft <= 60) return { label: "تحذير - أقل من شهرين", color: "amber", priority: 2 };
  if (daysLeft <= 90) return { label: "انتباه - أقل من 3 أشهر", color: "orange", priority: 3 };
  return { label: "مراقبة - أقل من 6 أشهر", color: "yellow", priority: 4 };
};

const parseDaysLeft = (value) => {
  if (value == null || value === "") return 0;
  if (typeof value === "number") return value;
  const n = parseInt(value, 10);
  return Number.isNaN(n) ? 0 : n;
};

export default function ExpiryAlerts() {
  const [searchTerm, setSearchTerm] = useState("");
  const [sortOrder, setSortOrder] = useState("asc"); // asc = most urgent first
  const [daysRange, setDaysRange] = useState(90);

  // Real API hook — fetches expiring/expired batches from backend
  const { data: expiryData, isLoading, isError, refetch, isFetching } = useExpiringBatches(daysRange);
  const medicines = Array.isArray(expiryData)
    ? expiryData
    : Array.isArray(expiryData?.data)
    ? expiryData.data
    : [];

  const filtered = medicines
    .filter(
      (m) =>
        (m.medicine_name || m.product_name || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
        (m.batch_number || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
        (m.category_name || "").includes(searchTerm) ||
        (m.supplier_name || "").includes(searchTerm)
    )
    .sort((a, b) => {
      const aDays = parseDaysLeft(a.days_left);
      const bDays = parseDaysLeft(b.days_left);
      return sortOrder === "asc" ? aDays - bDays : bDays - aDays;
    });

  const expiredCount = medicines.filter((m) => parseDaysLeft(m.days_left) <= 0).length;
  const criticalCount = medicines.filter((m) => {
    const days = parseDaysLeft(m.days_left);
    return days > 0 && days <= 30;
  }).length;
  const warningCount = medicines.filter((m) => {
    const days = parseDaysLeft(m.days_left);
    return days > 30 && days <= 90;
  }).length;

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="pharmacy-card p-5 animate-pulse">
              <div className="h-12 bg-slate-100 rounded-xl" />
            </div>
          ))}
        </div>
        <TableSkeleton rows={5} cols={4} />
      </div>
    );
  }

  if (isError) {
    return (
      <div className="pharmacy-card py-12">
        <EmptyState
          icon={AlertTriangle}
          title="تعذر تحميل التنبيهات"
          description="حدث خطأ أثناء جلب بيانات الصلاحية. حاول التحديث مرة أخرى."
          action={
            <button
              onClick={() => refetch()}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-600 text-white text-sm font-medium hover:bg-emerald-700 cursor-pointer"
            >
              <RefreshCw className="w-4 h-4" />
              إعادة المحاولة
            </button>
          }
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="pharmacy-card p-5 animate-slide-up border-r-4 !border-r-red-500">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-red-50 rounded-2xl flex items-center justify-center">
              <Ban className="w-6 h-6 text-red-500" />
            </div>
            <div>
              <p className="text-2xl font-bold text-red-600">{expiredCount}</p>
              <p className="text-xs text-slate-500">منتهي الصلاحية</p>
            </div>
          </div>
        </div>

        <div
          className="pharmacy-card p-5 animate-slide-up border-r-4 !border-r-amber-500"
          style={{ animationDelay: "80ms" }}
        >
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-amber-50 rounded-2xl flex items-center justify-center">
              <AlertTriangle className="w-6 h-6 text-amber-500" />
            </div>
            <div>
              <p className="text-2xl font-bold text-amber-600">{criticalCount}</p>
              <p className="text-xs text-slate-500">حرج (أقل من شهر)</p>
            </div>
          </div>
        </div>

        <div
          className="pharmacy-card p-5 animate-slide-up border-r-4 !border-r-orange-400"
          style={{ animationDelay: "160ms" }}
        >
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-orange-50 rounded-2xl flex items-center justify-center">
              <Clock className="w-6 h-6 text-orange-500" />
            </div>
            <div>
              <p className="text-2xl font-bold text-orange-600">{warningCount}</p>
              <p className="text-xs text-slate-500">تحذير (أقل من 3 أشهر)</p>
            </div>
          </div>
        </div>
      </div>

      {/* Important Notice */}
      {expiredCount > 0 && (
        <div className="expiry-danger flex items-start gap-3 animate-fade-in">
          <ShieldAlert className="w-5 h-5 text-red-600 mt-0.5 flex-shrink-0" />
          <div>
            <p className="text-sm font-bold text-red-800">
              تنبيه: يوجد {expiredCount} دواء منتهي الصلاحية!
            </p>
            <p className="text-xs text-red-600 mt-1">
              يجب سحب هذه الأدوية من الرفوف فوراً ومنع بيعها. تواصل مع الموردين لعملية الإرجاع.
            </p>
          </div>
        </div>
      )}

      {/* Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="بحث بالدواء أو رقم الدفعة..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pr-10 pl-10 py-2.5 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-emerald-200 focus:border-emerald-500 focus:outline-none bg-white"
          />
          {searchTerm && (
            <button
              onClick={() => setSearchTerm("")}
              className="absolute left-3 top-1/2 -translate-y-1/2 p-1 rounded text-slate-400 hover:text-slate-600 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <div className="flex items-center gap-2">
          {/* Days Range Selector */}
          <select
            value={daysRange}
            onChange={(e) => setDaysRange(parseInt(e.target.value))}
            className="px-3 py-2.5 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-emerald-200 focus:border-emerald-500 focus:outline-none bg-white cursor-pointer"
          >
            <option value={30}>أقل من شهر</option>
            <option value={60}>أقل من شهرين</option>
            <option value={90}>أقل من 3 أشهر</option>
            <option value={180}>أقل من 6 أشهر</option>
            <option value={365}>أقل من سنة</option>
          </select>

          {/* Refresh */}
          <button
            onClick={() => refetch()}
            disabled={isFetching}
            className="p-2.5 rounded-xl border border-slate-200 text-slate-500 hover:bg-slate-50 hover:text-emerald-600 transition-colors cursor-pointer disabled:opacity-50"
            title="تحديث"
          >
            <RefreshCw className={`w-4 h-4 ${isFetching ? "animate-spin" : ""}`} />
          </button>

          {/* Sort */}
          <button
            onClick={() => setSortOrder(sortOrder === "asc" ? "desc" : "asc")}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 text-sm font-medium text-slate-600 hover:bg-slate-50 transition-colors cursor-pointer"
          >
            <Filter className="w-4 h-4" />
            ترتيب حسب الأولوية
            {sortOrder === "asc" ? (
              <ArrowUp className="w-3 h-3" />
            ) : (
              <ArrowDown className="w-3 h-3" />
            )}
          </button>
        </div>
      </div>

      {/* Alerts List */}
      {filtered.length === 0 ? (
        <div className="pharmacy-card py-12">
          <EmptyState
            icon={AlertTriangle}
            title="لا توجد تنبيهات"
            description={medicines.length === 0 
              ? "جميع الأدوية ضمن فترة الصلاحية أو لا توجد دفعات مسجلة" 
              : "لا توجد نتائج مطابقة للبحث"
            }
          />
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((medicine, index) => {
            const daysLeft = parseDaysLeft(medicine.days_left);
            const urgency = getUrgencyLevel(daysLeft);

            return (
              <div
                key={`${medicine.id}-${medicine.batch_number}`}
                className={`pharmacy-card p-4 animate-slide-up ${
                  daysLeft <= 0
                    ? "!border-red-200 !bg-red-50/30"
                    : daysLeft <= 30
                    ? "!border-amber-200 !bg-amber-50/20"
                    : ""
                }`}
                style={{ animationDelay: `${index * 50}ms` }}
              >
                <div className="flex items-center justify-between flex-wrap gap-3">
                  {/* Medicine Info */}
                  <div className="flex items-center gap-3">
                    <div
                      className="w-10 h-10 rounded-xl flex items-center justify-center"
                      style={{
                        background:
                          urgency.color === "red"
                            ? "#fef2f2"
                            : urgency.color === "amber"
                            ? "#fffbeb"
                            : "#fff7ed",
                      }}
                    >
                      <Pill
                        className="w-5 h-5"
                        style={{
                          color:
                            urgency.color === "red"
                              ? "#ef4444"
                              : urgency.color === "amber"
                              ? "#f59e0b"
                              : "#f97316",
                        }}
                      />
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-slate-800">
                        {medicine.medicine_name || medicine.product_name}
                      </h4>
                      <div className="flex items-center gap-3 mt-1 flex-wrap">
                        <span className="batch-badge text-[11px]">
                          {medicine.batch_number}
                        </span>
                        {medicine.category_name && (
                          <span className="text-xs text-slate-400">
                            {medicine.category_name}
                          </span>
                        )}
                        {medicine.supplier_name && (
                          <span className="text-xs text-slate-400">
                            {medicine.supplier_name}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Expiry Info */}
                  <div className="flex items-center gap-4">
                    <div className="text-left">
                      <div className="flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5 text-slate-400" />
                        <span className="text-sm font-medium text-slate-600">
                          {medicine.expiry_date?.split("T")[0] || medicine.expiry_date}
                        </span>
                      </div>
                      <p className="text-xs text-slate-400 mt-0.5 flex items-center gap-1">
                        <Package className="w-3 h-3" />
                        الكمية: {medicine.remaining} وحدة
                      </p>
                    </div>

                    {/* Urgency Badge */}
                    <span
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold ${
                        daysLeft <= 0
                          ? "bg-red-100 text-red-700 border border-red-200"
                          : daysLeft <= 30
                          ? "bg-amber-100 text-amber-700 border border-amber-200"
                          : daysLeft <= 90
                          ? "bg-orange-100 text-orange-700 border border-orange-200"
                          : "bg-yellow-100 text-yellow-700 border border-yellow-200"
                      }`}
                    >
                      {daysLeft <= 0 ? (
                        <Ban className="w-3 h-3" />
                      ) : (
                        <AlertTriangle className="w-3 h-3" />
                      )}
                      {daysLeft <= 0
                        ? "منتهي!"
                        : `${daysLeft} يوم`}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Total Results */}
      {filtered.length > 0 && (
        <div className="text-center py-2">
          <p className="text-xs text-slate-400">
            إجمالي التنبيهات: {filtered.length} دفعة
          </p>
        </div>
      )}
    </div>
  );
}
