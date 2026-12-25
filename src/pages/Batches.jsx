import { useState } from "react";
import {
  useBatches,
  useCreateBatch,
  useUpdateBatch,
  useDeleteBatch,
  useReportDamage,
  useBatchStatusCounts,
} from "../hooks/useBatches";
import { useProducts } from "../hooks/useProducts";
import { useSuppliers } from "../hooks/useSuppliers";
import Button from "../components/ui/Button";
import Modal from "../components/ui/Modal";
import Input from "../components/ui/Input";
import EmptyState from "../components/ui/EmptyState";
import { TableSkeleton } from "../components/ui/Skeleton";
import toast from "react-hot-toast";
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  Boxes,
  Calendar,
  Package,
  AlertTriangle,
  Ban,
  CheckCircle,
  Pill,
  DollarSign,
  Hash,
  Factory,
  X,
  Save,
  FileText,
  TrendingUp,
  Clock,
  ShieldAlert,
} from "lucide-react";

const formatCurrency = (amount) => {
  return new Intl.NumberFormat("en-SD", {
    style: "currency",
    currency: "SDG",
    minimumFractionDigits: 2,
  }).format(amount);
};

const getStatusConfig = (status) => {
  const configs = {
    active: {
      label: "نشط",
      bg: "bg-emerald-50",
      text: "text-emerald-700",
      border: "border-emerald-200",
      dot: "active",
      icon: CheckCircle,
    },
    expiring_soon: {
      label: "قريب الانتهاء",
      bg: "bg-amber-50",
      text: "text-amber-700",
      border: "border-amber-200",
      dot: "warning",
      icon: AlertTriangle,
    },
    expired: {
      label: "منتهي الصلاحية",
      bg: "bg-red-50",
      text: "text-red-700",
      border: "border-red-200",
      dot: "danger",
      icon: Ban,
    },
    depleted: {
      label: "نفد المخزون",
      bg: "bg-slate-50",
      text: "text-slate-700",
      border: "border-slate-200",
      dot: "danger",
      icon: Trash2,
    },
  };
  return configs[status] || configs.active;
};

const getDaysUntilExpiry = (expiryDate) => {
  const now = new Date();
  const expiry = new Date(expiryDate);
  const diffTime = expiry - now;
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  return diffDays;
};

const emptyFormData = {
  product_id: "",
  batch_number: "",
  manufacturing_date: "",
  expiry_date: "",
  quantity: "",
  remaining: "",
  cost_price: "",
  sell_price: "",
  supplier_id: "",
};

