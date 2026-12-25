import { NavLink, useLocation, useNavigate } from "react-router-dom";
import {
  LayoutGrid,
  Monitor,
  ClipboardList,
  Pill,
  FolderTree,
  BarChart3,
  LogOut,
  Printer,
  Truck,
  Boxes,
  AlertTriangle,
  PanelRightClose,
  PanelRightOpen,
  FileSpreadsheet,
  DollarSign,
  Zap,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { useExpiringBatches } from "../../hooks/useBatches";
import { useState } from "react";

const navSections = [
  {
    title: "نظرة عامة",
    items: [
      { path: "/dashboard", label: "لوحة التحكم", icon: LayoutGrid, roles: ["admin", "sales"] },
      { path: "/pos", label: "نقاط البيع", icon: Monitor, roles: ["admin", "sales", "cashier"] },
      { path: "/orders", label: "الفواتير", icon: ClipboardList, roles: ["admin", "sales", "cashier"] },
    ],
  },
  {
    title: "المخزون والأدوية",
    items: [
      { path: "/medicines", label: "الأدوية", icon: Pill, roles: ["admin"] },
      { path: "/batches", label: "الدفعات", icon: Boxes, roles: ["admin"] },
      { path: "/categories", label: "الفئات", icon: FolderTree, roles: ["admin"] },
      { path: "/suppliers", label: "الموردين", icon: Truck, roles: ["admin"] },
      {
        path: "/expiry-alerts",
        label: "تنبيهات الصلاحية",
        icon: AlertTriangle,
        badge: true,
        roles: ["admin"],
      },
    ],
  },
  {
    title: "التحليلات والإعدادات",
    items: [
      { path: "/reports", label: "التقارير", icon: BarChart3, roles: ["admin", "sales"] },
      { path: "/sheet-reports", label: "كشوفات الطباعة", icon: FileSpreadsheet, roles: ["admin", "sales"] },
      { path: "/financial-reports", label: "المالية", icon: DollarSign, roles: ["admin"] },
      { path: "/print-settings", label: "إعدادات الطباعة", icon: Printer, roles: ["admin"] },
    ],
  },
];

const navItems = navSections.flatMap((section) => section.items);

export function PharmlyLogo({ size = "md" }) {
  const boxSize = size === "lg" ? "w-11 h-11 rounded-[14px]" : "w-9 h-9 rounded-xl";
  return (
    <div
      className={`${boxSize} bg-[#D6F865] flex items-center justify-center flex-shrink-0 shadow-[0_4px_16px_rgba(214,248,101,0.3)]`}
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
        className="w-5 h-5 text-[#0B2B26]"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M9 4.5C9 3.67157 9.67157 3 10.5 3H13.5C14.3284 3 15 3.67157 15 4.5V9H19.5C20.3284 9 21 9.67157 21 10.5V13.5C21 14.3284 20.3284 15 19.5 15H15V19.5C15 20.3284 14.3284 21 13.5 21H10.5C9.67157 21 9 20.3284 9 19.5V15H4.5C3.67157 15 3 14.3284 3 13.5V10.5C3 9.67157 3.67157 9 4.5 9H9V4.5Z"
          fill="currentColor"
        />
      </svg>
    </div>
  );
}

export default function Sidebar() {
  const { logout, user } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [isCollapsed, setIsCollapsed] = useState(false);

  const userRole = user?.role || "cashier";
  const isAdmin = userRole === "admin";
  const { data: expiryData } = useExpiringBatches(90, { enabled: isAdmin });
  const expiryRows = Array.isArray(expiryData)
    ? expiryData
    : Array.isArray(expiryData?.data)
    ? expiryData.data
    : [];
  const expiringCount = isAdmin ? expiryRows.length : 0;

  const filteredSections = navSections
    .map((section) => ({
      ...section,
      items: section.items.filter((item) =>
        item.roles ? item.roles.includes(userRole) : true
      ),
    }))
    .filter((section) => section.items.length > 0);

  return (
    <aside
      className={`hidden lg:flex flex-col pharmly-sidebar sticky top-3 my-3 mr-3 h-[calc(100vh-24px)] rounded-[26px] transition-all duration-300 ease-in-out flex-shrink-0 shadow-[0_20px_40px_-20px_rgba(7,32,28,0.6)] ${
        isCollapsed ? "w-[82px]" : "w-[252px]"
      }`}
    >
      {/* Logo Header */}
      <div
        className={`flex items-center ${
          isCollapsed ? "justify-center px-3" : "justify-between px-5"
        } pt-5 pb-4`}
      >
        <div
          onClick={() => navigate(userRole === "cashier" ? "/pos" : "/dashboard")}
          className="flex items-center gap-2.5 cursor-pointer"
        >
          <PharmlyLogo />
          {!isCollapsed && (
            <div className="overflow-hidden">
              <h1 className="text-[19px] font-extrabold tracking-tight text-white leading-none">
                Pharmly
              </h1>
              <p className="text-[10px] text-[#8EA9A4] font-medium mt-1">
                إدارة الصيدلية الذكية
              </p>
            </div>
          )}
        </div>

        {!isCollapsed && (
          <button
            onClick={() => setIsCollapsed(true)}
            title="طي القائمة"
            className="w-8 h-8 rounded-lg flex items-center justify-center text-[#8EA9A4] hover:text-white hover:bg-white/[0.08] transition-colors cursor-pointer"
          >
            <PanelRightClose className="w-4 h-4" />
          </button>
        )}
      </div>

      {isCollapsed && (
        <div className="flex justify-center pb-2">
          <button
            onClick={() => setIsCollapsed(false)}
            title="توسيع القائمة"
            className="w-8 h-8 rounded-lg flex items-center justify-center text-[#8EA9A4] hover:text-white hover:bg-white/[0.08] transition-colors cursor-pointer"
          >
            <PanelRightOpen className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Navigation */}
      <nav className="flex-1 px-3 py-2 overflow-y-auto sidebar-scroll space-y-4">
        {filteredSections.map((section, sIdx) => (
          <div
            key={section.title}
            className={sIdx > 0 ? "pt-3 border-t border-white/[0.08]" : ""}
          >
            {!isCollapsed && (
              <p className="px-3 mb-2 text-[10px] font-bold text-[#71918B] tracking-wider">
                {section.title}
              </p>
            )}
            <div className="space-y-1">
              {section.items.map((item) => {
                const isActive =
                  location.pathname === item.path ||
                  (item.path !== "/dashboard" &&
                    location.pathname.startsWith(item.path));

                return (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    title={isCollapsed ? item.label : undefined}
                    className={`group relative flex items-center ${
                      isCollapsed ? "justify-center px-0 py-2.5 mx-1" : "px-3.5 py-2.5"
                    } gap-3 rounded-xl text-[13px] transition-all duration-200 ${
                      isActive
                        ? "bg-[#D6F865] text-[#0B2B26] font-bold shadow-[0_6px_18px_-6px_rgba(214,248,101,0.5)]"
                        : "text-[#A7BFBA] font-medium hover:text-white hover:bg-white/[0.06]"
                    }`}
                  >
                    <item.icon
                      className={`w-[18px] h-[18px] flex-shrink-0 transition-transform duration-200 ${
                        isActive
                          ? "text-[#0B2B26]"
                          : "text-[#8BA6A0] group-hover:text-[#D6F865]"
                      }`}
                    />

                    {!isCollapsed && (
                      <span className="truncate">{item.label}</span>
                    )}

                    {item.badge && expiringCount > 0 && !isCollapsed && (
                      <span
                        className={`mr-auto px-2 py-0.5 rounded-full text-[10px] font-bold tabular-nums ${
                          isActive
                            ? "bg-[#0B2B26] text-[#D6F865]"
                            : "bg-amber-400/20 text-amber-300"
                        }`}
                      >
                        {expiringCount}
                      </span>
                    )}

                    {item.badge && expiringCount > 0 && isCollapsed && (
                      <span className="absolute top-1.5 left-2 w-2 h-2 rounded-full bg-amber-400" />
                    )}
                  </NavLink>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Bottom Quick POS Promo Card (Pharmly Style) */}
      {!isCollapsed && (
        <div className="px-3 pb-2">
          <div className="rounded-2xl p-3.5 bg-[#123831] border border-white/[0.08] relative overflow-hidden">
            <div className="absolute -top-6 -left-6 w-20 h-20 rounded-full bg-[#D6F865]/10 blur-xl pointer-events-none" />
            <div className="w-8 h-8 rounded-xl bg-[#1B4A41] border border-white/[0.08] flex items-center justify-center mb-2.5">
              <Zap className="w-4 h-4 text-[#D6F865]" />
            </div>
            <p className="text-[13px] font-bold text-white leading-snug">
              نقطة البيع السريعة
            </p>
            <p className="text-[11px] text-[#8EA9A4] mt-1 leading-relaxed">
              ابدأ صرف الأدوية وإصدار الفواتير الفورية بضغطة زر.
            </p>
            <button
              onClick={() => navigate("/pos")}
              className="mt-3 w-full py-2 rounded-xl bg-[#D6F865] hover:bg-[#c8f242] text-[#0B2B26] text-xs font-extrabold transition-colors cursor-pointer"
            >
              فتح الكاشير الآن
            </button>
          </div>
        </div>
      )}

      {/* Logout Footer */}
      <div className="px-3 py-3 border-t border-white/[0.07]">
        <button
          onClick={logout}
          title={isCollapsed ? "تسجيل الخروج" : undefined}
          className={`flex items-center ${
            isCollapsed ? "justify-center" : ""
          } gap-3 w-full px-3.5 py-2.5 rounded-xl text-[13px] font-medium text-[#9BB3AE] hover:text-red-300 hover:bg-red-500/10 transition-all duration-200 cursor-pointer group`}
        >
          <LogOut className="w-4 h-4 transition-transform duration-200 group-hover:-translate-x-0.5" />
          {!isCollapsed && <span>تسجيل الخروج</span>}
        </button>
      </div>
    </aside>
  );
}

export { navItems };
