import { useState, useRef } from "react";
import {
  FileSpreadsheet,
  Printer,
  Download,
  Calendar,
  Search,
  Filter,
  RefreshCw,
  TrendingUp,
  AlertTriangle,
  Package,
  Layers,
  Truck,
  DollarSign,
  Pill,
} from "lucide-react";
import Button from "../components/ui/Button";
import { TableSkeleton } from "../components/ui/Skeleton";
import EmptyState from "../components/ui/EmptyState";
import {
  useDetailedSalesReport,
  useMedicinePriceListReport,
  useCurrentStockReport,
  useExpiryBatchReport,
  useShortageReport,
  usePurchaseSupplierReport,
} from "../hooks/useSheetReports";
import toast from "react-hot-toast";

const REPORT_TYPES = [
  {
    id: "detailed-sales",
    title: "تقرير المبيعات التفصيلي",
    desc: "فواتير المبيعات، البنود، الأسعار، الإجماليات والكاشير",
    icon: TrendingUp,
    needsDate: true,
  },
  {
    id: "medicine-prices",
    title: "قائمة الأدوية والأسعار",
    desc: "اسم الدواء، المادة الفعالة، الشركة، التصنيف، وأسعار الشراء والبيع",
    icon: Pill,
    needsDate: false,
  },
  {
    id: "current-stock",
    title: "تقرير المخزون الحالي",
    desc: "الكميات المتوفرة، الحد الأدنى، وقيمة المخزون الحالي",
    icon: Package,
    needsDate: false,
  },
  {
    id: "expiry-batches",
    title: "تقرير الصلاحية والدفعات",
    desc: "أرقام الدفعات، تواريخ الانتهاء، الكميات المتبقية وحالة الصلاحية",
    icon: Layers,
    needsDate: false,
  },
  {
    id: "shortages",
    title: "تقرير النواقص ونفاد المخزون",
    desc: "الأدوية التي وصلت إلى الحد الأدنى أو نفدت تماماً من الصيدلية",
    icon: AlertTriangle,
    needsDate: false,
  },
  {
    id: "purchase-suppliers",
    title: "تقرير المشتريات والموردين",
    desc: "الموردين، الدفعات الموردة، التكلفة الإجمالية والكميات",
    icon: Truck,
    needsDate: true,
  },
];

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

