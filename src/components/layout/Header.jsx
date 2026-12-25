import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  Menu,
  Bell,
  Search,
  ChevronDown,
  AlertTriangle,
  LogOut,
  Monitor,
  Printer,
  ArrowUpLeft,
  Pill,
  X,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { useExpiringBatches } from "../../hooks/useBatches";
import { useProducts } from "../../hooks/useProducts";

const QUICK_ROUTES = [
  { label: "لوحة التحكم", path: "/dashboard", roles: ["admin", "sales"] },
  { label: "نقاط البيع", path: "/pos", roles: ["admin", "sales", "cashier"] },
  { label: "الفواتير", path: "/orders", roles: ["admin", "sales", "cashier"] },
  { label: "الأدوية", path: "/medicines", roles: ["admin"] },
  { label: "الدفعات والصلاحية", path: "/batches", roles: ["admin"] },
  { label: "تنبيهات الصلاحية", path: "/expiry-alerts", roles: ["admin"] },
  { label: "التقارير", path: "/reports", roles: ["admin", "sales"] },
  { label: "الموردين", path: "/suppliers", roles: ["admin"] },
];

export default function Header({ title, subtitle, onMenuClick }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState("");
  const [showSearchDropdown, setShowSearchDropdown] = useState(false);
  const [showAlerts, setShowAlerts] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);

  const searchRef = useRef(null);
  const alertsRef = useRef(null);
  const profileRef = useRef(null);

  const isAdmin = user?.role === "admin";
  const { data: expiryData } = useExpiringBatches(90, { enabled: isAdmin });
  const expiryRows = Array.isArray(expiryData)
    ? expiryData
    : Array.isArray(expiryData?.data)
    ? expiryData.data
    : [];

  const { data: productsData } = useProducts(
    { search: searchQuery.trim(), limit: 5 },
    { enabled: searchQuery.trim().length >= 2 }
  );
  const matchedProducts = productsData?.data || [];

  const matchedRoutes = QUICK_ROUTES.filter(
    (r) =>
      (!r.roles || r.roles.includes(user?.role || "cashier")) &&
      (!searchQuery.trim() || r.label.includes(searchQuery.trim()))
  ).slice(0, 4);

  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (searchRef.current && !searchRef.current.contains(e.target)) {
        setShowSearchDropdown(false);
      }
      if (alertsRef.current && !alertsRef.current.contains(e.target)) {
        setShowAlerts(false);
      }
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setShowProfileMenu(false);
      }
    };
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  const getRoleHandle = (role) => {
    switch (role) {
      case "admin":
        return "@pharmacy.admin";
      case "sales":
        return "@pharmacy.sales";
      case "cashier":
        return "@pharmacy.cashier";
      default:
        return "@staff";
    }
  };

  return (
    <header className="sticky top-0 z-30 bg-[#F6F8F7]/90 backdrop-blur-md">
      <div className="flex items-center justify-between gap-4 px-4 lg:px-7 py-4">
        {/* Title & Mobile Menu */}
        <div className="flex items-center gap-3 min-w-0">
          <button
            onClick={onMenuClick}
            className="lg:hidden w-10 h-10 rounded-full bg-white border border-[#E6ECE9] flex items-center justify-center text-[#0B2B26] hover:bg-[#EEF2F0] transition-colors cursor-pointer flex-shrink-0"
            aria-label="فتح القائمة"
          >
            <Menu className="w-5 h-5" />
          </button>
          <div className="min-w-0">
            <h1 className="text-lg lg:text-[22px] font-extrabold text-[#0B2B26] truncate leading-tight">
              {title}
            </h1>
            {subtitle && (
              <p className="hidden sm:block text-xs text-[#6E7F7B] font-medium mt-0.5 truncate">
                {subtitle}
              </p>
            )}
          </div>
        </div>

        {/* Search + Notifications + User Pill */}
        <div className="flex items-center gap-2.5 lg:gap-3">
          {/* Pill Global Search */}
          <div ref={searchRef} className="relative hidden md:block">
            <div className="relative">
              <Search className="w-4 h-4 text-[#7F918D] absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onFocus={() => setShowSearchDropdown(true)}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setShowSearchDropdown(true);
                }}
                placeholder="بحث عن دواء أو صفحة..."
                className="w-56 xl:w-72 pr-10 pl-8 py-2.5 rounded-full bg-white border border-[#E6ECE9] text-xs font-medium text-[#0B2B26] placeholder:text-[#8A9B97] shadow-[0_2px_8px_rgba(11,43,38,0.03)] focus:outline-none focus:border-[#0F3D34] focus:ring-2 focus:ring-[#D6F865]/50 transition-all"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery("")}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-[#8A9B97] hover:text-[#0B2B26] cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {showSearchDropdown && (
              <div className="absolute left-0 mt-2 w-80 bg-white rounded-2xl border border-[#E6ECE9] shadow-xl p-2 z-50 animate-scale-in">
                {searchQuery.trim().length >= 2 && matchedProducts.length > 0 && (
                  <div className="mb-2">
                    <p className="px-2.5 py-1 text-[10px] font-bold text-[#6E7F7B]">
                      الأدوية المطابقة
                    </p>
                    {matchedProducts.map((med) => (
                      <button
                        key={med.id}
                        onClick={() => {
                          setShowSearchDropdown(false);
                          setSearchQuery("");
                          navigate(isAdmin ? "/medicines" : "/pos");
                        }}
                        className="w-full flex items-center justify-between px-2.5 py-2 rounded-xl hover:bg-[#F4F7F5] text-right transition-colors cursor-pointer"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <div className="w-7 h-7 rounded-lg bg-[#EEF6F2] flex items-center justify-center flex-shrink-0">
                            <Pill className="w-3.5 h-3.5 text-[#0F3D34]" />
                          </div>
                          <div className="min-w-0">
                            <p className="text-xs font-bold text-[#0B2B26] truncate">
                              {med.name}
                            </p>
                            <p className="text-[10px] text-[#6E7F7B] truncate">
                              المتوفر: {med.total_stock ?? 0}
                            </p>
                          </div>
                        </div>
                        <ArrowUpLeft className="w-3.5 h-3.5 text-[#8A9B97]" />
                      </button>
                    ))}
                  </div>
                )}

                <div>
                  <p className="px-2.5 py-1 text-[10px] font-bold text-[#6E7F7B]">
                    وصول سريع
                  </p>
                  {matchedRoutes.map((route) => (
                    <button
                      key={route.path}
                      onClick={() => {
                        setShowSearchDropdown(false);
                        setSearchQuery("");
                        navigate(route.path);
                      }}
                      className="w-full flex items-center justify-between px-2.5 py-2 rounded-xl hover:bg-[#F4F7F5] text-xs font-semibold text-[#0B2B26] transition-colors cursor-pointer"
                    >
                      <span>{route.label}</span>
                      <ArrowUpLeft className="w-3.5 h-3.5 text-[#8A9B97]" />
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Notification Bell */}
          <div ref={alertsRef} className="relative">
            <button
              onClick={() => setShowAlerts((prev) => !prev)}
              className="w-10 h-10 rounded-full bg-white border border-[#E6ECE9] flex items-center justify-center text-[#0B2B26] hover:bg-[#EEF2F0] shadow-[0_2px_8px_rgba(11,43,38,0.03)] transition-colors cursor-pointer relative"
              aria-label="التنبيهات"
            >
              <Bell className="w-[18px] h-[18px]" />
              {expiryRows.length > 0 && <span className="notification-dot" />}
            </button>

            {showAlerts && (
              <div className="absolute left-0 mt-2 w-80 bg-white rounded-2xl border border-[#E6ECE9] shadow-xl p-3 z-50 animate-scale-in">
                <div className="flex items-center justify-between pb-2.5 mb-2 border-b border-[#EEF2F0]">
                  <span className="text-xs font-bold text-[#0B2B26]">
                    تنبيهات الصلاحية
                  </span>
                  <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-amber-50 text-amber-700">
                    {expiryRows.length} تنبيه
                  </span>
                </div>

                {expiryRows.length === 0 ? (
                  <p className="py-6 text-center text-xs text-[#6E7F7B]">
                    لا توجد أدوية قريبة من الانتهاء حالياً
                  </p>
                ) : (
                  <div className="space-y-1.5 max-h-60 overflow-y-auto">
                    {expiryRows.slice(0, 4).map((b) => (
                      <div
                        key={b.id}
                        onClick={() => {
                          setShowAlerts(false);
                          navigate("/expiry-alerts");
                        }}
                        className="flex items-center gap-2.5 p-2 rounded-xl hover:bg-[#F6F8F7] cursor-pointer transition-colors"
                      >
                        <div className="w-8 h-8 rounded-lg bg-amber-50 flex items-center justify-center flex-shrink-0">
                          <AlertTriangle className="w-4 h-4 text-amber-600" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-xs font-bold text-[#0B2B26] truncate">
                            {b.medicine_name || b.product_name}
                          </p>
                          <p className="text-[10px] text-[#6E7F7B]">
                            الدفعة {b.batch_number} • متبقي {b.days_left} يوم
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {isAdmin && (
                  <button
                    onClick={() => {
                      setShowAlerts(false);
                      navigate("/expiry-alerts");
                    }}
                    className="mt-2.5 w-full py-2 rounded-xl bg-[#0B2B26] text-[#D6F865] text-xs font-bold hover:bg-[#113D36] transition-colors cursor-pointer"
                  >
                    عرض كل التنبيهات
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Profile Pill */}
          <div ref={profileRef} className="relative">
            <button
              onClick={() => setShowProfileMenu((prev) => !prev)}
              className="flex items-center gap-2.5 pl-3 pr-1.5 py-1.5 rounded-full bg-white border border-[#E6ECE9] hover:border-[#D0DAD6] shadow-[0_2px_8px_rgba(11,43,38,0.03)] transition-all cursor-pointer"
            >
              <div className="w-8 h-8 rounded-full bg-[#0F3D34] text-[#D6F865] flex items-center justify-center text-xs font-extrabold">
                {user?.name?.charAt(0) || "ص"}
              </div>
              <div className="hidden sm:block text-right leading-tight">
                <p className="text-xs font-bold text-[#0B2B26]">
                  {user?.name || "الصيدلي"}
                </p>
                <p className="text-[10px] text-[#7F918D] font-medium" dir="ltr">
                  {getRoleHandle(user?.role)}
                </p>
              </div>
              <ChevronDown className="w-3.5 h-3.5 text-[#6E7F7B] hidden sm:block" />
            </button>

            {showProfileMenu && (
              <div className="absolute left-0 mt-2 w-52 bg-white rounded-2xl border border-[#E6ECE9] shadow-xl p-1.5 z-50 animate-scale-in">
                <button
                  onClick={() => {
                    setShowProfileMenu(false);
                    navigate("/pos");
                  }}
                  className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-[#0B2B26] hover:bg-[#F4F7F5] cursor-pointer"
                >
                  <Monitor className="w-4 h-4 text-[#0F3D34]" />
                  نقطة البيع
                </button>
                {isAdmin && (
                  <button
                    onClick={() => {
                      setShowProfileMenu(false);
                      navigate("/print-settings");
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-[#0B2B26] hover:bg-[#F4F7F5] cursor-pointer"
                  >
                    <Printer className="w-4 h-4 text-[#0F3D34]" />
                    إعدادات الطباعة
                  </button>
                )}
                <div className="my-1 border-t border-[#EEF2F0]" />
                <button
                  onClick={() => {
                    setShowProfileMenu(false);
                    logout();
                  }}
                  className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-red-600 hover:bg-red-50 cursor-pointer"
                >
                  <LogOut className="w-4 h-4" />
                  تسجيل الخروج
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
