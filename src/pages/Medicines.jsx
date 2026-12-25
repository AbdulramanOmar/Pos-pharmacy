import { useState } from "react";
import {
  useProducts,
  useCreateProduct,
  useUpdateProduct,
  useDeleteProduct,
  useToggleAvailability,
} from "../hooks/useProducts";
import { useCategories } from "../hooks/useCategories";
import { useActiveIngredients, useCreateActiveIngredient } from "../hooks/useActiveIngredients";
import Card from "../components/ui/Card";
import Button from "../components/ui/Button";
import Modal from "../components/ui/Modal";
import Input from "../components/ui/Input";
import EmptyState from "../components/ui/EmptyState";
import ConfirmDialog from "../components/ui/ConfirmDialog";
import { TableSkeleton } from "../components/ui/Skeleton";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import toast from "react-hot-toast";
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  Pill,
  ToggleLeft,
  ToggleRight,
  ChevronLeft,
  ChevronRight,
  Barcode,
  Building2,
  FlaskConical,
  Layers,
  DollarSign,
  Package,
  ImagePlus,
} from "lucide-react";

const medicineSchema = z.object({
  name: z.string().min(1, "الاسم التجاري مطلوب"),
  active_ingredient_id: z.coerce.number().optional().nullable(),
  scientific_name: z.string().optional(),
  manufacturer: z.string().optional(),
  category_id: z.coerce.number().optional().nullable(),
  form: z.string().optional(),
  concentration: z.string().optional(),
  unit: z.string().optional(),
  barcode: z.string().optional(),
  price: z.coerce.number().min(0, "سعر الشراء يجب أن يكون صفر أو أكثر"),
  sell_price: z.coerce.number().min(0, "سعر البيع يجب أن يكون صفر أو أكثر"),
  min_stock: z.coerce.number().optional(),
  supplier: z.string().optional(),
  description: z.string().optional(),
  is_available: z.boolean().optional(),
});

const formatCurrency = (amount) => {
  return new Intl.NumberFormat("en-SD", {
    style: "currency",
    currency: "SDG",
    minimumFractionDigits: 2,
  }).format(amount);
};

const MEDICINE_FORMS = [
  { value: "tablet", label: "أقراص - Tablet" },
  { value: "capsule", label: "كبسولات - Capsule" },
  { value: "syrup", label: "شراب - Syrup" },
  { value: "injection", label: "حقن - Injection" },
  { value: "cream", label: "كريم - Cream" },
  { value: "ointment", label: "مرهم - Ointment" },
  { value: "drops", label: "قطرة - Drops" },
  { value: "inhaler", label: "بخاخ - Inhaler" },
  { value: "suppository", label: "تحاميل - Suppository" },
  { value: "powder", label: "بودرة - Powder" },
  { value: "suspension", label: "معلق - Suspension" },
  { value: "gel", label: "جل - Gel" },
];