export default function Batches() {
  const [showForm, setShowForm] = useState(false);
  const [showDamageForm, setShowDamageForm] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedBatch, setSelectedBatch] = useState(null);
  const [damageQty, setDamageQty] = useState("");
  const [damageReason, setDamageReason] = useState("");
  const [formData, setFormData] = useState(emptyFormData);
  const [editingBatch, setEditingBatch] = useState(null);

  // API hooks — connected to real backend
  const { data: batchesData, isLoading } = useBatches({
    search: searchTerm || undefined,
    status: statusFilter !== "all" ? statusFilter : undefined,
  });
  const batches = batchesData?.data || [];

  const { data: countsData } = useBatchStatusCounts();
  const statusCounts = countsData?.data || { active: 0, expiring_soon: 0, expired: 0, depleted: 0, total: 0 };

  // For dropdowns
  const { data: productsData } = useProducts({ limit: 200 });
  const products = productsData?.data || [];

  const { data: suppliersData } = useSuppliers({ limit: 200 });
  const suppliers = suppliersData?.data || [];

  const createMutation = useCreateBatch();
  const updateMutation = useUpdateBatch();
  const deleteMutation = useDeleteBatch();
  const damageMutation = useReportDamage();

  // Group batches by medicine
  const groupedByMedicine = batches.reduce((acc, batch) => {
    const name = batch.medicine_name || "غير مصنف";
    if (!acc[name]) {
      acc[name] = [];
    }
    acc[name].push(batch);
    return acc;
  }, {});

  const handleMarkDamaged = async () => {
    if (!selectedBatch || !damageQty) return;
    const qty = parseInt(damageQty);
    if (qty <= 0 || qty > selectedBatch.remaining) {
      toast.error("الكمية غير صالحة");
      return;
    }

    try {
      await damageMutation.mutateAsync({
        id: selectedBatch.id,
        data: { quantity: qty, reason: damageReason || null },
      });
      toast.success(`تم تسجيل ${qty} وحدة كتالف`);
      setShowDamageForm(false);
      setDamageQty("");
      setDamageReason("");
      setSelectedBatch(null);
    } catch (error) {
      toast.error(error.response?.data?.message || "حدث خطأ في تسجيل التالف");
    }
  };

  const handleOpenAddForm = () => {
    setEditingBatch(null);
    setFormData(emptyFormData);
    setShowForm(true);
  };

  const handleOpenEditForm = (batch) => {
    setEditingBatch(batch);
    setFormData({
      product_id: String(batch.product_id),
      batch_number: batch.batch_number,
      manufacturing_date: batch.manufacturing_date || "",
      expiry_date: batch.expiry_date?.split("T")[0] || "",
      quantity: String(batch.quantity),
      remaining: String(batch.remaining),
      cost_price: String(batch.cost_price),
      sell_price: String(batch.sell_price),
      supplier_id: batch.supplier_id ? String(batch.supplier_id) : "",
    });
    setShowForm(true);
  };

  const handleFormChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();

    if (
      !formData.product_id ||
      !formData.batch_number ||
      !formData.expiry_date ||
      !formData.quantity ||
      !formData.cost_price ||
      !formData.sell_price
    ) {
      toast.error("يرجى ملء جميع الحقول المطلوبة");
      return;
    }

    const payload = {
      product_id: parseInt(formData.product_id),
      supplier_id: formData.supplier_id ? parseInt(formData.supplier_id) : null,
      batch_number: formData.batch_number,
      manufacturing_date: formData.manufacturing_date || null,
      expiry_date: formData.expiry_date,
      quantity: parseInt(formData.quantity),
      remaining: formData.remaining ? parseInt(formData.remaining) : parseInt(formData.quantity),
      cost_price: parseFloat(formData.cost_price),
      sell_price: parseFloat(formData.sell_price),
    };

    try {
      if (editingBatch) {
        await updateMutation.mutateAsync({ id: editingBatch.id, data: payload });
        toast.success("تم تحديث الدفعة بنجاح");
      } else {
        await createMutation.mutateAsync(payload);
        toast.success("تم إضافة الدفعة بنجاح");
      }
      setShowForm(false);
      setFormData(emptyFormData);
      setEditingBatch(null);
    } catch (error) {
      toast.error(error.response?.data?.message || "حدث خطأ في حفظ الدفعة");
    }
  };

  const handleDeleteBatch = async (batchId) => {
    if (!window.confirm("هل أنت متأكد من حذف هذه الدفعة؟")) return;
    try {
      await deleteMutation.mutateAsync(batchId);
      toast.success("تم حذف الدفعة");
    } catch (error) {
      toast.error(error.response?.data?.message || "حدث خطأ في حذف الدفعة");
    }
  };

  const statusTabConfig = [
    { key: "all", label: "الكل", icon: FileText, color: "#64748b" },
    { key: "active", label: "نشط", icon: CheckCircle, color: "#059669" },
    {
      key: "expiring_soon",
      label: "قريب الانتهاء",
      icon: Clock,
      color: "#d97706",
    },
    { key: "expired", label: "منتهي", icon: ShieldAlert, color: "#dc2626" },
  ];

  if (isLoading) {
    return <TableSkeleton rows={6} cols={8} />;
  }

  return (
    <div className="space-y-5">
      {/* Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {statusTabConfig.map((tab) => {
          const isActive = statusFilter === tab.key;
          const TabIcon = tab.icon;
          const count = tab.key === "all" ? statusCounts.total : (statusCounts[tab.key] || 0);
          return (
            <button
              key={tab.key}
              onClick={() => setStatusFilter(tab.key)}
              className={`relative p-4 rounded-2xl text-right transition-all duration-300 cursor-pointer group overflow-hidden ${
                isActive
                  ? "ring-2 ring-offset-1"
                  : "hover:shadow-md hover:-translate-y-0.5"
              }`}
              style={{
                background: isActive
                  ? `linear-gradient(135deg, ${tab.color}10, ${tab.color}08)`
                  : "white",
                borderColor: isActive ? tab.color : "transparent",
                ringColor: isActive ? `${tab.color}40` : undefined,
                border: `1px solid ${
                  isActive ? `${tab.color}30` : "rgba(226,232,240,0.8)"
                }`,
              }}
            >
              <div className="flex items-start justify-between">
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center transition-transform group-hover:scale-110"
                  style={{
                    background: `${tab.color}12`,
                  }}
                >
                  <TabIcon className="w-5 h-5" style={{ color: tab.color }} />
                </div>
                <div>
                  <p className="text-[11px] font-medium text-slate-400">
                    {tab.label}
                  </p>
                  <p
                    className="text-2xl font-bold mt-0.5"
                    style={{ color: isActive ? tab.color : "#1e293b" }}
                  >
                    {count}
                  </p>
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Search & Add */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="بحث بالدواء أو رقم الدفعة..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pr-10 pl-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-emerald-200 focus:border-emerald-500 focus:outline-none bg-white transition-all"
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
        <Button
          onClick={handleOpenAddForm}
          className="!bg-gradient-to-l !from-emerald-600 !to-teal-600 hover:!from-emerald-700 hover:!to-teal-700 !shadow-lg !shadow-emerald-600/20"
        >
          <Plus className="w-4 h-4" />
          إضافة دفعة جديدة
        </Button>
      </div>

      {/* Grouped Batches */}
      {Object.keys(groupedByMedicine).length === 0 ? (
        <div className="pharmacy-card py-12">
          <EmptyState
            icon={Boxes}
            title="لا توجد دفعات"
            description="أضف دفعات أدوية جديدة لبدء إدارة المخزون"
          />
        </div>
      ) : (
        <div className="space-y-4">
          {Object.entries(groupedByMedicine).map(([medicineName, medBatches]) => (
            <div
              key={medicineName}
              className="pharmacy-card overflow-hidden animate-slide-up"
            >
              {/* Medicine Header */}
              <div className="px-6 py-4 bg-gradient-to-l from-emerald-50/50 to-transparent border-b border-slate-100">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-emerald-100 rounded-xl flex items-center justify-center">
                    <Pill className="w-5 h-5 text-emerald-600" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-slate-800">
                      {medicineName}
                    </h3>
                    <p className="text-xs text-slate-400">
                      {medBatches.length} دفعة •{" "}
                      {medBatches.reduce((sum, b) => sum + (b.remaining || 0), 0)}{" "}
                      وحدة متبقية
                    </p>
                  </div>
                </div>
              </div>

              {/* Batches Table */}
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="text-xs text-slate-500 bg-slate-50/50">
                      <th className="py-3 px-4 text-right font-medium">
                        <div className="flex items-center gap-1">
                          <Hash className="w-3 h-3" />
                          رقم الدفعة
                        </div>
                      </th>
                      <th className="py-3 px-4 text-right font-medium">
                        <div className="flex items-center gap-1">
                          <Factory className="w-3 h-3" />
                          تاريخ التصنيع
                        </div>
                      </th>
                      <th className="py-3 px-4 text-right font-medium">
                        <div className="flex items-center gap-1">
                          <Calendar className="w-3 h-3" />
                          تاريخ الانتهاء
                        </div>
                      </th>
                      <th className="py-3 px-4 text-right font-medium">
                        <div className="flex items-center gap-1">
                          <Package className="w-3 h-3" />
                          الكمية
                        </div>
                      </th>
                      <th className="py-3 px-4 text-right font-medium">
                        <div className="flex items-center gap-1">
                          <DollarSign className="w-3 h-3" />
                          سعر الشراء
                        </div>
                      </th>
                      <th className="py-3 px-4 text-right font-medium">سعر البيع</th>
                      <th className="py-3 px-4 text-right font-medium">المورد</th>
                      <th className="py-3 px-4 text-center font-medium">الحالة</th>
                      <th className="py-3 px-4 text-center font-medium">الإجراءات</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50">
                    {medBatches.map((batch) => {
                      const daysLeft = batch.days_until_expiry ?? getDaysUntilExpiry(batch.expiry_date);
                      const statusConfig = getStatusConfig(batch.status);

                      return (
                        <tr
                          key={batch.id}
                          className={`transition-colors ${
                            batch.status === "expired"
                              ? "bg-red-50/30 hover:bg-red-50/50"
                              : batch.status === "expiring_soon"
                              ? "bg-amber-50/20 hover:bg-amber-50/40"
                              : "hover:bg-slate-50/50"
                          }`}
                        >
                          <td className="py-3 px-4">
                            <span className="batch-badge">
                              {batch.batch_number}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-sm text-slate-600">
                            {batch.manufacturing_date || "—"}
                          </td>
                          <td className="py-3 px-4">
                            <div className="flex items-center gap-2">
                              <span
                                className={`text-sm font-medium ${
                                  daysLeft <= 0
                                    ? "text-red-600"
                                    : daysLeft <= 90
                                    ? "text-amber-600"
                                    : "text-slate-600"
                                }`}
                              >
                                {batch.expiry_date?.split("T")[0] || batch.expiry_date}
                              </span>
                              {daysLeft > 0 && daysLeft <= 90 && (
                                <span className="text-[10px] font-bold text-amber-600 bg-amber-50 px-1.5 py-0.5 rounded">
                                  {daysLeft} يوم
                                </span>
                              )}
                              {daysLeft <= 0 && (
                                <span className="text-[10px] font-bold text-red-600 bg-red-50 px-1.5 py-0.5 rounded">
                                  منتهي
                                </span>
                              )}
                            </div>
                          </td>
                          <td className="py-3 px-4">
                            <div className="text-sm">
                              <span className="font-semibold text-slate-800">
                                {batch.remaining}
                              </span>
                              <span className="text-slate-400">
                                {" "}
                                / {batch.quantity}
                              </span>
                            </div>
                            <div className="w-full bg-slate-100 rounded-full h-1.5 mt-1">
                              <div
                                className="h-1.5 rounded-full transition-all"
                                style={{
                                  width: `${(batch.remaining / batch.quantity) * 100}%`,
                                  background:
                                    batch.remaining / batch.quantity > 0.5
                                      ? "#10b981"
                                      : batch.remaining / batch.quantity > 0.2
                                      ? "#f59e0b"
                                      : "#ef4444",
                                }}
                              />
                            </div>
                          </td>
                          <td className="py-3 px-4 text-sm text-slate-600">
                            {formatCurrency(batch.cost_price)}
                          </td>
                          <td className="py-3 px-4 text-sm font-semibold text-emerald-600">
                            {formatCurrency(batch.sell_price)}
                          </td>
                          <td className="py-3 px-4 text-sm text-slate-500">
                            {batch.supplier_name || "—"}
                          </td>
                          <td className="py-3 px-4 text-center">
                            <span
                              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold ${statusConfig.bg} ${statusConfig.text} border ${statusConfig.border}`}
                            >
                              <span className={`status-dot ${statusConfig.dot}`} />
                              {statusConfig.label}
                            </span>
                          </td>
                          <td className="py-3 px-4">
                            <div className="flex items-center justify-center gap-1">
                              <button
                                onClick={() => {
                                  setSelectedBatch(batch);
                                  setShowDamageForm(true);
                                }}
                                className="p-2 rounded-lg text-slate-400 hover:text-amber-600 hover:bg-amber-50 transition-colors cursor-pointer"
                                title="تسجيل تالف"
                              >
                                <AlertTriangle className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => handleOpenEditForm(batch)}
                                className="p-2 rounded-lg text-slate-400 hover:text-blue-600 hover:bg-blue-50 transition-colors cursor-pointer"
                                title="تعديل الدفعة"
                              >
                                <Pencil className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => handleDeleteBatch(batch.id)}
                                className="p-2 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                                title="حذف الدفعة"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add / Edit Batch Modal */}
      <Modal
        isOpen={showForm}
        onClose={() => {
          setShowForm(false);
          setEditingBatch(null);
          setFormData(emptyFormData);
        }}
        title={editingBatch ? "تعديل الدفعة" : "إضافة دفعة جديدة"}
        size="lg"
      >
        <form onSubmit={handleFormSubmit} className="space-y-5">
          {/* Section: Basic Info */}
          <div
            className="p-4 rounded-xl"
            style={{
              background: "linear-gradient(135deg, #f0fdfa, #ecfdf5)",
              border: "1px solid rgba(167,243,208,0.3)",
            }}
          >
            <p className="text-xs font-bold text-emerald-700 mb-3 flex items-center gap-2">
              <Pill className="w-3.5 h-3.5" />
              معلومات الدواء
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">
                  الدواء *
                </label>
                <select
                  value={formData.product_id}
                  onChange={(e) => handleFormChange("product_id", e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-emerald-200 focus:border-emerald-500 focus:outline-none bg-white"
                  required
                >
                  <option value="">اختر الدواء...</option>
                  {products.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} {p.strength ? `- ${p.strength}` : ""}
                    </option>
                  ))}
                </select>
              </div>
              <Input
                id="batch_number"
                label="رقم الدفعة *"
                placeholder="مثال: BT-2024-001"
                value={formData.batch_number}
                onChange={(e) =>
                  handleFormChange("batch_number", e.target.value)
                }
                required
              />
            </div>
          </div>

          {/* Section: Dates */}
          <div
            className="p-4 rounded-xl"
            style={{
              background: "linear-gradient(135deg, #f8fafc, #f1f5f9)",
              border: "1px solid rgba(226,232,240,0.5)",
            }}
          >
            <p className="text-xs font-bold text-slate-600 mb-3 flex items-center gap-2">
              <Calendar className="w-3.5 h-3.5" />
              التواريخ
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                id="manufacturing_date"
                label="تاريخ التصنيع"
                type="date"
                value={formData.manufacturing_date}
                onChange={(e) =>
                  handleFormChange("manufacturing_date", e.target.value)
                }
              />
              <Input
                id="expiry_date"
                label="تاريخ الانتهاء *"
                type="date"
                value={formData.expiry_date}
                onChange={(e) =>
                  handleFormChange("expiry_date", e.target.value)
                }
                required
              />
            </div>
          </div>

          {/* Section: Quantities & Prices */}
          <div
            className="p-4 rounded-xl"
            style={{
              background: "linear-gradient(135deg, #fffbeb, #fef3c7)",
              border: "1px solid rgba(253,230,138,0.4)",
            }}
          >
            <p className="text-xs font-bold text-amber-700 mb-3 flex items-center gap-2">
              <TrendingUp className="w-3.5 h-3.5" />
              الكميات والأسعار
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                id="quantity"
                label="الكمية الإجمالية *"
                type="number"
                placeholder="0"
                value={formData.quantity}
                onChange={(e) => handleFormChange("quantity", e.target.value)}
                required
              />
              <Input
                id="remaining"
                label="الكمية المتبقية"
                type="number"
                placeholder="اترك فارغاً لنفس الكمية"
                value={formData.remaining}
                onChange={(e) => handleFormChange("remaining", e.target.value)}
              />
              <Input
                id="cost_price"
                label="سعر الشراء (SDG) *"
                type="number"
                placeholder="0.00"
                value={formData.cost_price}
                onChange={(e) =>
                  handleFormChange("cost_price", e.target.value)
                }
                required
              />
              <Input
                id="sell_price"
                label="سعر البيع (SDG) *"
                type="number"
                placeholder="0.00"
                value={formData.sell_price}
                onChange={(e) =>
                  handleFormChange("sell_price", e.target.value)
                }
                required
              />
            </div>
          </div>

          {/* Supplier Dropdown */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              المورد
            </label>
            <select
              value={formData.supplier_id}
              onChange={(e) => handleFormChange("supplier_id", e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-emerald-200 focus:border-emerald-500 focus:outline-none bg-white"
            >
              <option value="">اختر المورد (اختياري)</option>
              {suppliers.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-2">
            <Button
              type="submit"
              loading={createMutation.isPending || updateMutation.isPending}
              className="flex-1 !bg-gradient-to-l !from-emerald-600 !to-teal-600 hover:!from-emerald-700 hover:!to-teal-700"
            >
              <Save className="w-4 h-4" />
              {editingBatch ? "حفظ التعديلات" : "إضافة الدفعة"}
            </Button>
            <Button
              type="button"
              variant="secondary"
              className="flex-1"
              onClick={() => {
                setShowForm(false);
                setEditingBatch(null);
                setFormData(emptyFormData);
              }}
            >
              إلغاء
            </Button>
          </div>
        </form>
      </Modal>

      {/* Damage Report Modal */}
      <Modal
        isOpen={showDamageForm}
        onClose={() => {
          setShowDamageForm(false);
          setSelectedBatch(null);
        }}
        title="تسجيل أدوية تالفة"
      >
        {selectedBatch && (
          <div className="space-y-4">
            <div className="p-4 bg-slate-50 rounded-xl">
              <p className="text-sm font-bold text-slate-800">
                {selectedBatch.medicine_name}
              </p>
              <p className="text-xs text-slate-400 mt-1">
                الدفعة: {selectedBatch.batch_number} • المتبقي:{" "}
                {selectedBatch.remaining} وحدة
              </p>
            </div>

            <Input
              id="damage-qty"
              label="الكمية التالفة *"
              type="number"
              placeholder="0"
              value={damageQty}
              onChange={(e) => setDamageQty(e.target.value)}
            />

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">
                سبب التلف
              </label>
              <textarea
                placeholder="وصف سبب التلف..."
                rows={2}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-emerald-200 focus:border-emerald-500 focus:outline-none bg-white resize-none"
                value={damageReason}
                onChange={(e) => setDamageReason(e.target.value)}
              />
            </div>

            <div className="flex gap-3 pt-2">
              <Button
                onClick={handleMarkDamaged}
                loading={damageMutation.isPending}
                className="flex-1 !bg-amber-500 hover:!bg-amber-600"
              >
                تسجيل التالف
              </Button>
              <Button
                variant="secondary"
                className="flex-1"
                onClick={() => {
                  setShowDamageForm(false);
                  setSelectedBatch(null);
                }}
              >
                إلغاء
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