export default function SheetReport() {
  const [selectedReport, setSelectedReport] = useState("detailed-sales");
  const [startDate, setStartDate] = useState(() => {
    const d = new Date();
    d.setDate(1); // First day of current month
    return d.toISOString().split("T")[0];
  });
  const [endDate, setEndDate] = useState(() => {
    return new Date().toISOString().split("T")[0];
  });
  const [tableSearch, setTableSearch] = useState("");

  const activeConfig = REPORT_TYPES.find((r) => r.id === selectedReport);

  // Queries for each report type
  const salesQuery = useDetailedSalesReport(
    { startDate, endDate },
    selectedReport === "detailed-sales"
  );
  const pricesQuery = useMedicinePriceListReport(
    selectedReport === "medicine-prices"
  );
  const stockQuery = useCurrentStockReport(selectedReport === "current-stock");
  const expiryQuery = useExpiryBatchReport(selectedReport === "expiry-batches");
  const shortageQuery = useShortageReport(selectedReport === "shortages");
  const purchaseQuery = usePurchaseSupplierReport(
    { startDate, endDate },
    selectedReport === "purchase-suppliers"
  );

  const getCurrentQuery = () => {
    switch (selectedReport) {
      case "detailed-sales":
        return salesQuery;
      case "medicine-prices":
        return pricesQuery;
      case "current-stock":
        return stockQuery;
      case "expiry-batches":
        return expiryQuery;
      case "shortages":
        return shortageQuery;
      case "purchase-suppliers":
        return purchaseQuery;
      default:
        return salesQuery;
    }
  };

  const query = getCurrentQuery();
  const reportData = query.data?.data;
  const rawRows = reportData?.rows || [];

  // Filter rows based on search input
  const rows = tableSearch
    ? rawRows.filter((r) =>
        JSON.stringify(r).toLowerCase().includes(tableSearch.toLowerCase().trim())
      )
    : rawRows;

  const handlePrint = () => {
    window.print();
  };

  const exportCSV = () => {
    if (!rows || rows.length === 0) {
      toast.error("لا توجد بيانات لتصديرها");
      return;
    }

    try {
      let headers = [];
      let csvContent = "";

      if (selectedReport === "detailed-sales") {
        headers = ["#", "رقم الفاتورة", "التاريخ", "الكاشير", "طريقة الدفع", "البنود", "الإجمالي"];
        csvContent = [
          headers.join(","),
          ...rows.map((r, i) =>
            [
              i + 1,
              `"${r.order_number}"`,
              `"${formatDate(r.created_at)}"`,
              `"${r.cashier_name || '—'}"`,
              `"${r.payment_method === 'cash' ? 'نقدي' : 'بنكك'}"`,
              `"${(r.items || []).map((it) => `${it.product_name} (${it.quantity})`).join(' | ')}"`,
              r.total,
            ].join(",")
          ),
        ].join("\n");
      } else if (selectedReport === "medicine-prices") {
        headers = ["#", "الباركود", "اسم الدواء", "المادة الفعالة", "الشركة", "الفئة", "الشكل", "سعر الشراء", "سعر البيع"];
        csvContent = [
          headers.join(","),
          ...rows.map((r, i) =>
            [
              i + 1,
              `"${r.barcode || ''}"`,
              `"${r.product_name}"`,
              `"${r.active_ingredient || ''}"`,
              `"${r.manufacturer || ''}"`,
              `"${r.category_name || ''}"`,
              `"${r.dosage_form || ''}"`,
              r.cost_price,
              r.sell_price,
            ].join(",")
          ),
        ].join("\n");
      } else if (selectedReport === "current-stock") {
        headers = ["#", "اسم الدواء", "المادة الفعالة", "الشركة", "الفئة", "المخزون المتوفر", "الحد الأدنى", "القيمة التقديرية"];
        csvContent = [
          headers.join(","),
          ...rows.map((r, i) =>
            [
              i + 1,
              `"${r.product_name}"`,
              `"${r.active_ingredient || ''}"`,
              `"${r.manufacturer || ''}"`,
              `"${r.category_name || ''}"`,
              r.available_stock,
              r.min_stock,
              r.stock_valuation,
            ].join(",")
          ),
        ].join("\n");
      } else if (selectedReport === "expiry-batches") {
        headers = ["#", "رقم الدفعة", "اسم الدواء", "الشركة", "المورد", "تاريخ الانتهاء", "الكمية المتبقية", "سعر البيع", "الحالة"];
        csvContent = [
          headers.join(","),
          ...rows.map((r, i) =>
            [
              i + 1,
              `"${r.batch_number}"`,
              `"${r.product_name}"`,
              `"${r.manufacturer || ''}"`,
              `"${r.supplier_name || ''}"`,
              `"${formatDate(r.expiry_date)}"`,
              r.remaining,
              r.sell_price,
              `"${r.expiry_status}"`,
            ].join(",")
          ),
        ].join("\n");
      } else if (selectedReport === "shortages") {
        headers = ["#", "اسم الدواء", "المادة الفعالة", "الشركة", "الفئة", "المخزون الحالي", "الحد الأدنى", "كمية النقص"];
        csvContent = [
          headers.join(","),
          ...rows.map((r, i) =>
            [
              i + 1,
              `"${r.product_name}"`,
              `"${r.active_ingredient || ''}"`,
              `"${r.manufacturer || ''}"`,
              `"${r.category_name || ''}"`,
              r.available_stock,
              r.min_stock,
              r.shortage_quantity,
            ].join(",")
          ),
        ].join("\n");
      } else if (selectedReport === "purchase-suppliers") {
        headers = ["#", "المورد", "الهاتف", "عدد الدفعات", "إجمالي الوحدات الموردة", "إجمالي تكلفة الشراء"];
        csvContent = [
          headers.join(","),
          ...rows.map((r, i) =>
            [
              i + 1,
              `"${r.supplier_name}"`,
              `"${r.supplier_phone || ''}"`,
              r.batches_count,
              r.total_units_supplied,
              r.total_purchase_cost,
            ].join(",")
          ),
        ].join("\n");
      }

      const blob = new Blob(["\uFEFF" + csvContent], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.setAttribute("href", url);
      link.setAttribute("download", `${selectedReport}_${new Date().toISOString().split("T")[0]}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      toast.success("تم تصدير ملف CSV بنجاح");
    } catch (err) {
      toast.error("فشل التصدير");
    }
  };

  return (
    <div className="space-y-5">
      {/* Top Controls — Hidden on Print */}
      <div className="sheet-card p-5 no-print space-y-4">
        {/* Title & Actions */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-700 flex items-center justify-center text-white shadow-md shadow-emerald-500/20">
              <FileSpreadsheet className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl font-black text-slate-800">
                تقارير Sheets المطبوعة
              </h1>
              <p className="text-xs text-slate-500">
                جداول بيانات متكاملة بصيغة Sheets قابلة للطباعة والتصدير مباشرة
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <Button
              onClick={() => query.refetch()}
              variant="secondary"
              className="!py-2.5 !px-3"
              title="تحديث البيانات"
            >
              <RefreshCw className={`w-4 h-4 ${query.isFetching ? "animate-spin" : ""}`} />
            </Button>
            <Button
              onClick={exportCSV}
              variant="secondary"
              className="!py-2.5 !px-4"
            >
              <Download className="w-4 h-4" />
              تصدير Excel (CSV)
            </Button>
            <Button
              onClick={handlePrint}
              className="!bg-gradient-to-l !from-emerald-600 !to-teal-600 hover:!from-emerald-700 hover:!to-teal-700 !py-2.5 !px-5"
            >
              <Printer className="w-4 h-4" />
              🖨️ طباعة التقرير
            </Button>
          </div>
        </div>

        {/* Report Selector Pills */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
          {REPORT_TYPES.map((type) => {
            const Icon = type.icon;
            const isSelected = selectedReport === type.id;
            return (
              <button
                key={type.id}
                onClick={() => {
                  setSelectedReport(type.id);
                  setTableSearch("");
                }}
                className={`flex flex-col items-center text-center p-3 rounded-xl border transition-all cursor-pointer ${
                  isSelected
                    ? "bg-emerald-50/80 border-emerald-500 text-emerald-900 shadow-sm ring-2 ring-emerald-500/20"
                    : "bg-white border-slate-200/80 text-slate-600 hover:border-slate-300 hover:bg-slate-50"
                }`}
              >
                <Icon
                  className={`w-5 h-5 mb-1.5 ${
                    isSelected ? "text-emerald-600" : "text-slate-400"
                  }`}
                />
                <span className="text-xs font-bold leading-tight">
                  {type.title}
                </span>
              </button>
            );
          })}
        </div>

        {/* Filters Row: Dates + Search */}
        <div className="flex flex-col md:flex-row items-center justify-between gap-3 pt-2">
          {activeConfig?.needsDate ? (
            <div className="flex items-center gap-2 w-full md:w-auto">
              <span className="text-xs font-bold text-slate-600 whitespace-nowrap flex items-center gap-1">
                <Calendar className="w-4 h-4 text-emerald-600" />
                الفترة:
              </span>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-200 bg-white"
              />
              <span className="text-xs text-slate-400">إلى</span>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-200 bg-white"
              />
            </div>
          ) : (
            <div className="text-xs text-slate-400 font-medium">
              * هذا التقرير يقرأ الحالة اللحظية المحدثة للمخزون
            </div>
          )}

          {/* Quick Search in Sheet */}
          <div className="relative w-full md:w-64">
            <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
            <input
              type="text"
              placeholder="فلترة سريعة داخل الجدول..."
              value={tableSearch}
              onChange={(e) => setTableSearch(e.target.value)}
              className="w-full pr-9 pl-3 py-1.5 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-200 bg-white"
            />
          </div>
        </div>
      </div>

      {/* Printable Sheet Viewport */}
      <div className="print-area sheet-card p-6 md:p-8 bg-white">
        {/* Printable Official Header */}
        <div className="sheet-header border-b-2 border-slate-800 pb-4 mb-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-black text-slate-900 tracking-tight">
                صيدلية POS Pharmacy
              </h2>
              <p className="text-sm font-semibold text-emerald-700 mt-0.5">
                {activeConfig?.title}
              </p>
            </div>
            <div className="text-left text-xs text-slate-600 space-y-1">
              <p>
                <span className="font-bold">تاريخ الطباعة: </span>
                {new Date().toLocaleDateString("ar-EG", {
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </p>
              {activeConfig?.needsDate && (
                <p>
                  <span className="font-bold">الفترة: </span>
                  من {startDate} إلى {endDate}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Loading / Empty / Content */}
        {query.isLoading ? (
          <div className="py-8">
            <TableSkeleton rows={8} cols={7} />
          </div>
        ) : rows.length === 0 ? (
          <div className="py-12">
            <EmptyState
              icon={FileSpreadsheet}
              title="لا توجد بيانات متاحة"
              description="لم يتم العثور على سجلات تطابق الفلاتر المحددة"
            />
          </div>
        ) : (
          <div className="sheet-table-wrapper">
            {/* 1. تقرير المبيعات التفصيلي */}
            {selectedReport === "detailed-sales" && (
              <table className="sheet-table">
                <thead>
                  <tr>
                    <th className="w-12 text-center">#</th>
                    <th>رقم الفاتورة</th>
                    <th>تاريخ والوقت</th>
                    <th>الكاشير</th>
                    <th>طريقة الدفع</th>
                    <th>الأدوية المباعة</th>
                    <th className="text-left">الإجمالي</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((row, index) => (
                    <tr key={row.order_id}>
                      <td className="text-center font-bold text-slate-500">
                        {index + 1}
                      </td>
                      <td className="font-bold text-slate-800">
                        {row.order_number}
                      </td>
                      <td>{formatDate(row.created_at)}</td>
                      <td>{row.cashier_name || "—"}</td>
                      <td>
                        <span className="px-2 py-0.5 rounded text-xs font-semibold bg-slate-100 text-slate-700">
                          {row.payment_method === "cash" ? "نقدي" : "بنكك"}
                        </span>
                      </td>
                      <td>
                        <div className="text-xs space-y-0.5 max-w-md">
                          {(row.items || []).map((it) => (
                            <span
                              key={it.id}
                              className="inline-block bg-slate-100 text-slate-700 px-1.5 py-0.5 rounded ml-1 mb-0.5"
                            >
                              {it.product_name} × {it.quantity}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td className="text-left font-bold text-emerald-700">
                        {formatCurrency(row.total)}
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr>
                    <td colSpan={5} className="text-right">
                      الإجمالي العام ({rows.length} فاتورة)
                    </td>
                    <td colSpan={2} className="text-left text-emerald-800 text-base">
                      {formatCurrency(
                        rows.reduce((sum, r) => sum + parseFloat(r.total || 0), 0)
                      )}
                    </td>
                  </tr>
                </tfoot>
              </table>
            )}

            {/* 2. قائمة الأدوية والأسعار */}
            {selectedReport === "medicine-prices" && (
              <table className="sheet-table">
                <thead>
                  <tr>
                    <th className="w-12 text-center">#</th>
                    <th>الباركود</th>
                    <th>اسم الدواء التجاري</th>
                    <th>المادة الفعالة</th>
                    <th>الشركة المصنعة</th>
                    <th>الفئة الدوائية</th>
                    <th>الشكل</th>
                    <th className="text-left">سعر الشراء</th>
                    <th className="text-left">سعر البيع</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((row, index) => (
                    <tr key={row.id}>
                      <td className="text-center font-bold text-slate-500">
                        {index + 1}
                      </td>
                      <td className="font-mono text-xs">{row.barcode || "—"}</td>
                      <td className="font-bold text-slate-900">{row.product_name}</td>
                      <td>
                        <span className="font-semibold text-emerald-800">
                          {row.active_ingredient}
                        </span>
                      </td>
                      <td>
                        <span className="font-medium text-blue-800">
                          {row.manufacturer}
                        </span>
                      </td>
                      <td>{row.category_name}</td>
                      <td>{row.dosage_form || "—"}</td>
                      <td className="text-left text-slate-600">
                        {formatCurrency(row.cost_price)}
                      </td>
                      <td className="text-left font-bold text-emerald-700">
                        {formatCurrency(row.sell_price)}
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr>
                    <td colSpan={7} className="text-right">
                      إجمالي عدد الأدوية: {rows.length} دواء
                    </td>
                    <td colSpan={2} className="text-left text-slate-600">
                      قائمة أسعار معتمدة
                    </td>
                  </tr>
                </tfoot>
              </table>
            )}

            {/* 3. تقرير المخزون الحالي */}
            {selectedReport === "current-stock" && (
              <table className="sheet-table">
                <thead>
                  <tr>
                    <th className="w-12 text-center">#</th>
                    <th>اسم الدواء</th>
                    <th>المادة الفعالة</th>
                    <th>الشركة</th>
                    <th>الفئة</th>
                    <th className="text-center">المخزون الصالح</th>
                    <th className="text-center">الحد الأدنى</th>
                    <th className="text-center">الحالة</th>
                    <th className="text-left">القيمة المقدرة</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((row, index) => {
                    const isLow = row.available_stock <= row.min_stock;
                    const isOut = row.available_stock === 0;

                    return (
                      <tr key={row.id}>
                        <td className="text-center font-bold text-slate-500">
                          {index + 1}
                        </td>
                        <td className="font-bold text-slate-900">
                          {row.product_name}
                        </td>
                        <td className="font-medium text-emerald-800">
                          {row.active_ingredient}
                        </td>
                        <td className="font-medium text-blue-800">
                          {row.manufacturer}
                        </td>
                        <td>{row.category_name}</td>
                        <td className="text-center font-bold text-slate-800">
                          {row.available_stock}
                        </td>
                        <td className="text-center text-slate-500">
                          {row.min_stock}
                        </td>
                        <td className="text-center">
                          {isOut ? (
                            <span className="px-2 py-0.5 rounded text-xs font-bold bg-rose-100 text-rose-800">
                              نفد المخزون
                            </span>
                          ) : isLow ? (
                            <span className="px-2 py-0.5 rounded text-xs font-bold bg-amber-100 text-amber-800">
                              منخفض
                            </span>
                          ) : (
                            <span className="px-2 py-0.5 rounded text-xs font-bold bg-emerald-100 text-emerald-800">
                              متوفر
                            </span>
                          )}
                        </td>
                        <td className="text-left font-bold text-slate-700">
                          {formatCurrency(row.stock_valuation)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
                <tfoot>
                  <tr>
                    <td colSpan={5} className="text-right">
                      الإجمالي: {rows.length} صنف دوائي
                    </td>
                    <td className="text-center font-black">
                      {rows.reduce((sum, r) => sum + (r.available_stock || 0), 0)} وحدة
                    </td>
                    <td colSpan={2}></td>
                    <td className="text-left font-black text-emerald-800 text-base">
                      {formatCurrency(
                        rows.reduce(
                          (sum, r) => sum + parseFloat(r.stock_valuation || 0),
                          0
                        )
                      )}
                    </td>
                  </tr>
                </tfoot>
              </table>
            )}

            {/* 4. تقرير الصلاحية والدفعات */}
            {selectedReport === "expiry-batches" && (
              <table className="sheet-table">
                <thead>
                  <tr>
                    <th className="w-12 text-center">#</th>
                    <th>رقم الدفعة</th>
                    <th>اسم الدواء</th>
                    <th>الشركة</th>
                    <th>المورد</th>
                    <th>تاريخ الانتهاء</th>
                    <th className="text-center">الكمية المتبقية</th>
                    <th className="text-left">سعر البيع</th>
                    <th className="text-center">حالة الصلاحية</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((row, index) => {
                    const isExp = row.expiry_status === "منتهية";
                    const isSoon = row.expiry_status === "قاربت على الانتهاء";

                    return (
                      <tr key={row.id}>
                        <td className="text-center font-bold text-slate-500">
                          {index + 1}
                        </td>
                        <td className="font-mono font-bold text-slate-800">
                          {row.batch_number}
                        </td>
                        <td className="font-bold text-slate-900">
                          {row.product_name}
                        </td>
                        <td className="text-blue-800 font-medium">
                          {row.manufacturer}
                        </td>
                        <td>{row.supplier_name}</td>
                        <td className="font-bold text-slate-800">
                          {formatDate(row.expiry_date)}
                        </td>
                        <td className="text-center font-black text-slate-800">
                          {row.remaining}
                        </td>
                        <td className="text-left font-semibold text-emerald-700">
                          {formatCurrency(row.sell_price)}
                        </td>
                        <td className="text-center">
                          {isExp ? (
                            <span className="px-2 py-0.5 rounded text-xs font-bold bg-rose-100 text-rose-800 border border-rose-300">
                              منتهية الصلاحية
                            </span>
                          ) : isSoon ? (
                            <span className="px-2 py-0.5 rounded text-xs font-bold bg-amber-100 text-amber-800 border border-amber-300">
                              قاربت على الانتهاء ({row.days_remaining} يوم)
                            </span>
                          ) : (
                            <span className="px-2 py-0.5 rounded text-xs font-bold bg-emerald-100 text-emerald-800">
                              صالحة
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
                <tfoot>
                  <tr>
                    <td colSpan={6} className="text-right">
                      إجمالي الدفعات: {rows.length} دفعة
                    </td>
                    <td className="text-center font-black">
                      {rows.reduce((sum, r) => sum + (r.remaining || 0), 0)} وحدة
                    </td>
                    <td colSpan={2}></td>
                  </tr>
                </tfoot>
              </table>
            )}

            {/* 5. تقرير النواقص */}
            {selectedReport === "shortages" && (
              <table className="sheet-table">
                <thead>
                  <tr>
                    <th className="w-12 text-center">#</th>
                    <th>الباركود</th>
                    <th>اسم الدواء</th>
                    <th>المادة الفعالة</th>
                    <th>الشركة</th>
                    <th>الفئة</th>
                    <th className="text-center">المتوفر حالياً</th>
                    <th className="text-center">الحد الأدنى</th>
                    <th className="text-center">كمية الطلب المقترحة</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((row, index) => (
                    <tr key={row.id}>
                      <td className="text-center font-bold text-slate-500">
                        {index + 1}
                      </td>
                      <td className="font-mono text-xs">{row.barcode || "—"}</td>
                      <td className="font-bold text-slate-900">{row.product_name}</td>
                      <td className="font-medium text-emerald-800">
                        {row.active_ingredient}
                      </td>
                      <td className="font-medium text-blue-800">
                        {row.manufacturer}
                      </td>
                      <td>{row.category_name}</td>
                      <td className="text-center font-black text-rose-700">
                        {row.available_stock}
                      </td>
                      <td className="text-center font-bold text-slate-700">
                        {row.min_stock}
                      </td>
                      <td className="text-center font-black text-amber-700 bg-amber-50/50">
                        {row.shortage_quantity > 0 ? row.shortage_quantity : row.min_stock}
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr>
                    <td colSpan={6} className="text-right font-black text-rose-800">
                      إجمالي الأدوية التي تحتاج إعادة طلب: {rows.length} دواء
                    </td>
                    <td colSpan={3} className="text-left font-bold text-slate-700">
                      مطلوب توريد عاجل
                    </td>
                  </tr>
                </tfoot>
              </table>
            )}

            {/* 6. تقرير المشتريات والموردين */}
            {selectedReport === "purchase-suppliers" && (
              <table className="sheet-table">
                <thead>
                  <tr>
                    <th className="w-12 text-center">#</th>
                    <th>اسم المورد</th>
                    <th>رقم الهاتف</th>
                    <th className="text-center">عدد التوريدات / الدفعات</th>
                    <th className="text-center">إجمالي الوحدات الموردة</th>
                    <th className="text-left">إجمالي قيمة المشتريات</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((row, index) => (
                    <tr key={row.supplier_id}>
                      <td className="text-center font-bold text-slate-500">
                        {index + 1}
                      </td>
                      <td className="font-bold text-slate-900">
                        {row.supplier_name}
                      </td>
                      <td className="font-mono text-xs">{row.supplier_phone || "—"}</td>
                      <td className="text-center font-bold text-slate-800">
                        {row.batches_count}
                      </td>
                      <td className="text-center font-black text-blue-700">
                        {row.total_units_supplied} وحدة
                      </td>
                      <td className="text-left font-black text-emerald-700">
                        {formatCurrency(row.total_purchase_cost)}
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr>
                    <td colSpan={3} className="text-right">
                      إجمالي الموردين: {rows.length} مورد
                    </td>
                    <td className="text-center font-black">
                      {rows.reduce((sum, r) => sum + parseInt(r.batches_count || 0), 0)} دفعة
                    </td>
                    <td className="text-center font-black text-blue-800">
                      {rows.reduce(
                        (sum, r) => sum + parseInt(r.total_units_supplied || 0),
                        0
                      )}{" "}
                      وحدة
                    </td>
                    <td className="text-left font-black text-emerald-800 text-base">
                      {formatCurrency(
                        rows.reduce(
                          (sum, r) =>
                            sum + parseFloat(r.total_purchase_cost || 0),
                          0
                        )
                      )}
                    </td>
                  </tr>
                </tfoot>
              </table>
            )}
          </div>
        )}

        {/* Official Printable Signature Box */}
        <div className="mt-12 pt-6 border-t border-slate-300 grid grid-cols-2 text-xs text-slate-600 print-only">
          <div>
            <p className="font-bold">توقيع الصيدلي المسؤول: __________________</p>
          </div>
          <div className="text-left">
            <p className="font-bold">ختم الصيدلية: __________________</p>
          </div>
        </div>
      </div>
    </div>
  );
}