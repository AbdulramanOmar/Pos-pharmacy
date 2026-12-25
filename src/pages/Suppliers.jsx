import { useState } from "react";
import {
  useSuppliers,
  useCreateSupplier,
  useUpdateSupplier,
  useDeleteSupplier,
} from "../hooks/useSuppliers";
import Button from "../components/ui/Button";
import Modal from "../components/ui/Modal";
import Input from "../components/ui/Input";
import EmptyState from "../components/ui/EmptyState";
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
  Truck,
  Phone,
  Mail,
  MapPin,
  Building2,
  Boxes,
  X,
} from "lucide-react";

const supplierSchema = z.object({
  name: z.string().min(1, "اسم المورد مطلوب"),
  contact_person: z.string().optional(),
  phone: z.string().optional(),
  email: z.string().optional(),
  address: z.string().optional(),
  notes: z.string().optional(),
});

export default function Suppliers() {
  const [showForm, setShowForm] = useState(false);
  const [editingSupplier, setEditingSupplier] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");

  // API hooks — connected to real backend
  const { data: suppliersData, isLoading } = useSuppliers({ search: searchTerm || undefined });
  const suppliers = suppliersData?.data || [];

  const createMutation = useCreateSupplier();
  const updateMutation = useUpdateSupplier();
  const deleteMutation = useDeleteSupplier();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(supplierSchema),
  });

  const openCreateForm = () => {
    setEditingSupplier(null);
    reset({
      name: "",
      contact_person: "",
      phone: "",
      email: "",
      address: "",
      notes: "",
    });
    setShowForm(true);
  };

  const openEditForm = (supplier) => {
    setEditingSupplier(supplier);
    reset({
      name: supplier.name,
      contact_person: supplier.contact_person || "",
      phone: supplier.phone || "",
      email: supplier.email || "",
      address: supplier.address || "",
      notes: supplier.notes || "",
    });
    setShowForm(true);
  };

  const onSubmit = async (formData) => {
    try {
      if (editingSupplier) {
        await updateMutation.mutateAsync({
          id: editingSupplier.id,
          data: formData,
        });
        toast.success("تم تحديث بيانات المورد بنجاح");
      } else {
        await createMutation.mutateAsync(formData);
        toast.success("تم إضافة المورد بنجاح");
      }
      setShowForm(false);
    } catch (error) {
      toast.error(
        error.response?.data?.message || "حدث خطأ في حفظ بيانات المورد"
      );
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("هل أنت متأكد من حذف هذا المورد؟")) return;
    try {
      await deleteMutation.mutateAsync(id);
      toast.success("تم حذف المورد بنجاح");
    } catch (error) {
      toast.error(
        error.response?.data?.message || "حدث خطأ في حذف المورد"
      );
    }
  };

  if (isLoading) {
    return <TableSkeleton rows={6} cols={4} />;
  }

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="بحث عن مورد..."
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
        <Button
          onClick={openCreateForm}
          className="!bg-gradient-to-l !from-emerald-600 !to-teal-600 hover:!from-emerald-700 hover:!to-teal-700"
        >
          <Plus className="w-4 h-4" />
          إضافة مورد
        </Button>
      </div>

      {/* Supplier Cards Grid */}
      {suppliers.length === 0 ? (
        <div className="pharmacy-card py-12">
          <EmptyState
            icon={Truck}
            title="لا يوجد موردين"
            description="أضف موردين جدد لإدارة عمليات التوريد"
            action={
              <Button
                onClick={openCreateForm}
                className="!bg-gradient-to-l !from-emerald-600 !to-teal-600"
              >
                <Plus className="w-4 h-4" /> إضافة مورد
              </Button>
            }
          />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {suppliers.map((supplier, index) => (
            <div
              key={supplier.id}
              className="pharmacy-card p-5 animate-slide-up"
              style={{ animationDelay: `${index * 60}ms` }}
            >
              {/* Supplier Header */}
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-gradient-to-br from-indigo-100 to-purple-100 rounded-2xl flex items-center justify-center">
                    <Building2 className="w-6 h-6 text-indigo-600" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-slate-800">
                      {supplier.name}
                    </h3>
                    {supplier.contact_person && (
                      <p className="text-xs text-slate-400">
                        {supplier.contact_person}
                      </p>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => openEditForm(supplier)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-blue-600 hover:bg-blue-50 transition-colors cursor-pointer"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => handleDelete(supplier.id)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Contact Info */}
              <div className="space-y-2 mb-4">
                {supplier.phone && (
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <Phone className="w-3.5 h-3.5 text-emerald-500" />
                    <span style={{ direction: "ltr" }}>{supplier.phone}</span>
                  </div>
                )}
                {supplier.email && (
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <Mail className="w-3.5 h-3.5 text-blue-500" />
                    <span>{supplier.email}</span>
                  </div>
                )}
                {supplier.address && (
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <MapPin className="w-3.5 h-3.5 text-rose-500" />
                    <span>{supplier.address}</span>
                  </div>
                )}
              </div>

              {/* Stats from API */}
              <div className="grid grid-cols-2 gap-3 pt-3 border-t border-slate-100">
                <div className="text-center p-2 bg-slate-50 rounded-xl">
                  <p className="text-lg font-bold text-indigo-600">
                    {supplier.batch_count || 0}
                  </p>
                  <p className="text-xs text-slate-400">عدد الدفعات</p>
                </div>
                <div className="text-center p-2 bg-slate-50 rounded-xl">
                  <p className="text-lg font-bold text-emerald-600">
                    {supplier.total_items || 0}
                  </p>
                  <p className="text-xs text-slate-400">إجمالي الوحدات</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Supplier Form Modal */}
      <Modal
        isOpen={showForm}
        onClose={() => setShowForm(false)}
        title={editingSupplier ? "تعديل بيانات المورد" : "إضافة مورد جديد"}
        size="lg"
      >
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <Input
            id="supplier-name"
            label="اسم المورد / الشركة *"
            placeholder="مثال: شركة فارما الدولية"
            error={errors.name?.message}
            {...register("name")}
          />

          <div className="medicine-form-grid">
            <Input
              id="supplier-contact"
              label="مسؤول التواصل"
              placeholder="اسم الشخص المسؤول"
              {...register("contact_person")}
            />
            <Input
              id="supplier-phone"
              label="رقم الهاتف"
              placeholder="+249XXXXXXXXX"
              {...register("phone")}
            />
          </div>

          <Input
            id="supplier-email"
            label="البريد الإلكتروني"
            type="email"
            placeholder="info@company.com"
            {...register("email")}
          />

          <Input
            id="supplier-address"
            label="العنوان"
            placeholder="المدينة - الحي - الشارع"
            {...register("address")}
          />

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              ملاحظات
            </label>
            <textarea
              placeholder="ملاحظات إضافية..."
              rows={2}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-emerald-200 focus:border-emerald-500 focus:outline-none bg-white resize-none"
              {...register("notes")}
            />
          </div>

          <div className="flex gap-3 pt-2">
            <Button
              type="submit"
              loading={createMutation.isPending || updateMutation.isPending}
              className="flex-1 !bg-gradient-to-l !from-emerald-600 !to-teal-600 hover:!from-emerald-700 hover:!to-teal-700"
            >
              {editingSupplier ? "تحديث المورد" : "إضافة المورد"}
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
    </div>
  );
}
