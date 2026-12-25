import { NavLink, useLocation } from "react-router-dom";
import { X, LogOut } from "lucide-react";
import { navItems, PharmlyLogo } from "./Sidebar";
import { useAuth } from "../../context/AuthContext";

export default function MobileNav({ isOpen, onClose }) {
  const { logout, user } = useAuth();
  const location = useLocation();

  const userRole = user?.role || "cashier";
  const filteredNavItems = navItems.filter((item) =>
    item.roles ? item.roles.includes(userRole) : true
  );

  const getRoleLabel = (role) => {
    switch (role) {
      case "admin":
        return "مدير الصيدلية";
      case "sales":
        return "موظف مبيعات";
      case "cashier":
        return "كاشير";
      default:
        return "مستخدم";
    }
  };

  if (!isOpen) return null;

  return (
    <div className="lg:hidden fixed inset-0 z-50">
      <div
        className="absolute inset-0 bg-[#07201C]/60 backdrop-blur-sm"
        onClick={onClose}
      />

      <div className="absolute inset-y-0 right-0 w-72 pharmly-sidebar text-white animate-slide-in-right flex flex-col shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-5 border-b border-white/[0.08]">
          <div className="flex items-center gap-2.5">
            <PharmlyLogo />
            <div>
              <span className="font-extrabold text-base text-white">Pharmly</span>
              <p className="text-[10px] text-[#8EA9A4]">إدارة الصيدلية</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg flex items-center justify-center text-[#9BB3AE] hover:text-white hover:bg-white/[0.08] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto sidebar-scroll">
          {filteredNavItems.map((item) => {
            const isActive =
              location.pathname === item.path ||
              (item.path !== "/dashboard" &&
                location.pathname.startsWith(item.path));

            return (
              <NavLink
                key={item.path}
                to={item.path}
                onClick={onClose}
                className={`flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm transition-all duration-200 ${
                  isActive
                    ? "bg-[#D6F865] text-[#0B2B26] font-bold shadow-md"
                    : "text-[#A7BFBA] font-medium hover:bg-white/[0.06] hover:text-white"
                }`}
              >
                <item.icon
                  className={`w-[18px] h-[18px] ${
                    isActive ? "text-[#0B2B26]" : "text-[#8BA6A0]"
                  }`}
                />
                {item.label}
              </NavLink>
            );
          })}
        </nav>

        {/* User & Logout */}
        <div className="px-3 py-4 border-t border-white/[0.08]">
          <div className="flex items-center gap-3 px-3 py-2 mb-2 rounded-xl bg-white/[0.04]">
            <div className="w-9 h-9 bg-[#D6F865] text-[#0B2B26] rounded-full flex items-center justify-center text-sm font-extrabold">
              {user?.name?.charAt(0) || "ص"}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-bold text-white truncate">
                {user?.name || "الصيدلي"}
              </p>
              <p className="text-xs text-[#8EA9A4] truncate">
                {getRoleLabel(user?.role)}
              </p>
            </div>
          </div>
          <button
            onClick={() => {
              onClose();
              logout();
            }}
            className="flex items-center gap-3 w-full px-4 py-2.5 rounded-xl text-sm font-medium text-[#9BB3AE] hover:bg-red-500/10 hover:text-red-300 transition-all duration-200 cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            تسجيل الخروج
          </button>
        </div>
      </div>
    </div>
  );
}
