import { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import {
  TrendingUp,
  TrendingDown,
  MoreVertical,
  MoreHorizontal,
  ChevronLeft,
  ChevronRight,
  Pill,
  AlertTriangle,
  Truck,
  Boxes,
  ArrowUpLeft,
  Calendar,
} from "lucide-react";
import { useDashboardStats, useDashboardCharts } from "../hooks/useDashboard";
import { useExpiringBatches } from "../hooks/useBatches";
import Badge from "../components/ui/Badge";
import EmptyState from "../components/ui/EmptyState";
import { CardSkeleton } from "../components/ui/Skeleton";

const formatCurrency = (amount) => {
  return new Intl.NumberFormat("en-SD", {
    style: "currency",
    currency: "SDG",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount || 0);
};

const formatCompactCurrency = (amount) => {
  const num = Number(amount || 0);
  if (num >= 1000000) return `${(num / 1000000).toFixed(1)}M`;
  if (num >= 1000) return `${(num / 1000).toFixed(1)}k`;
  return num.toFixed(0);
};

const PERIOD_LABELS = {
  today: { label: "اليوم", compare: "مقارنة بالأمس" },
  week: { label: "هذا الأسبوع", compare: "مقارنة بالأسبوع الماضي" },
  month: { label: "هذا الشهر", compare: "مقارنة بالشهر الماضي" },
};

const DAYS_ORDER = [
  { dow: 6, label: "السبت" },
  { dow: 0, label: "الأحد" },
  { dow: 1, label: "الإثنين" },
  { dow: 2, label: "الثلاثاء" },
  { dow: 3, label: "الأربعاء" },
  { dow: 4, label: "الخميس" },
  { dow: 5, label: "الجمعة" },
];

const TIME_SLOTS = [
  { slot: 0, label: "8–10 ص" },
  { slot: 1, label: "10–12 م" },
  { slot: 2, label: "12–2 م" },
  { slot: 3, label: "2–4 م" },
  { slot: 4, label: "4–6 م" },
  { slot: 5, label: "6–8 م" },
  { slot: 6, label: "8+ م" },
];

const parseDaysLeft = (value) => {
  if (value == null || value === "") return 0;
  if (typeof value === "number") return value;
  const n = parseInt(value, 10);
  return Number.isNaN(n) ? 0 : n;
};

function DeltaPill({ delta, dark = false }) {
  const val = Number(delta || 0);
  const isPositive = val >= 0;
  const Icon = isPositive ? TrendingUp : TrendingDown;

  if (dark) {
    return (
      <span
        className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold tabular-nums ${
          isPositive
            ? "bg-white text-[#0B2B26]"
            : "bg-red-500/20 text-red-200 border border-red-400/30"
        }`}
      >
        <Icon className="w-3 h-3" />
        <span dir="ltr">{`${isPositive ? "+" : ""}${val}%`}</span>
      </span>
    );
  }

  return (
    <span
      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold tabular-nums ${
        isPositive
          ? "bg-[#E7F8EE] text-[#15803D]"
          : "bg-[#FEECEE] text-[#DC2626]"
      }`}
    >
      <Icon className="w-3 h-3" />
      <span dir="ltr">{`${isPositive ? "+" : ""}${val}%`}</span>
    </span>
  );
}

function RevenuePillChart({ monthlySales = [], loading }) {
  const [range, setRange] = useState("13"); // 7, 13, 30
  const [pageOffset, setPageOffset] = useState(0);
  const [hoveredIdx, setHoveredIdx] = useState(null);

  const windowSize = range === "7" ? 7 : range === "13" ? 13 : 15;

  const visibleData = useMemo(() => {
    if (!monthlySales.length) return [];
    const total = monthlySales.length;
    const end = Math.max(windowSize, total - pageOffset * windowSize);
    const start = Math.max(0, end - windowSize);
    return monthlySales.slice(start, end);
  }, [monthlySales, windowSize, pageOffset]);

  const maxSale = useMemo(() => {
    const max = Math.max(...visibleData.map((d) => d.sales || 0), 0);
    return max > 0 ? max : 1000;
  }, [visibleData]);

  const peakIdx = useMemo(() => {
    if (!visibleData.length) return -1;
    let bestIdx = 0;
    let bestVal = -1;
    visibleData.forEach((d, i) => {
      if ((d.sales || 0) >= bestVal) {
        bestVal = d.sales || 0;
        bestIdx = i;
      }
    });
    return bestIdx;
  }, [visibleData]);

  const activeIdx = hoveredIdx !== null ? hoveredIdx : peakIdx;
  const maxPageOffset = Math.max(0, Math.ceil(monthlySales.length / windowSize) - 1);

  const yTicks = [1, 0.75, 0.5, 0.25, 0].map((ratio) =>
    formatCompactCurrency(maxSale * ratio)
  );

  return (
    <div className="pharmacy-card p-5 sm:p-6 flex flex-col justify-between">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <div>
          <h3 className="text-base sm:text-lg font-extrabold text-[#0B2B26]">
            إجمالي الإيرادات
          </h3>
          <p className="text-xs text-[#6E7F7B] mt-0.5">
            تطور المبيعات اليومية (مرر المؤشر على أي عمود للتفاصيل)
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="relative">
            <select
              value={range}
              onChange={(e) => {
                setRange(e.target.value);
                setPageOffset(0);
              }}
              className="appearance-none bg-[#F6F8F7] hover:bg-[#EEF2F0] border border-[#E6ECE9] rounded-full px-4 py-1.5 text-xs font-bold text-[#0B2B26] cursor-pointer focus:outline-none focus:border-[#0F3D34]"
            >
              <option value="13">آخر 13 يوم</option>
              <option value="7">آخر 7 أيام</option>
              <option value="30">عرض موسّع</option>
            </select>
          </div>

          <button
            onClick={() => setPageOffset((p) => Math.min(maxPageOffset, p + 1))}
            disabled={pageOffset >= maxPageOffset}
            title="الفترة السابقة"
            className="w-8 h-8 rounded-full border border-[#E6ECE9] bg-white hover:bg-[#F4F7F5] disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center text-[#0B2B26] transition-colors cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
          <button
            onClick={() => setPageOffset((p) => Math.max(0, p - 1))}
            disabled={pageOffset === 0}
            title="الفترة التالية"
            className="w-8 h-8 rounded-full border border-[#E6ECE9] bg-white hover:bg-[#F4F7F5] disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center text-[#0B2B26] transition-colors cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Chart Area */}
      {loading ? (
        <div className="h-[250px] flex items-center justify-center">
          <div className="w-8 h-8 border-[3px] border-[#E4ECE8] border-t-[#0F3D34] rounded-full animate-spin" />
        </div>
      ) : visibleData.length === 0 ? (
        <div className="h-[250px] flex items-center justify-center">
          <EmptyState title="لا توجد مبيعات مسجلة" />
        </div>
      ) : (
        <div className="flex gap-3 items-stretch pt-8" dir="ltr">
          {/* Y Axis */}
          <div className="flex flex-col justify-between text-[11px] font-semibold text-[#8A9B97] pb-7 select-none tabular-nums">
            {yTicks.map((tick, i) => (
              <span key={i}>{tick}</span>
            ))}
          </div>

          {/* Capsule Bars */}
          <div className="flex-1 grid gap-2 sm:gap-3 items-end" style={{ gridTemplateColumns: `repeat(${visibleData.length}, minmax(0, 1fr))` }}>
            {visibleData.map((item, idx) => {
              const ratio = maxSale > 0 ? (item.sales || 0) / maxSale : 0;
              const heightPct = item.sales > 0 ? Math.max(16, Math.round(ratio * 100)) : 8;
              const isHighlighted = idx === activeIdx;
              const dateObj = new Date(item.date);
              const dayNum = String(dateObj.getDate()).padStart(2, "0");
              const fullDate = dateObj.toLocaleDateString("ar-EG", {
                day: "numeric",
                month: "short",
              });

              return (
                <div
                  key={item.date || idx}
                  onMouseEnter={() => setHoveredIdx(idx)}
                  onMouseLeave={() => setHoveredIdx(null)}
                  className="flex flex-col items-center gap-2.5 relative group cursor-pointer"
                >
                  {/* Floating Tooltip for Peak / Hovered Bar */}
                  {isHighlighted && (
                    <div
                      dir="rtl"
                      className="absolute -top-12 left-1/2 -translate-x-1/2 z-20 bg-white border border-[#E6ECE9] shadow-[0_10px_25px_-8px_rgba(11,43,38,0.22)] rounded-xl px-2.5 py-1.5 whitespace-nowrap pointer-events-none animate-scale-in"
                    >
                      <p className="text-[11px] font-extrabold text-[#0B2B26] tabular-nums text-center">
                        {formatCurrency(item.sales)}
                      </p>
                      <p className="text-[10px] font-semibold text-[#15803D] text-center">
                        {item.orders_count} فاتورة • {fullDate}
                      </p>
                    </div>
                  )}

                  {/* Full Height Track */}
                  <div className="w-full max-w-[34px] h-[196px] rounded-full bg-[#F3F5F4] p-1 flex items-end justify-center overflow-hidden">
                    <div
                      className={`w-full rounded-full transition-all duration-300 animate-bar-grow ${
                        isHighlighted
                          ? "bar-striped-lime shadow-[0_6px_16px_rgba(15,61,52,0.22)]"
                          : item.sales > 0
                          ? "bg-[#0F3D34] group-hover:bg-[#165247]"
                          : "bg-[#DCE4E1]"
                      }`}
                      style={{
                        height: `${heightPct}%`,
                        animationDelay: `${idx * 35}ms`,
                      }}
                    />
                  </div>

                  {/* X Axis Day */}
                  <span
                    className={`text-[11px] tabular-nums transition-colors ${
                      isHighlighted
                        ? "font-extrabold text-[#0B2B26]"
                        : "font-medium text-[#8A9B97]"
                    }`}
                  >
                    {dayNum}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

function OrdersHeatmap({ heatmapData = [], loading }) {
  const [hoveredCell, setHoveredCell] = useState(null);

  const { cellMap, maxOrders } = useMemo(() => {
    const map = new Map();
    let max = 0;
    heatmapData.forEach((row) => {
      const key = `${row.dow}-${row.slot}`;
      map.set(key, row);
      if (row.orders_count > max) max = row.orders_count;
    });
    return { cellMap: map, maxOrders: max };
  }, [heatmapData]);

  const getCellStyle = (count) => {
    if (!count) return "bg-[#EFF2F0]";
    if (maxOrders <= 1) return "bg-[#0F3D34]";
    const ratio = count / maxOrders;
    if (ratio >= 0.75) return "bg-[#0F3D34]";
    if (ratio >= 0.45) return "bg-[#5D827A]";
    if (ratio >= 0.2) return "bg-[#B7CCC6]";
    return "bg-[#DCE6E3]";
  };

  return (
    <div className="pharmacy-card p-5 sm:p-6 flex flex-col justify-between">
      <div>
        <div className="flex items-center justify-between gap-2 mb-2">
          <h3 className="text-base sm:text-lg font-extrabold text-[#0B2B26]">
            الطلبات حسب الوقت
          </h3>
          {hoveredCell ? (
            <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[#0B2B26] text-[#D6F865] tabular-nums">
              {hoveredCell.dayLabel} ({hoveredCell.slotLabel}): {hoveredCell.orders_count} طلب
            </span>
          ) : (
            <span className="text-[11px] font-semibold text-[#6E7F7B]">
              آخر 30 يوم
            </span>
          )}
        </div>

        {/* Legend */}
        <div className="flex items-center gap-3 text-[11px] font-semibold text-[#6E7F7B] mb-4">
          <span className="inline-flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-full bg-[#EFF2F0] border border-[#DCE3E0]" />
            0
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-full bg-[#B7CCC6]" />
            منخفض
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-full bg-[#5D827A]" />
            متوسط
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-full bg-[#0F3D34]" />
            ذروة
          </span>
        </div>
      </div>

      {loading ? (
        <div className="h-[210px] flex items-center justify-center">
          <div className="w-8 h-8 border-[3px] border-[#E4ECE8] border-t-[#0F3D34] rounded-full animate-spin" />
        </div>
      ) : (
        <div className="space-y-1.5">
          {TIME_SLOTS.map((slotObj) => (
            <div key={slotObj.slot} className="flex items-center gap-2">
              <span className="w-12 text-[10px] font-semibold text-[#7F918D] text-left flex-shrink-0">
                {slotObj.label}
              </span>
              <div className="flex-1 grid grid-cols-7 gap-1.5">
                {DAYS_ORDER.map((dayObj) => {
                  const data = cellMap.get(`${dayObj.dow}-${slotObj.slot}`);
                  const count = data?.orders_count || 0;
                  const isPeak = maxOrders > 0 && count === maxOrders;

                  return (
                    <div
                      key={`${dayObj.dow}-${slotObj.slot}`}
                      onMouseEnter={() =>
                        setHoveredCell({
                          dayLabel: dayObj.label,
                          slotLabel: slotObj.label,
                          orders_count: count,
                        })
                      }
                      onMouseLeave={() => setHoveredCell(null)}
                      title={`${dayObj.label} ${slotObj.label}: ${count} طلب`}
                      className={`aspect-square rounded-[6px] transition-all duration-150 hover:scale-110 cursor-pointer ${getCellStyle(
                        count
                      )} ${isPeak ? "ring-2 ring-[#D6F865]" : ""}`}
                    />
                  );
                })}
              </div>
            </div>
          ))}

          {/* Days Footer */}
          <div className="flex items-center gap-2 pt-1.5">
            <span className="w-12 flex-shrink-0" />
            <div className="flex-1 grid grid-cols-7 gap-1.5 text-center">
              {DAYS_ORDER.map((d) => (
                <span
                  key={d.dow}
                  className="text-[10px] font-semibold text-[#7F918D] truncate"
                >
                  {d.label.replace("ال", "")}
                </span>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function Dashboard() {
  const [period, setPeriod] = useState("week");
  const navigate = useNavigate();

  const { data, isLoading, error } = useDashboardStats(period);
  const { data: chartData, isLoading: chartsLoading } = useDashboardCharts();
  const { data: expiryData, isLoading: expiryLoading } = useExpiringBatches(90);

  const stats = data?.data;
  const charts = chartData?.data;

  if (isLoading) {
    return (
      <div className="space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <CardSkeleton key={i} />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-8 bg-white rounded-[22px] border border-[#E8ECEA] h-[320px] animate-pulse" />
          <div className="lg:col-span-4 bg-white rounded-[22px] border border-[#E8ECEA] h-[320px] animate-pulse" />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="pharmacy-card p-8">
        <EmptyState title="حدث خطأ" description="لم نتمكن من تحميل الإحصائيات" />
      </div>
    );
  }

  const periodMeta = PERIOD_LABELS[period] || PERIOD_LABELS.week;

  const expiryRows = Array.isArray(expiryData)
    ? expiryData
    : Array.isArray(expiryData?.data)
    ? expiryData.data
    : [];
  const expiringMedicines = expiryRows.slice(0, 5).map((b) => ({
    id: b.id,
    name: b.medicine_name || b.product_name,
    batch: b.batch_number,
    expiry: typeof b.expiry_date === "string" ? b.expiry_date.split("T")[0] : b.expiry_date,
    qty: b.remaining,
    days: parseDaysLeft(b.days_left),
  }));

  const topProducts = Array.isArray(stats?.top_products) ? stats.top_products : [];
  const recentOrders = Array.isArray(stats?.recent_orders) ? stats.recent_orders : [];
  const topSuppliers = Array.isArray(stats?.top_suppliers) ? stats.top_suppliers : [];

  return (
    <div className="space-y-5">
      {/* Period Switcher Pill */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex items-center gap-1 p-1 rounded-full bg-white border border-[#E6ECE9] shadow-xs">
          {Object.entries(PERIOD_LABELS).map(([key, info]) => (
            <button
              key={key}
              onClick={() => setPeriod(key)}
              className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
                period === key
                  ? "bg-[#0B2B26] text-[#D6F865] shadow-sm"
                  : "text-[#5B6E6A] hover:text-[#0B2B26]"
              }`}
            >
              {info.label}
            </button>
          ))}
        </div>

        <div className="hidden sm:flex items-center gap-2 text-xs font-semibold text-[#6E7F7B]">
          <Calendar className="w-3.5 h-3.5 text-[#0F3D34]" />
          <span>مبيعات اليوم: {formatCurrency(stats?.today_sales)}</span>
          <span className="text-[#CBD5D1]">•</span>
          <span>طلبات اليوم: {stats?.today_orders || 0}</span>
        </div>
      </div>

      {/* Row 1: 4 Pharmly KPI Cards (horizontal scroll on mobile, 4-col grid on desktop) */}
      <div className="flex sm:grid sm:grid-cols-2 xl:grid-cols-4 gap-4 overflow-x-auto sm:overflow-visible pb-2 sm:pb-0 snap-x">
        {/* Card 1: Hero Dark Emerald Card */}
        <div className="hero-kpi-card p-5 min-w-[250px] sm:min-w-0 snap-start animate-slide-up">
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm font-semibold text-[#C2D6D1]">
              إجمالي المبيعات
            </span>
            <button
              onClick={() => navigate("/reports")}
              title="عرض التقارير"
              className="w-7 h-7 rounded-full hover:bg-white/10 flex items-center justify-center text-[#9EB6B1] hover:text-white transition-colors cursor-pointer"
            >
              <MoreVertical className="w-4 h-4" />
            </button>
          </div>

          <p className="text-2xl sm:text-[26px] font-extrabold text-white tracking-tight tabular-nums animate-count-up">
            {formatCurrency(stats?.total_revenue)}
          </p>

          <div className="mt-4 flex items-center gap-2 flex-wrap">
            <DeltaPill delta={stats?.revenue_delta} dark />
            <span className="text-[11px] font-medium text-[#9EB6B1]">
              {periodMeta.compare}
            </span>
          </div>
        </div>

        {/* Card 2: Total Profit */}
        <div
          className="pharmacy-card p-5 min-w-[250px] sm:min-w-0 snap-start animate-slide-up"
          style={{ animationDelay: "60ms" }}
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm font-semibold text-[#4F635E]">
              إجمالي الأرباح
            </span>
            <button
              onClick={() => navigate("/financial-reports")}
              title="التقارير المالية"
              className="w-7 h-7 rounded-full hover:bg-[#F3F6F4] flex items-center justify-center text-[#7F918D] hover:text-[#0B2B26] transition-colors cursor-pointer"
            >
              <MoreVertical className="w-4 h-4" />
            </button>
          </div>

          <p className="text-2xl sm:text-[26px] font-extrabold text-[#0B2B26] tracking-tight tabular-nums animate-count-up">
            {formatCurrency(stats?.total_profit)}
          </p>

          <div className="mt-4 flex items-center gap-2 flex-wrap">
            <DeltaPill delta={stats?.profit_delta} />
            <span className="text-[11px] font-medium text-[#7F918D]">
              {periodMeta.compare}
            </span>
          </div>
        </div>

        {/* Card 3: Total Cost */}
        <div
          className="pharmacy-card p-5 min-w-[250px] sm:min-w-0 snap-start animate-slide-up"
          style={{ animationDelay: "120ms" }}
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm font-semibold text-[#4F635E]">
              تكلفة المبيعات
            </span>
            <button
              onClick={() => navigate("/batches")}
              title="إدارة الدفعات"
              className="w-7 h-7 rounded-full hover:bg-[#F3F6F4] flex items-center justify-center text-[#7F918D] hover:text-[#0B2B26] transition-colors cursor-pointer"
            >
              <MoreVertical className="w-4 h-4" />
            </button>
          </div>

          <p className="text-2xl sm:text-[26px] font-extrabold text-[#0B2B26] tracking-tight tabular-nums animate-count-up">
            {formatCurrency(stats?.total_cost)}
          </p>

          <div className="mt-4 flex items-center gap-2 flex-wrap">
            <DeltaPill delta={stats?.cost_delta} />
            <span className="text-[11px] font-medium text-[#7F918D]">
              {periodMeta.compare}
            </span>
          </div>
        </div>

        {/* Card 4: Average Order Value */}
        <div
          className="pharmacy-card p-5 min-w-[250px] sm:min-w-0 snap-start animate-slide-up"
          style={{ animationDelay: "180ms" }}
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm font-semibold text-[#4F635E]">
              متوسط قيمة الفاتورة
            </span>
            <button
              onClick={() => navigate("/orders")}
              title="عرض الفواتير"
              className="w-7 h-7 rounded-full hover:bg-[#F3F6F4] flex items-center justify-center text-[#7F918D] hover:text-[#0B2B26] transition-colors cursor-pointer"
            >
              <MoreVertical className="w-4 h-4" />
            </button>
          </div>

          <p className="text-2xl sm:text-[26px] font-extrabold text-[#0B2B26] tracking-tight tabular-nums animate-count-up">
            {formatCurrency(stats?.avg_order_value)}
          </p>

          <div className="mt-4 flex items-center gap-2 flex-wrap">
            <DeltaPill delta={stats?.aov_delta} />
            <span className="text-[11px] font-medium text-[#7F918D]">
              {periodMeta.compare}
            </span>
          </div>
        </div>
      </div>

      {/* Row 2: Pill-Bar Revenue Chart (8 cols) + Orders By Time Heatmap (4 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-8">
          <RevenuePillChart
            monthlySales={charts?.monthly_sales || []}
            loading={chartsLoading}
          />
        </div>
        <div className="lg:col-span-4">
          <OrdersHeatmap
            heatmapData={charts?.orders_heatmap || []}
            loading={chartsLoading}
          />
        </div>
      </div>

      {/* Row 3: Recent Orders Table (8 cols) + Top Products List (4 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Recent Orders */}
        <div className="pharmacy-card p-5 sm:p-6 lg:col-span-8">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base sm:text-lg font-extrabold text-[#0B2B26]">
              أحدث الفواتير
            </h3>
            <button
              onClick={() => navigate("/orders")}
              className="text-xs font-bold text-[#0F3D34] hover:text-[#0B2B26] inline-flex items-center gap-1 cursor-pointer"
            >
              عرض الكل
              <ArrowUpLeft className="w-3.5 h-3.5" />
            </button>
          </div>

          {recentOrders.length === 0 ? (
            <EmptyState
              title="لا توجد فواتير بعد"
              description="ابدأ بصرف الأدوية من نقطة البيع لتظهر الفواتير هنا"
            />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[600px]">
                <thead>
                  <tr className="bg-[#F4F6F5] text-xs font-bold text-[#5B6E6A]">
                    <th className="py-3 px-4 text-right rounded-r-xl">رقم الفاتورة</th>
                    <th className="py-3 px-4 text-right">الأدوية</th>
                    <th className="py-3 px-4 text-right">السعر</th>
                    <th className="py-3 px-4 text-right">حالة الطلب</th>
                    <th className="py-3 px-4 text-right">الدفع</th>
                    <th className="py-3 px-4 text-center rounded-l-xl">إجراء</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F1F4F2]">
                  {recentOrders.map((order) => (
                    <tr
                      key={order.id}
                      onClick={() => navigate(`/orders/${order.id}`)}
                      className="hover:bg-[#F9FBFA] transition-colors cursor-pointer"
                    >
                      <td className="py-3.5 px-4 text-xs font-extrabold text-[#0B2B26] tabular-nums">
                        #ORD-{order.order_number}
                      </td>
                      <td className="py-3.5 px-4 text-xs font-semibold text-[#243B36] max-w-[230px] truncate">
                        {order.items_summary || `${order.items_count || 0} أصناف`}
                      </td>
                      <td className="py-3.5 px-4 text-xs font-extrabold text-[#0B2B26] tabular-nums">
                        {formatCurrency(order.total)}
                      </td>
                      <td className="py-3.5 px-4">
                        <Badge value={order.status} />
                      </td>
                      <td className="py-3.5 px-4">
                        <Badge type="payment" value={order.payment_method} />
                      </td>
                      <td className="py-3.5 px-4 text-center">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            navigate(`/orders/${order.id}`);
                          }}
                          className="w-7 h-7 rounded-lg hover:bg-[#EEF2F0] inline-flex items-center justify-center text-[#5B6E6A] hover:text-[#0B2B26] cursor-pointer"
                          title="تفاصيل الفاتورة"
                        >
                          <MoreHorizontal className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Top Products */}
        <div className="pharmacy-card p-5 sm:p-6 lg:col-span-4 flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base sm:text-lg font-extrabold text-[#0B2B26]">
              الأدوية الأكثر مبيعاً
            </h3>
            <span className="px-3 py-1 rounded-full bg-[#F4F6F5] border border-[#E6ECE9] text-[11px] font-bold text-[#4F635E]">
              {periodMeta.label}
            </span>
          </div>

          {topProducts.length === 0 ? (
            <div className="flex-1 flex items-center justify-center">
              <EmptyState title="لا توجد مبيعات" description="ستظهر الأصناف الأكثر طلباً هنا" />
            </div>
          ) : (
            <div className="space-y-3">
              {topProducts.map((product, index) => (
                <div
                  key={product.product_id || index}
                  onClick={() => navigate("/reports")}
                  className="flex items-center gap-3 p-2.5 rounded-2xl hover:bg-[#F6F8F7] transition-colors cursor-pointer group"
                >
                  <div className="w-11 h-11 rounded-xl bg-[#F4F6F5] border border-[#E6ECE9] flex items-center justify-center flex-shrink-0 group-hover:bg-[#D6F865] transition-colors">
                    <Pill className="w-5 h-5 text-[#0F3D34]" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-extrabold text-[#0B2B26] truncate">
                      {product.product_name}
                    </p>
                    <p className="text-[11px] text-[#6E7F7B] truncate mt-0.5">
                      {product.generic_name ? `${product.generic_name} • ` : ""}
                      {product.total_quantity} مباع
                    </p>
                  </div>
                  <div className="text-left flex-shrink-0">
                    <p className="text-xs font-extrabold text-[#0B2B26] tabular-nums">
                      {formatCurrency(product.total_revenue)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Row 4: Quick Pharmacy Inventory Strip + Expiring Alerts + Top Suppliers */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
        {[
          {
            label: "إجمالي الأدوية",
            count: stats?.total_products || 0,
            icon: Pill,
            path: "/medicines",
            accent: "bg-[#EEF6F2] text-[#0F3D34]",
          },
          {
            label: "قريبة الانتهاء",
            count: stats?.expiring_count || 0,
            icon: AlertTriangle,
            path: "/expiry-alerts",
            accent: "bg-[#FEF4E4] text-[#B45309]",
          },
          {
            label: "الموردين النشطين",
            count: stats?.total_suppliers || 0,
            icon: Truck,
            path: "/suppliers",
            accent: "bg-[#EBF3FE] text-[#1D4ED8]",
          },
          {
            label: "الدفعات المسجلة",
            count: stats?.total_batches || 0,
            icon: Boxes,
            path: "/batches",
            accent: "bg-[#F3EEFE] text-[#6D28D9]",
          },
        ].map((item) => (
          <button
            key={item.path}
            onClick={() => navigate(item.path)}
            className="pharmacy-card p-4 flex items-center gap-3.5 text-right cursor-pointer group"
          >
            <div
              className={`w-11 h-11 rounded-2xl flex items-center justify-center flex-shrink-0 transition-transform duration-200 group-hover:scale-105 ${item.accent}`}
            >
              <item.icon className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <p className="text-lg font-extrabold text-[#0B2B26] tabular-nums leading-tight">
                {item.count}
              </p>
              <p className="text-xs font-semibold text-[#6E7F7B] truncate">
                {item.label}
              </p>
            </div>
          </button>
        ))}
      </div>

      {/* Expiring Alerts & Suppliers Compact Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="pharmacy-card p-5 sm:p-6 lg:col-span-8">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-500" />
              <h3 className="text-base font-extrabold text-[#0B2B26]">
                تنبيهات الصلاحية القادمة
              </h3>
            </div>
            <button
              onClick={() => navigate("/expiry-alerts")}
              className="text-xs font-bold text-[#0F3D34] hover:text-[#0B2B26] inline-flex items-center gap-1 cursor-pointer"
            >
              عرض الكل
              <ArrowUpLeft className="w-3.5 h-3.5" />
            </button>
          </div>

          {expiryLoading ? (
            <div className="h-32 flex items-center justify-center">
              <div className="w-7 h-7 border-[3px] border-[#E4ECE8] border-t-[#0F3D34] rounded-full animate-spin" />
            </div>
          ) : expiringMedicines.length === 0 ? (
            <EmptyState
              title="لا توجد أدوية قريبة الانتهاء"
              description="جميع الدفعات ضمن فترة الصلاحية الآمنة"
            />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[500px]">
                <thead>
                  <tr className="bg-[#F4F6F5] text-xs font-bold text-[#5B6E6A]">
                    <th className="py-2.5 px-4 text-right rounded-r-xl">الدواء</th>
                    <th className="py-2.5 px-4 text-right">الدفعة</th>
                    <th className="py-2.5 px-4 text-right">تاريخ الانتهاء</th>
                    <th className="py-2.5 px-4 text-right">المتبقي</th>
                    <th className="py-2.5 px-4 text-right rounded-l-xl">الحالة</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F1F4F2]">
                  {expiringMedicines.map((med) => (
                    <tr key={`${med.id}-${med.batch}`} className="hover:bg-[#F9FBFA]">
                      <td className="py-3 px-4 text-xs font-bold text-[#0B2B26]">
                        {med.name}
                      </td>
                      <td className="py-3 px-4">
                        <span className="batch-badge">{med.batch}</span>
                      </td>
                      <td className="py-3 px-4 text-xs text-[#4F635E] tabular-nums">
                        {med.expiry}
                      </td>
                      <td className="py-3 px-4 text-xs font-bold text-[#0B2B26] tabular-nums">
                        {med.qty}
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold ${
                            med.days <= 30
                              ? "bg-[#FEECEE] text-[#DC2626]"
                              : "bg-[#FEF4E4] text-[#B45309]"
                          }`}
                        >
                          <span
                            className={`status-dot ${
                              med.days <= 30 ? "danger" : "warning"
                            }`}
                          />
                          {med.days <= 0 ? "منتهي" : `${med.days} يوم`}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="pharmacy-card p-5 sm:p-6 lg:col-span-4">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-extrabold text-[#0B2B26]">
              أبرز الموردين
            </h3>
            <button
              onClick={() => navigate("/suppliers")}
              className="text-xs font-bold text-[#0F3D34] hover:text-[#0B2B26] inline-flex items-center gap-1 cursor-pointer"
            >
              إدارة
              <ArrowUpLeft className="w-3.5 h-3.5" />
            </button>
          </div>

          {topSuppliers.length === 0 ? (
            <EmptyState title="لا يوجد موردين" />
          ) : (
            <div className="space-y-2.5">
              {topSuppliers.map((supplier, index) => (
                <div
                  key={supplier.id || index}
                  onClick={() => navigate("/suppliers")}
                  className="flex items-center gap-3 p-3 rounded-2xl bg-[#F7F9F8] hover:bg-[#EEF3F0] transition-colors cursor-pointer"
                >
                  <div className="w-8 h-8 rounded-xl bg-[#0B2B26] text-[#D6F865] flex items-center justify-center text-xs font-extrabold">
                    {index + 1}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-bold text-[#0B2B26] truncate">
                      {supplier.name}
                    </p>
                    <p className="text-[11px] text-[#6E7F7B]">
                      {supplier.orders} دفعة توريد
                    </p>
                  </div>
                  <span className="text-xs font-extrabold text-[#0F3D34] tabular-nums">
                    {formatCurrency(supplier.amount)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
