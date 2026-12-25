import { useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import Sidebar from "./Sidebar";
import Header from "./Header";
import MobileNav from "./MobileNav";

const PAGE_META = {
  "/dashboard": {
    title: "نظرة عامة على المبيعات",
    subtitle: "تابع أداء صيدليتك ومبيعاتك اليوم",
  },
  "/pos": {
    title: "نقطة البيع السريعة",
    subtitle: "إصدار الفواتير وصرف الأدوية بسهولة",
  },
  "/orders": {
    title: "إدارة الفواتير والطلبات",
    subtitle: "متابعة المبيعات وحالات الدفع والتسليم",
  },
  "/medicines": {
    title: "إدارة الأدوية والمنتجات",
    subtitle: "قاعدة بيانات الأدوية والأسعار والمواد الفعالة",
  },
  "/batches": {
    title: "الدفعات والصلاحية",
    subtitle: "تتبع التشغيلة وتواريخ الصلاحية والمخزون",
  },
  "/suppliers": {
    title: "إدارة الموردين",
    subtitle: "شركات الأدوية وطلبات التوريد",
  },
  "/categories": {
    title: "الفئات الدوائية",
    subtitle: "تصنيف الأدوية والمستحضرات الطبية",
  },
  "/expiry-alerts": {
    title: "تنبيهات الصلاحية",
    subtitle: "مراقبة الأدوية القريبة من انتهاء الصلاحية",
  },
  "/reports": {
    title: "التقارير والتحليلات",
    subtitle: "تحليل الإيرادات والأرباح وأكثر الأدوية مبيعاً",
  },
  "/sheet-reports": {
    title: "تقارير الجداول والطباعة",
    subtitle: "تصدير وطباعة كشوفات المبيعات والمخزون",
  },
  "/financial-reports": {
    title: "التقارير المالية",
    subtitle: "ملخص التدفقات المالية والأرباح والتكاليف",
  },
  "/print-settings": {
    title: "إعدادات الطباعة",
    subtitle: "تهيئة الطابعة الحرارية وشكل الفاتورة",
  },
};

export default function AppLayout() {
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const location = useLocation();

  const getPageMeta = () => {
    const path = location.pathname;
    if (PAGE_META[path]) return PAGE_META[path];
    if (path.startsWith("/orders/")) {
      return {
        title: "تفاصيل الفاتورة",
        subtitle: "عرض بنود الفاتورة وحالة الدفع والطباعة",
      };
    }
    if (path.startsWith("/medicines/")) {
      return {
        title: "تفاصيل الدواء",
        subtitle: "معلومات الصنف والدفعات المتاحة",
      };
    }
    return {
      title: "Pharmly",
      subtitle: "نظام إدارة الصيدلية",
    };
  };

  const meta = getPageMeta();

  return (
    <div className="flex min-h-screen bg-[#F6F8F7]">
      <Sidebar />
      <MobileNav
        isOpen={mobileNavOpen}
        onClose={() => setMobileNavOpen(false)}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <Header
          title={meta.title}
          subtitle={meta.subtitle}
          onMenuClick={() => setMobileNavOpen(true)}
        />
        <main className="flex-1 px-4 pb-6 pt-2 lg:px-7 lg:pb-8">
          <div className="animate-fade-in">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
