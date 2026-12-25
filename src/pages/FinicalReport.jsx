import { useState } from "react";
import {
  DollarSign,
  TrendingUp,
  TrendingDown,
  ShoppingBag,
  Percent,
  Layers,
  AlertOctagon,
  Calendar,
  CreditCard,
  Banknote,
  Printer,
  RefreshCw,
  Award,
  PieChart,
  BarChart,
  Package,
} from "lucide-react";
import Card from "../components/ui/Card";
import Button from "../components/ui/Button";
import { TableSkeleton } from "../components/ui/Skeleton";
import EmptyState from "../components/ui/EmptyState";
import {
  useFinancialSummary,
  useFinancialDailyBreakdown,
  useCategoryProfits,
  useTopProfitableProducts,
} from "../hooks/useFinancialReports";

const formatCurrency = (amount) => {
  return new Intl.NumberFormat("en-SD", {
    style: "currency",
    currency: "SDG",
    minimumFractionDigits: 2,
  }).format(amount || 0);
};

const formatDate = (dateStr) => {
  if (!dateStr) return "—";
  try {
    const d = new Date(dateStr);
    return d.toLocaleDateString("ar-EG", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    });
  } catch {
    return dateStr;
  }
};

export default function FinicalReport() {
  const [datePreset, setDatePreset] = useState("month");
  const [startDate, setStartDate] = useState(() => {
    const d = new Date();
    d.setDate(1);
    return d.toISOString().split("T")[0];
  });
  const [endDate, setEndDate] = useState(() => {
    return new Date().toISOString().split("T")[0];
  });

  const handlePresetChange = (preset) => {
    setDatePreset(preset);
    const now = new Date();
    const todayStr = now.toISOString().split("T")[0];

    if (preset === "today") {
      setStartDate(todayStr);
      setEndDate(todayStr);
    } else if (preset === "week") {
      const prev = new Date();
      prev.setDate(now.getDate() - 7);
      setStartDate(prev.toISOString().split("T")[0]);
      setEndDate(todayStr);
    } else if (preset === "month") {
      const start = new Date();
      start.setDate(1);
      setStartDate(start.toISOString().split("T")[0]);
      setEndDate(todayStr);
    } else if (preset === "all") {
      setStartDate("");
      setEndDate("");
    }
  };

  const params = {
    startDate: startDate || undefined,
    endDate: endDate || undefined,
  };

  const {
    data: summaryData,
    isLoading: summaryLoading,
    refetch: refetchSummary,
    isFetching: summaryFetching,
  } = useFinancialSummary(params);

  const {
    data: dailyData,
    isLoading: dailyLoading,
    refetch: refetchDaily,
  } = useFinancialDailyBreakdown(params);

  const {
    data: categoriesData,
    isLoading: categoriesLoading,
    refetch: refetchCategories,
  } = useCategoryProfits(params);

  const {
    data: topProductsData,
    isLoading: topProductsLoading,
    refetch: refetchTopProducts,
  } = useTopProfitableProducts({ ...params, limit: 10 });

  const summary = summaryData?.data || {};
  const dailyBreakdown = dailyData?.data || [];
  const categoryProfits = categoriesData?.data || [];
  const topProducts = topProductsData?.data || [];

  const handleRefresh = () => {
    refetchSummary();
    refetchDaily();
    refetchCategories();
    refetchTopProducts();
  };

  const handlePrint = () => {
    window.print();
  };

  const cashPayment = (summary.payments || []).find((p) => p.payment_method === "cash");
  const bankakPayment = (summary.payments || []).find((p) => p.payment_method === "bankak");

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="sheet-card p-5 no-print">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-indigo-500 via-indigo-600 to-purple-700 flex items-center justify-center text-white shadow-lg shadow-indigo-500/25">
              <DollarSign className="w-6 h-6 stroke-[2.5]" />
            </div>
            <div>
              <h1 className="text-xl font-black text-slate-800">
                التقارير والتحليلات المالية
              </h1>
              <p className="text-xs text-slate-500">
                متابعة دقيقة للأرباح، الإيرادات، تكاليف المبيعات وقيمة المخزون
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {/* Presets */}
            <div className="flex items-center bg-slate-100 p-1 rounded-xl text-xs font-semibold">
              <button
                onClick={() => handlePresetChange("today")}
                className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                  datePreset === "today"
                    ? "bg-white text-emerald-700 shadow-sm"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                اليوم
              </button>
              <button
                onClick={() => handlePresetChange("week")}
                className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                  datePreset === "week"
                    ? "bg-white text-emerald-700 shadow-sm"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                7 أيام
              </button>
              <button
                onClick={() => handlePresetChange("month")}
                className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                  datePreset === "month"
                    ? "bg-white text-emerald-700 shadow-sm"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                هذا الشهر
              </button>
              <button
                onClick={() => handlePresetChange("all")}
                className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                  datePreset === "all"
                    ? "bg-white text-emerald-700 shadow-sm"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                الكل
              </button>
            </div>

            {/* Custom Dates */}
            <div className="flex items-center gap-1.5">
              <input
                type="date"
                value={startDate}
                onChange={(e) => {
                  setStartDate(e.target.value);
                  setDatePreset("custom");
                }}
                className="px-2.5 py-1.5 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-emerald-200 bg-white"
              />
              <span className="text-xs text-slate-400">إلى</span>
              <input
                type="date"
                value={endDate}
                onChange={(e) => {
                  setEndDate(e.target.value);
                  setDatePreset("custom");
                }}
                className="px-2.5 py-1.5 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-emerald-200 bg-white"
              />
            </div>

            <Button
              onClick={handleRefresh}
              variant="secondary"
              className="!py-2 !px-3"
              title="تحديث البيانات"
            >
              <RefreshCw className={`w-4 h-4 ${summaryFetching ? "animate-spin" : ""}`} />
            </Button>

            <Button
              onClick={handlePrint}
              className="!bg-gradient-to-l !from-indigo-600 !to-purple-600 hover:!from-indigo-700 hover:!to-purple-700 !py-2 !px-4"
            >
              <Printer className="w-4 h-4" />
              طباعة التقرير
            </Button>
          </div>
        </div>
      </div>

      {/* Main KPI 4 Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Revenue */}
        <div
          className="p-5 rounded-2xl relative overflow-hidden text-white"
          style={{
            background: "linear-gradient(135deg, #059669 0%, #047857 100%)",
            boxShadow: "0 8px 25px -4px rgba(5, 150, 105, 0.35)",
          }}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-emerald-100">
              إجمالي الإيرادات
            </span>
            <div className="w-9 h-9 rounded-xl bg-white/20 backdrop-blur-md flex items-center justify-center">
              <TrendingUp className="w-5 h-5 text-white" />
            </div>
          </div>
          <p className="text-2xl font-black mt-3 tracking-tight">
            {formatCurrency(summary.revenue)}
          </p>
          <div className="flex items-center gap-1.5 mt-2 text-xs text-emerald-100/90 font-medium">
            <ShoppingBag className="w-3.5 h-3.5" />
            <span>{summary.totalOrders || 0} عملية بيع مكتملة</span>
          </div>
        </div>

        {/* Cost of Goods Sold */}
        <div
          className="p-5 rounded-2xl relative overflow-hidden text-white"
          style={{
            background: "linear-gradient(135deg, #0284c7 0%, #0369a1 100%)",
            boxShadow: "0 8px 25px -4px rgba(2, 132, 199, 0.35)",
          }}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-sky-100">
              تكلفة المبيعات (COGS)
            </span>
            <div className="w-9 h-9 rounded-xl bg-white/20 backdrop-blur-md flex items-center justify-center">
              <Package className="w-5 h-5 text-white" />
            </div>
          </div>
          <p className="text-2xl font-black mt-3 tracking-tight">
            {formatCurrency(summary.cost)}
          </p>
          <div className="flex items-center gap-1.5 mt-2 text-xs text-sky-100/90 font-medium">
            <span>سعر شراء الأصناف المباعة</span>
          </div>
        </div>

        {/* Gross Profit */}
        <div
          className="p-5 rounded-2xl relative overflow-hidden text-white"
          style={{
            background: "linear-gradient(135deg, #7c3aed 0%, #6d28d9 100%)",
            boxShadow: "0 8px 25px -4px rgba(124, 58, 237, 0.35)",
          }}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-purple-100">
              إجمالي الأرباح
            </span>
            <div className="w-9 h-9 rounded-xl bg-white/20 backdrop-blur-md flex items-center justify-center">
              <Percent className="w-5 h-5 text-white" />
            </div>
          </div>
          <p className="text-2xl font-black mt-3 tracking-tight">
            {formatCurrency(summary.grossProfit)}
          </p>
          <div className="flex items-center gap-1.5 mt-2 text-xs text-purple-100/90 font-medium">
            <span>هامش ربح المبيعات: </span>
            <span className="font-bold underline">{summary.profitMargin || 0}%</span>
          </div>
        </div>

        {/* Net Profit after Losses */}
        <div
          className="p-5 rounded-2xl relative overflow-hidden text-white"
          style={{
            background: "linear-gradient(135deg, #0f172a 0%, #1e293b 100%)",
            boxShadow: "0 8px 25px -4px rgba(15, 23, 42, 0.35)",
          }}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-300">
              صافي الربح الفعلي
            </span>
            <div className="w-9 h-9 rounded-xl bg-white/10 backdrop-blur-md flex items-center justify-center">
              <Award className="w-5 h-5 text-emerald-400" />
            </div>
          </div>
          <p className="text-2xl font-black mt-3 tracking-tight text-emerald-400">
            {formatCurrency(summary.netProfit)}
          </p>
          <div className="flex items-center gap-1 mt-2 text-xs text-slate-400 font-medium">
            <span>بعد خصم الخسائر: </span>
            <span className="text-rose-400 font-bold">
              {formatCurrency(summary.losses?.totalLosses)}
            </span>
          </div>
        </div>
      </div>

      {/* Secondary Metrics: Inventory Valuation + Payment Breakdown + Losses */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Inventory Valuation Card */}
        <div className="sheet-card p-5">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2">
              <Layers className="w-4 h-4 text-emerald-600" />
              قيمة المخزون الحالي
            </h3>
            <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700">
              {summary.totalUnitsInStock || 0} وحدة
            </span>
          </div>
          <div className="mt-4 space-y-3">
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-500 font-medium">القيمة بسعر الشراء (التكلفة):</span>
              <span className="font-bold text-slate-800">
                {formatCurrency(summary.inventoryCostValuation)}
              </span>
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-500 font-medium">القيمة المتوقعة بسعر البيع:</span>
              <span className="font-bold text-emerald-700">
                {formatCurrency(summary.inventorySellValuation)}
              </span>
            </div>
            <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
              <span className="text-slate-600 font-bold">الربح الكامن بالمخزون:</span>
              <span className="font-black text-purple-700">
                {formatCurrency(summary.expectedInventoryProfit)}
              </span>
            </div>
          </div>
        </div>

        {/* Payments Breakdown Card */}
        <div className="sheet-card p-5">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2">
              <CreditCard className="w-4 h-4 text-blue-600" />
              توزيع طرق الدفع
            </h3>
            <span className="text-xs text-slate-400 font-medium">
              الفترة المحددة
            </span>
          </div>
          <div className="mt-4 space-y-3">
            <div className="flex items-center justify-between p-2.5 rounded-xl bg-emerald-50/60 border border-emerald-100">
              <div className="flex items-center gap-2 text-xs font-bold text-emerald-900">
                <Banknote className="w-4 h-4 text-emerald-600" />
                <span>نقدي (Cash)</span>
              </div>
              <div className="text-left">
                <p className="text-xs font-black text-emerald-900">
                  {formatCurrency(cashPayment?.total_amount || 0)}
                </p>
                <span className="text-[10px] text-emerald-700">
                  {cashPayment?.count || 0} فاتورة
                </span>
              </div>
            </div>

            <div className="flex items-center justify-between p-2.5 rounded-xl bg-blue-50/60 border border-blue-100">
              <div className="flex items-center gap-2 text-xs font-bold text-blue-900">
                <CreditCard className="w-4 h-4 text-blue-600" />
                <span>تطبيق بنكك (Bankak)</span>
              </div>
              <div className="text-left">
                <p className="text-xs font-black text-blue-900">
                  {formatCurrency(bankakPayment?.total_amount || 0)}
                </p>
                <span className="text-[10px] text-blue-700">
                  {bankakPayment?.count || 0} فاتورة
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Losses & Expired Card */}
        <div className="sheet-card p-5">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2">
              <AlertOctagon className="w-4 h-4 text-rose-600" />
              الخسائر والتوالف
            </h3>
            <span className="text-xs font-bold text-rose-700 bg-rose-50 px-2 py-0.5 rounded-full">
              خصم مباشر
            </span>
          </div>
          <div className="mt-4 space-y-3">
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-500 font-medium">خسائر الصلاحية المنتهية:</span>
              <span className="font-bold text-rose-700">
                {formatCurrency(summary.losses?.expiredLoss)} ({summary.losses?.expiredUnits || 0} وحدة)
              </span>
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-500 font-medium">خسائر التوالف المسجلة:</span>
              <span className="font-bold text-rose-700">
                {formatCurrency(summary.losses?.damageLoss)} ({summary.losses?.damagedUnits || 0} وحدة)
              </span>
            </div>
            <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
              <span className="text-slate-700 font-bold">إجمالي الخسائر:</span>
              <span className="font-black text-rose-700 text-sm">
                {formatCurrency(summary.losses?.totalLosses)}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Two-Column Analysis: Daily Breakdown & Category Profits */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Daily Breakdown Table */}
        <div className="sheet-card p-5 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2">
              <Calendar className="w-4 h-4 text-emerald-600" />
              تحليل المبيعات اليومية
            </h3>
            <span className="text-xs text-slate-400 font-medium">
              {dailyBreakdown.length} يوم مسجل
            </span>
          </div>

          {dailyLoading ? (
            <TableSkeleton rows={5} cols={5} />
          ) : dailyBreakdown.length === 0 ? (
            <div className="py-8 text-center text-xs text-slate-400">
              لا توجد مبيعات في الفترة المحددة
            </div>
          ) : (
            <div className="sheet-table-wrapper max-h-[380px] overflow-y-auto">
              <table className="sheet-table">
                <thead>
                  <tr>
                    <th>التاريخ</th>
                    <th className="text-center">الفواتير</th>
                    <th className="text-left">الإيراد</th>
                    <th className="text-left">التكلفة</th>
                    <th className="text-left">الربح</th>
                    <th className="text-center">الهامش %</th>
                  </tr>
                </thead>
                <tbody>
                  {dailyBreakdown.map((row) => (
                    <tr key={row.sale_date}>
                      <td className="font-bold text-slate-800">
                        {formatDate(row.sale_date)}
                      </td>
                      <td className="text-center font-semibold text-slate-600">
                        {row.orders_count}
                      </td>
                      <td className="text-left font-bold text-slate-900">
                        {formatCurrency(row.daily_revenue)}
                      </td>
                      <td className="text-left text-slate-500">
                        {formatCurrency(row.daily_cost)}
                      </td>
                      <td className="text-left font-bold text-emerald-700">
                        {formatCurrency(row.daily_profit)}
                      </td>
                      <td className="text-center font-bold text-purple-700">
                        {row.profit_margin}%
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Category Profits Table */}
        <div className="sheet-card p-5 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2">
              <PieChart className="w-4 h-4 text-purple-600" />
              أرباح الفئات الدوائية
            </h3>
            <span className="text-xs text-slate-400 font-medium">
              {categoryProfits.length} فئة
            </span>
          </div>

          {categoriesLoading ? (
            <TableSkeleton rows={5} cols={5} />
          ) : categoryProfits.length === 0 ? (
            <div className="py-8 text-center text-xs text-slate-400">
              لا توجد بيانات للفئات في هذه الفترة
            </div>
          ) : (
            <div className="sheet-table-wrapper max-h-[380px] overflow-y-auto">
              <table className="sheet-table">
                <thead>
                  <tr>
                    <th>اسم الفئة</th>
                    <th className="text-center">الكمية المباعة</th>
                    <th className="text-left">إجمالي الإيراد</th>
                    <th className="text-left">الربح المحقق</th>
                    <th className="text-center">الهامش %</th>
                  </tr>
                </thead>
                <tbody>
                  {categoryProfits.map((row, i) => (
                    <tr key={i}>
                      <td className="font-bold text-slate-800">
                        {row.category_name}
                      </td>
                      <td className="text-center font-semibold text-slate-600">
                        {row.total_quantity_sold}
                      </td>
                      <td className="text-left font-semibold text-slate-900">
                        {formatCurrency(row.total_revenue)}
                      </td>
                      <td className="text-left font-bold text-emerald-700">
                        {formatCurrency(row.profit)}
                      </td>
                      <td className="text-center font-bold text-purple-700">
                        {row.profit_margin}%
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Top 10 Profitable Products */}
      <div className="sheet-card p-5 space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2">
            <Award className="w-4 h-4 text-amber-500" />
            أعلى 10 أدوية تحقيقاً للأرباح
          </h3>
          <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200">
            ترتيب تصاعدي حسب صافي الربح
          </span>
        </div>

        {topProductsLoading ? (
          <TableSkeleton rows={6} cols={7} />
        ) : topProducts.length === 0 ? (
          <div className="py-8 text-center text-xs text-slate-400">
            لا توجد مبيعات مسجلة لحساب الأدوية الأكثر ربحاً
          </div>
        ) : (
          <div className="sheet-table-wrapper">
            <table className="sheet-table">
              <thead>
                <tr>
                  <th className="w-12 text-center">الرتبة</th>
                  <th>اسم الدواء</th>
                  <th>المادة الفعالة</th>
                  <th>الشركة المصنعة</th>
                  <th className="text-center">الكمية المباعة</th>
                  <th className="text-left">إجمالي الإيراد</th>
                  <th className="text-left">التكلفة الإجمالية</th>
                  <th className="text-left">صافي الربح المحقق</th>
                </tr>
              </thead>
              <tbody>
                {topProducts.map((row, index) => (
                  <tr key={row.id}>
                    <td className="text-center">
                      <span
                        className={`inline-flex items-center justify-center w-6 h-6 rounded-full text-xs font-black ${
                          index === 0
                            ? "bg-amber-100 text-amber-800 border border-amber-300"
                            : index === 1
                            ? "bg-slate-200 text-slate-800"
                            : index === 2
                            ? "bg-amber-50 text-amber-700"
                            : "text-slate-500"
                        }`}
                      >
                        {index + 1}
                      </span>
                    </td>
                    <td className="font-bold text-slate-900">
                      {row.product_name}
                    </td>
                    <td>
                      <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold bg-emerald-50 text-emerald-800 border border-emerald-100">
                        🧪 {row.active_ingredient}
                      </span>
                    </td>
                    <td>
                      <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-blue-50 text-blue-700 border border-blue-100">
                        {row.manufacturer}
                      </span>
                    </td>
                    <td className="text-center font-bold text-slate-700">
                      {row.quantity_sold} وحدة
                    </td>
                    <td className="text-left font-semibold text-slate-800">
                      {formatCurrency(row.total_revenue)}
                    </td>
                    <td className="text-left text-slate-500">
                      {formatCurrency(row.total_cost)}
                    </td>
                    <td className="text-left font-black text-emerald-700 text-sm">
                      {formatCurrency(row.total_profit)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}