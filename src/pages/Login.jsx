import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Mail, Lock, Eye, EyeOff, ArrowLeft, TrendingUp, ShieldCheck, Boxes } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { PharmlyLogo } from "../components/layout/Sidebar";
import Button from "../components/ui/Button";
import toast from "react-hot-toast";

const loginSchema = z.object({
  email: z
    .string()
    .min(1, "البريد الإلكتروني مطلوب")
    .email("البريد الإلكتروني غير صالح"),
  password: z.string().min(1, "كلمة المرور مطلوبة"),
});

export default function Login() {
  const { login } = useAuth();
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      await login(data.email, data.password);
      toast.success("تم تسجيل الدخول بنجاح");
    } catch (error) {
      toast.error(error.response?.data?.message || "حدث خطأ في تسجيل الدخول");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F6F8F7] flex items-center justify-center p-4 lg:p-8">
      <div className="w-full max-w-5xl bg-white rounded-[30px] border border-[#E8ECEA] shadow-[0_24px_60px_-24px_rgba(11,43,38,0.18)] overflow-hidden grid grid-cols-1 lg:grid-cols-12 animate-scale-in">
        {/* Form Side */}
        <div className="lg:col-span-6 p-8 sm:p-12 flex flex-col justify-center">
          <div className="flex items-center gap-3 mb-8">
            <PharmlyLogo size="lg" />
            <div>
              <h1 className="text-xl font-extrabold text-[#0B2B26]">Pharmly</h1>
              <p className="text-xs text-[#6E7F7B] font-medium">
                منصة إدارة الصيدليات الذكية
              </p>
            </div>
          </div>

          <div className="mb-7">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0B2B26] tracking-tight">
              مرحباً بعودتك
            </h2>
            <p className="text-sm text-[#6E7F7B] mt-1.5">
              سجّل الدخول لمتابعة المبيعات والمخزون وإصدار الفواتير
            </p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <label
                htmlFor="login-email"
                className="block text-sm font-semibold text-[#0B2B26] mb-1.5"
              >
                البريد الإلكتروني
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 right-0 flex items-center pr-3.5 pointer-events-none">
                  <Mail className="w-4 h-4 text-[#7F918D]" />
                </div>
                <input
                  id="login-email"
                  type="email"
                  placeholder="admin@pharmacy.com"
                  className={`w-full pr-10 pl-4 py-3 rounded-xl border text-sm transition-all duration-200 ${
                    errors.email
                      ? "border-red-400 focus:ring-2 focus:ring-red-200 focus:border-red-500"
                      : "border-[#DCE3E0] focus:ring-2 focus:ring-[#D6F865]/70 focus:border-[#0F3D34]"
                  } bg-[#FAFBFB] focus:bg-white text-[#0B2B26] placeholder:text-[#96A7A3] focus:outline-none`}
                  {...register("email")}
                />
              </div>
              {errors.email && (
                <p className="mt-1 text-xs text-red-500 font-medium">
                  {errors.email.message}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="login-password"
                className="block text-sm font-semibold text-[#0B2B26] mb-1.5"
              >
                كلمة المرور
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 right-0 flex items-center pr-3.5 pointer-events-none">
                  <Lock className="w-4 h-4 text-[#7F918D]" />
                </div>
                <input
                  id="login-password"
                  type={showPassword ? "text" : "password"}
                  placeholder="••••••••"
                  className={`w-full pr-10 pl-12 py-3 rounded-xl border text-sm transition-all duration-200 ${
                    errors.password
                      ? "border-red-400 focus:ring-2 focus:ring-red-200 focus:border-red-500"
                      : "border-[#DCE3E0] focus:ring-2 focus:ring-[#D6F865]/70 focus:border-[#0F3D34]"
                  } bg-[#FAFBFB] focus:bg-white text-[#0B2B26] placeholder:text-[#96A7A3] focus:outline-none`}
                  {...register("password")}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-[#7F918D] hover:text-[#0B2B26] cursor-pointer"
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
              {errors.password && (
                <p className="mt-1 text-xs text-red-500 font-medium">
                  {errors.password.message}
                </p>
              )}
            </div>

            <Button
              type="submit"
              loading={loading}
              size="lg"
              className="w-full py-3.5 mt-2 rounded-xl text-sm font-bold"
            >
              <span>تسجيل الدخول</span>
              <ArrowLeft className="w-4 h-4" />
            </Button>
          </form>

          <div className="mt-6 p-3.5 bg-[#F4F7F5] rounded-2xl border border-[#E5ECE8] flex items-center justify-between gap-2">
            <span className="text-xs text-[#4F635E] font-semibold">
              حساب تجريبي:
            </span>
            <span className="text-xs text-[#0B2B26] font-mono font-bold" dir="ltr">
              admin@pharmacy.com / admin123
            </span>
          </div>
        </div>

        {/* Brand Showcase Side */}
        <div className="hidden lg:flex lg:col-span-6 hero-kpi-card !rounded-none p-10 flex-col justify-between relative">
          <div className="absolute -bottom-24 -left-24 w-72 h-72 rounded-full bg-[#D6F865]/10 blur-3xl pointer-events-none" />

          <div className="flex items-center justify-between">
            <span className="px-3 py-1 rounded-full bg-[#D6F865]/15 border border-[#D6F865]/30 text-[#D6F865] text-xs font-bold">
              إصدار الصيدليات المتكامل
            </span>
            <ShieldCheck className="w-5 h-5 text-[#D6F865]" />
          </div>

          {/* Visual Preview Card Motif */}
          <div className="my-8 space-y-4">
            <div className="rounded-2xl bg-white/[0.07] border border-white/[0.1] backdrop-blur-md p-5">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <p className="text-xs text-[#9EB6B1]">ملخص الأداء الفوري</p>
                  <p className="text-xl font-extrabold text-white mt-0.5">
                    تحكم كامل بالمبيعات والصلاحية
                  </p>
                </div>
                <div className="w-10 h-10 rounded-xl bg-[#D6F865] text-[#0B2B26] flex items-center justify-center">
                  <TrendingUp className="w-5 h-5" />
                </div>
              </div>

              {/* Mini Pill Bar Graphic */}
              <div className="flex items-end gap-2.5 h-24 pt-2">
                {[42, 68, 50, 82, 100, 72, 60].map((h, i) => (
                  <div
                    key={i}
                    className="flex-1 h-full rounded-full bg-white/[0.06] flex items-end p-0.5"
                  >
                    <div
                      className={`w-full rounded-full ${
                        i === 4 ? "bar-striped-lime" : "bg-[#D6F865]/80"
                      }`}
                      style={{ height: `${h}%` }}
                    />
                  </div>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-2xl bg-white/[0.06] border border-white/[0.08] p-4">
                <Boxes className="w-5 h-5 text-[#D6F865] mb-2" />
                <p className="text-xs font-bold text-white">تتبع الدفعات</p>
                <p className="text-[11px] text-[#9EB6B1] mt-0.5">
                  صرف تلقائي حسب أقرب صلاحية FEFO
                </p>
              </div>
              <div className="rounded-2xl bg-white/[0.06] border border-white/[0.08] p-4">
                <ShieldCheck className="w-5 h-5 text-[#D6F865] mb-2" />
                <p className="text-xs font-bold text-white">كاشير فائق السرعة</p>
                <p className="text-[11px] text-[#9EB6B1] mt-0.5">
                  دعم الباركود والطباعة الحرارية
                </p>
              </div>
            </div>
          </div>

          <p className="text-xs text-[#8EA9A4]">
            © {new Date().getFullYear()} Pharmly POS — تصميم مخصص لإدارة الصيدليات باحترافية.
          </p>
        </div>
      </div>
    </div>
  );
}