export default function Medicines() {
  const [filters, setFilters] = useState({
    search: "",
    category_id: "",
    page: 1,
  });
  const [showForm, setShowForm] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const { data, isLoading } = useProducts(filters);
  const products = data?.data || [];
  const pagination = data?.pagination;

  const { data: categoriesData } = useCategories();
  const categories = categoriesData?.data || [];

  const { data: ingredientsData } = useActiveIngredients();
  const activeIngredients = ingredientsData?.data || [];
  const createIngredientMutation = useCreateActiveIngredient();
  const [isCreatingIngredient, setIsCreatingIngredient] = useState(false);
  const [newIngredientName, setNewIngredientName] = useState("");

  const createMutation = useCreateProduct();
  const updateMutation = useUpdateProduct();
  const deleteMutation = useDeleteProduct();
  const toggleMutation = useToggleAvailability();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(medicineSchema),
  });

  const openCreateForm = () => {
    setEditingProduct(null);
    setIsCreatingIngredient(false);
    setNewIngredientName("");
    reset({
      name: "",
      active_ingredient_id: "",
      scientific_name: "",
      manufacturer: "",
      category_id: "",
      form: "",
      concentration: "",
      unit: "",
      barcode: "",
      price: "",
      sell_price: "",
      min_stock: "",
      supplier: "",
      description: "",
      is_available: true,
    });
    setShowForm(true);
  };

  const openEditForm = (product) => {
    setEditingProduct(product);
    setIsCreatingIngredient(false);
    setNewIngredientName("");
    reset({
      name: product.name,
      active_ingredient_id: product.active_ingredient_id || "",
      scientific_name: product.scientific_name || "",
      manufacturer: product.manufacturer || "",
      category_id: product.category_id || "",
      form: product.form || "",
      concentration: product.concentration || "",
      unit: product.unit || "",
      barcode: product.barcode || "",
      price: parseFloat(product.price),
      sell_price: parseFloat(product.sell_price || product.price),
      min_stock: product.min_stock || "",
      supplier: product.supplier || "",
      description: product.description || "",
      is_available: product.is_available,
    });
    setShowForm(true);
  };

  const onSubmit = async (formData) => {
    const payload = {
      ...formData,
      category_id: formData.category_id ? parseInt(formData.category_id) : null,
      active_ingredient_id: formData.active_ingredient_id ? parseInt(formData.active_ingredient_id) : null,
    };

    try {
      if (editingProduct) {
        await updateMutation.mutateAsync({
          id: editingProduct.id,
          data: payload,
        });
        toast.success("تم تحديث الدواء بنجاح");
      } else {
        await createMutation.mutateAsync(payload);
        toast.success("تم إضافة الدواء بنجاح");
      }
      setShowForm(false);
    } catch (error) {
      toast.error(error.response?.data?.message || "حدث خطأ");
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteMutation.mutateAsync(deleteTarget.id);
      toast.success("تم حذف الدواء بنجاح");
      setDeleteTarget(null);
    } catch (error) {
      toast.error(error.response?.data?.message || "حدث خطأ في الحذف");
    }
  };

  const handleToggle = async (id) => {
    try {
      const result = await toggleMutation.mutateAsync(id);
      toast.success(result.message);
    } catch (error) {
      toast.error(error.response?.data?.message || "حدث خطأ");
    }
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex gap-3 flex-1">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="بحث عن دواء (اسم تجاري، علمي، باركود)..."
              value={filters.search}
              onChange={(e) =>
                setFilters((p) => ({ ...p, search: e.target.value, page: 1 }))
              }
              className="w-full pr-10 pl-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-emerald-200 focus:border-emerald-500 focus:outline-none bg-white"
            />
          </div>
          <select
            value={filters.category_id}
            onChange={(e) =>
              setFilters((p) => ({
                ...p,
                category_id: e.target.value,
                page: 1,
              }))
            }
            className="px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-emerald-200 focus:border-emerald-500 focus:outline-none bg-white cursor-pointer"
          >
            <option value="">كل الفئات الدوائية</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name}
              </option>
            ))}
          </select>
        </div>
        <Button onClick={openCreateForm} className="!bg-gradient-to-l !from-emerald-600 !to-teal-600 hover:!from-emerald-700 hover:!to-teal-700">
          <Plus className="w-4 h-4" />
          إضافة دواء
        </Button>
      </div>

      {/* Table */}
      <div className="pharmacy-card">
        {isLoading ? (
          <div className="p-6">
            <TableSkeleton rows={6} cols={6} />
          </div>
        ) : products.length === 0 ? (
          <div className="py-12">
            <EmptyState
              icon={Pill}
              title="لا توجد أدوية"
              description="أضف أدوية جديدة لبدء إدارة مخزون الصيدلية"
              action={
                <Button onClick={openCreateForm} className="!bg-gradient-to-l !from-emerald-600 !to-teal-600">
                  <Plus className="w-4 h-4" /> إضافة دواء
                </Button>
              }
            />
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="text-xs text-slate-500 bg-slate-50/80">
                    <th className="py-3.5 px-4 text-right font-medium">الدواء</th>
                    <th className="py-3.5 px-4 text-right font-medium">المادة الفعالة</th>
                    <th className="py-3.5 px-4 text-right font-medium">الشركة</th>
                    <th className="py-3.5 px-4 text-right font-medium">الشكل</th>
                    <th className="py-3.5 px-4 text-right font-medium">الفئة</th>
                    <th className="py-3.5 px-4 text-right font-medium">سعر الشراء</th>
                    <th className="py-3.5 px-4 text-right font-medium">سعر البيع</th>
                    <th className="py-3.5 px-4 text-center font-medium">الحالة</th>
                    <th className="py-3.5 px-4 text-center font-medium">الإجراءات</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {products.map((product) => (
                    <tr
                      key={product.id}
                      className="hover:bg-slate-50/50 transition-colors"
                    >
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-emerald-50 rounded-xl flex items-center justify-center flex-shrink-0">
                            <Pill className="w-5 h-5 text-emerald-600" />
                          </div>
                          <div>
                            <p className="text-sm font-semibold text-slate-800">
                              {product.name}
                            </p>
                            {product.description && (
                              <p className="text-xs text-slate-400 mt-0.5 line-clamp-1">
                                {product.description}
                              </p>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 px-4">
                        {product.active_ingredient_name || product.generic_name ? (
                          <span className="inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200">
                            🧪 {product.active_ingredient_name || product.generic_name}
                          </span>
                        ) : (
                          <span className="text-xs text-slate-400">—</span>
                        )}
                      </td>
                      <td className="py-3.5 px-4">
                        {product.manufacturer ? (
                          <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-blue-50 text-blue-700 border border-blue-100">
                            {product.manufacturer}
                          </span>
                        ) : (
                          <span className="text-xs text-slate-400">—</span>
                        )}
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-medium bg-teal-50 text-teal-700 border border-teal-200">
                          {product.form || "—"}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-sm text-slate-500">
                        {product.category_name || "—"}
                      </td>
                      <td className="py-3.5 px-4 text-sm font-medium text-slate-600">
                        {formatCurrency(product.price)}
                      </td>
                      <td className="py-3.5 px-4 text-sm font-semibold text-emerald-600">
                        {formatCurrency(product.sell_price || product.price)}
                      </td>
                      <td className="py-3.5 px-4 text-center">
                        <button
                          onClick={() => handleToggle(product.id)}
                          className="cursor-pointer"
                          title={
                            product.is_available
                              ? "إيقاف التوفر"
                              : "تفعيل التوفر"
                          }
                        >
                          {product.is_available ? (
                            <ToggleRight className="w-7 h-7 text-emerald-500" />
                          ) : (
                            <ToggleLeft className="w-7 h-7 text-slate-300" />
                          )}
                        </button>
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="flex items-center justify-center gap-1">
                          <button
                            onClick={() => openEditForm(product)}
                            className="p-2 rounded-lg text-slate-400 hover:text-blue-600 hover:bg-blue-50 transition-colors cursor-pointer"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => setDeleteTarget(product)}
                            className="p-2 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {pagination && pagination.totalPages > 1 && (
              <div className="flex items-center justify-between px-4 py-3 border-t border-slate-100">
                <p className="text-xs text-slate-500">
                  عرض {products.length} من {pagination.total}
                </p>
                <div className="flex items-center gap-1">
                  <button
                    onClick={() =>
                      setFilters((p) => ({
                        ...p,
                        page: Math.max(1, p.page - 1),
                      }))
                    }
                    disabled={pagination.page <= 1}
                    className="p-1.5 rounded-lg hover:bg-slate-100 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                  <span className="text-sm font-medium text-slate-700 px-3">
                    {pagination.page} / {pagination.totalPages}
                  </span>
                  <button
                    onClick={() =>
                      setFilters((p) => ({
                        ...p,
                        page: Math.min(pagination.totalPages, p.page + 1),
                      }))
                    }
                    disabled={pagination.page >= pagination.totalPages}
                    className="p-1.5 rounded-lg hover:bg-slate-100 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* Medicine Form Modal */}
      <Modal
        isOpen={showForm}
        onClose={() => setShowForm(false)}
        title={editingProduct ? "تعديل بيانات الدواء" : "إضافة دواء جديد"}
        size="xl"
      >
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          {/* Section: Basic Info */}
          <div className="pb-3 border-b border-slate-100">
            <h4 className="text-sm font-bold text-slate-700 flex items-center gap-2">
              <Pill className="w-4 h-4 text-emerald-500" />
              المعلومات الأساسية
            </h4>
          </div>
          <div className="medicine-form-grid">
            <Input
              id="medicine-name"
              label="الاسم التجاري *"
              placeholder="مثال: Panadol Extra"
              error={errors.name?.message}
              {...register("name")}
            />
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-sm font-medium text-slate-700">
                  المادة الفعالة
                </label>
                <button
                  type="button"
                  onClick={() => setIsCreatingIngredient(!isCreatingIngredient)}
                  className="text-xs text-emerald-600 hover:text-emerald-700 font-semibold cursor-pointer"
                >
                  {isCreatingIngredient ? "إلغاء" : "+ مادة فعالة جديدة"}
                </button>
              </div>
              {isCreatingIngredient ? (
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newIngredientName}
                    onChange={(e) => setNewIngredientName(e.target.value)}
                    placeholder="اسم المادة الفعالة..."
                    className="flex-1 px-3 py-2 rounded-xl border border-emerald-300 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-200 bg-white"
                  />
                  <Button
                    type="button"
                    size="sm"
                    loading={createIngredientMutation.isPending}
                    className="!bg-emerald-600 !text-white hover:!bg-emerald-700 whitespace-nowrap"
                    onClick={async () => {
                      if (!newIngredientName.trim()) {
                        toast.error("يرجى كتابة اسم المادة الفعالة");
                        return;
                      }
                      try {
                        const res = await createIngredientMutation.mutateAsync({ name: newIngredientName.trim() });
                        toast.success("تمت إضافة المادة الفعالة بنجاح");
                        reset((prev) => ({ ...prev, active_ingredient_id: res.data.id }));
                        setNewIngredientName("");
                        setIsCreatingIngredient(false);
                      } catch (err) {
                        toast.error(err.response?.data?.message || "فشلت إضافة المادة الفعالة");
                      }
                    }}
                  >
                    حفظ
                  </Button>
                </div>
              ) : (
                <select
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-emerald-200 focus:border-emerald-500 focus:outline-none bg-white cursor-pointer"
                  {...register("active_ingredient_id")}
                >
                  <option value="">اختر المادة الفعالة...</option>
                  {activeIngredients.map((ai) => (
                    <option key={ai.id} value={ai.id}>
                      {ai.name}
                    </option>
                  ))}
                </select>
              )}
            </div>
          </div>

          <div className="medicine-form-grid">
            <Input
              id="medicine-manufacturer"
              label="الشركة المصنعة"
              placeholder="مثال: GSK / Spimaco / Julphar"
              {...register("manufacturer")}
            />
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">
                الفئة الدوائية
              </label>
              <select
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-emerald-200 focus:border-emerald-500 focus:outline-none bg-white cursor-pointer"
                {...register("category_id")}
              >
                <option value="">بدون فئة</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="medicine-form-grid">
            <Input
              id="medicine-scientific-name"
              label="الاسم العلمي (اختياري)"
              placeholder="مثال: Paracetamol"
              {...register("scientific_name")}
            />
          </div>

          {/* Section: Form & Dosage */}
          <div className="pb-3 border-b border-slate-100 pt-2">
            <h4 className="text-sm font-bold text-slate-700 flex items-center gap-2">
              <FlaskConical className="w-4 h-4 text-teal-500" />
              الشكل الدوائي والجرعة
            </h4>
          </div>
          <div className="medicine-form-grid">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">
                الشكل الدوائي
              </label>
              <select
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-emerald-200 focus:border-emerald-500 focus:outline-none bg-white cursor-pointer"
                {...register("form")}
              >
                <option value="">اختر الشكل</option>
                {MEDICINE_FORMS.map((f) => (
                  <option key={f.value} value={f.value}>
                    {f.label}
                  </option>
                ))}
              </select>
            </div>
            <Input
              id="medicine-concentration"
              label="التركيز"
              placeholder="مثال: 500mg"
              {...register("concentration")}
            />
          </div>

          <div className="medicine-form-grid">
            <Input
              id="medicine-unit"
              label="الوحدة"
              placeholder="مثال: علبة / شريط / قارورة"
              {...register("unit")}
            />
            <div className="relative">
              <Input
                id="medicine-barcode"
                label="الباركود"
                placeholder="مثال: 6281100530503"
                {...register("barcode")}
              />
            </div>
          </div>

          {/* Section: Pricing */}
          <div className="pb-3 border-b border-slate-100 pt-2">
            <h4 className="text-sm font-bold text-slate-700 flex items-center gap-2">
              <DollarSign className="w-4 h-4 text-indigo-500" />
              التسعير والمخزون
            </h4>
          </div>
          <div className="medicine-form-grid">
            <Input
              id="medicine-price"
              label="سعر الشراء *"
              type="number"
              step="0.01"
              placeholder="0.00"
              error={errors.price?.message}
              {...register("price")}
            />
            <Input
              id="medicine-sell-price"
              label="سعر البيع *"
              type="number"
              step="0.01"
              placeholder="0.00"
              error={errors.sell_price?.message}
              {...register("sell_price")}
            />
          </div>

          <div className="medicine-form-grid">
            <Input
              id="medicine-min-stock"
              label="الحد الأدنى للمخزون"
              type="number"
              placeholder="10"
              {...register("min_stock")}
            />
            <Input
              id="medicine-supplier"
              label="المورد"
              placeholder="اسم المورد"
              {...register("supplier")}
            />
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              ملاحظات (اختياري)
            </label>
            <textarea
              placeholder="ملاحظات إضافية عن الدواء..."
              rows={2}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-emerald-200 focus:border-emerald-500 focus:outline-none bg-white resize-none"
              {...register("description")}
            />
          </div>

          {/* Image upload area */}
          <div className="border-2 border-dashed border-slate-200 rounded-xl p-6 flex flex-col items-center justify-center gap-2 hover:border-emerald-300 transition-colors cursor-pointer">
            <ImagePlus className="w-8 h-8 text-slate-300" />
            <p className="text-sm text-slate-400">صورة الدواء (اختياري)</p>
            <p className="text-xs text-slate-300">اسحب الصورة هنا أو انقر للتحميل</p>
          </div>

          <div className="flex gap-3 pt-2">
            <Button
              type="submit"
              className="flex-1 !bg-gradient-to-l !from-emerald-600 !to-teal-600 hover:!from-emerald-700 hover:!to-teal-700"
              loading={createMutation.isPending || updateMutation.isPending}
            >
              {editingProduct ? "تحديث الدواء" : "إضافة الدواء"}
            </Button>
            <Button
              type="button"
              variant="secondary"
              className="flex-1"
              onClick={() => setShowForm(false)}
            >
              إلغاء
            </Button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirm */}
      <ConfirmDialog
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="حذف الدواء"
        message={
          <>
            هل أنت متأكد من حذف{" "}
            <span className="font-bold text-slate-800">
              "{deleteTarget?.name}"
            </span>
            ؟ هذا الإجراء لا يمكن التراجع عنه.
          </>
        }
        loading={deleteMutation.isPending}
      />
    </div>
  );
}
