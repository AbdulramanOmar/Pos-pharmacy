# نظام ادارة الصيدليه 
شرح تقني ومعماري شامل لنظام **نقاط البيع وإدارة الصيدليات (Pharmacy POS)** ضمن مشروع **Akar Stack**، يغطي البنية البرمجية، نظام الصلاحيات متعدد الأدوار، إدارة الدفعات (Batches) والصلاحية بنظام **FEFO**، المواد الفعالة والبدائل، التقارير المالية والتشغيلية، وواجهات النظام.

---

## 1. نظرة عامة والاختلافات الجوهرية عن نظام المطعم

يشترك نظام **Pharmacy POS** مع نظام المطعم في الأساس التقني (React 19 + Vite 8 + Tailwind CSS v4 + Express 4 + PostgreSQL 17 + الطباعة الحرارية عبر `puppeteer-core` و`pdf-to-printer`)، لكنه يتوسع ببنية صيدلانية متخصصة تشمل:

1. **إدارة الدفعات وتواريخ الصلاحية (Batch & Expiry Management):** لا يُباع الدواء من رصيد عام، بل من دفعات محددة ولكل دفعة تاريخ إنتاج وانتهاء وسعر تكلفة وسعر بيع ورقم تشغيلة (`BT-YYYY-XXXX`).
2. **الصرف حسب الأقرب انتهاءً (FEFO — First Expired, First Out):** عند البيع تُخصم الكمية تلقائياً من الدفعة الأقرب لانتهاء الصلاحية، مع **منع بيع الأدوية المنتهية الصلاحية تماماً**.
3. **حساب التكلفة والربح الحقيقي:** يتم تسجيل `cost_price` الفعلي للدفعة التي خرجت من الرف داخل كل بند في `order_items` لحساب الأرباح الصافية بدقة.
4. **إدارة المواد الفعالة والبدائل (Active Ingredients):** ربط الأدوية بالمادة الفعالة لتسهيل البحث عن البدائل التجارية لنفس التركيبة الدوائية.
5. **إدارة الموردين والتوالف:** تسجيل الموردين وربط كل دفعة بالمورد الخاص بها، مع سجل التوالف (`damage_log`).
6. **نظام صلاحيات ثلاثي المستويات (RBAC):** فصل صلاحيات المدير (`admin`) وموظف المبيعات (`sales`) والكاشير/الصيدلي (`cashier`).
7. **تقارير مالية وجدولية متقدمة:** تقارير الأرباح والخسائر (بما في ذلك خسائر الصلاحية والتوالف وتقييم المخزون)، و6 تقارير جدولية (Sheet Reports) جاهزة للطباعة والمراجعة.

---

## 2. التقنيات والمكتبات المستخدمة

- **الواجهة الخلفية:** `express` (`^4.21.2`), `pg` (`^8.13.1`), `bcryptjs` (`^3.0.3`), `jsonwebtoken` (`^9.0.2`), `zod` (`^3.24.1`), `helmet` (`^8.0.0`), `cors` (`^2.8.6`), `express-rate-limit` (`^7.5.0`), `cookie-parser` (`^1.4.7`), `dotenv` (`^16.4.7`), `puppeteer-core` (`^25.10.0`), `pdf-to-printer` (`^5.8.1`).
- **الواجهة الأمامية:** `react` (`^19.2.8`), `react-router-dom` (`^7.18.2`), `@tanstack/react-query` (`^5.101.4`), `axios` (`^1.19.0`), `react-hook-form` (`^7.85.0`), `zod` (`^3.25.76`), `recharts` (`^3.10.1`), `lucide-react` (`^1.31.0`), `react-hot-toast` (`^2.6.0`), `@fontsource/cairo` (`^5.3.0`), `tailwindcss` (`^4.3.3`), `vite` (`^8.2.0`).

---

## 3. نظام الأدوار والصلاحيات (RBAC)

تم تطبيق التحقق من الأدوار في الطبقتين:
- **الخادم الخلفي (`backend/src/middleware/auth.js`):** عبر `authorize(...roles)` وخريطة `ROLE_PERMISSIONS`.
- **الواجهة الأمامية (`frontend/src/App.jsx`):** عبر مكون `RoleRoute` الذي يمنع الوصول للصفحات غير المصرح بها ويعيد التوجيه تلقائياً (`/pos` للكاشير، `/dashboard` لبقية الأدوار).

| الدور | الحساب الافتراضي | الصلاحيات والصفحات المتاحة |
| :--- | :--- | :--- |
| **مدير الصيدلية (`admin`)** | `admin@pharmacy.com` / `admin123` | صلاحية كاملة: لوحة التحكم، نقطة البيع، الطلبات، التقارير، التقارير الجدولية، **التقارير المالية**، الأدوية، الدفعات، التصنيفات، الموردون، تنبيهات الصلاحية، المواد الفعالة، إعدادات الطباعة |
| **موظف المبيعات (`sales`)** | `sales@pharmacy.com` / `sales123` | لوحة التحكم، نقطة البيع، الطلبات، التقارير، التقارير الجدولية (`sheet-reports`) |
| **الصيدلي / الكاشير (`cashier`)** | `pharmacist@pharmacy.com` / `pharmacist123` | نقطة البيع (`/pos`) وسجل الطلبات (`/orders`) فقط |

> **ملاحظة:** دور `sales` أُضيف عبر ملف الهجرة `005_add_sales_role.sql`.

---

## 4. هيكل المشروع (Project Structure)

```text
pos pharmacy/
├── backend/
│   ├── print-settings.json          # إعدادات الفاتورة الحرارية (صيدلية الشفاء)
│   ├── scripts/                     # سكربتات التثبيت، migrate.js، و fix_batches.js
│   ├── sql/
│   │   ├── pharmacy_complete.sql    # المخطط الكامل + Views + Triggers + البيانات الأولية
│   │   ├── setup_user.sql           # إنشاء ومزامنة مستخدم الإنتاج
│   │   └── migrations/
│   │       ├── 001_initial_schema.sql
│   │       ├── 002_initial_data.sql
│   │       ├── 003_add_sell_price_to_products.sql
│   │       ├── 004_active_ingredients.sql
│   │       └── 005_add_sales_role.sql
│   └── src/
│       ├── app.js, server.js
│       ├── config/                  # env.js, db.js
│       ├── controllers/             # 12 متحكماً (تشمل batches, suppliers, activeIngredients, sheetReports, financialReports)
│       ├── middleware/              # auth.js (مع ROLES & ROLE_PERMISSIONS), errorHandler.js, validate.js
│       ├── routes/                  # 12 ملف مسارات
│       ├── services/                # منطق FEFO، التقارير المالية، التقارير الجدولية، الطباعة
│       └── validators/              # auth, batch, category, order, product, supplier
├── frontend/
│   └── src/
│       ├── App.jsx                  # RoleRoute + Lazy Pages
│       ├── api/                     # 13 ملف API
│       ├── hooks/                   # 13 Hook عبر React Query
│       └── pages/                   # 14 صفحة متخصصة
└── installer/                       # إعدادات بناء PharmacyPOS-Setup.exe
```

---

## 5. قاعدة البيانات والـ Views والـ Triggers

اسم قاعدة البيانات في الإنتاج: **`pharmacy_pos`**.

```mermaid
erDiagram
    USERS ||--o{ ORDERS : "created_by"
    USERS ||--o{ BATCHES : "created_by"
    USERS ||--o{ DAMAGE_LOG : "reported_by"
    CATEGORIES ||--o{ PRODUCTS : "category_id"
    ACTIVE_INGREDIENTS ||--o{ PRODUCTS : "active_ingredient_id"
    PRODUCTS ||--o{ BATCHES : "product_id"
    SUPPLIERS ||--o{ BATCHES : "supplier_id"
    BATCHES ||--o{ DAMAGE_LOG : "batch_id"
    ORDERS ||--|{ ORDER_ITEMS : "order_id"
    PRODUCTS ||--o{ ORDER_ITEMS : "product_id"
    BATCHES ||--o{ ORDER_ITEMS : "batch_id"

    PRODUCTS {
        serial id PK
        varchar name
        varchar generic_name
        integer active_ingredient_id FK
        varchar barcode
        varchar dosage_form
        varchar strength
        varchar manufacturer
        numeric price
        numeric sell_price
        integer min_stock
        boolean requires_prescription
        boolean is_available
    }

    BATCHES {
        serial id PK
        varchar batch_number UK "BT-YYYY-XXXX"
        integer product_id FK
        integer supplier_id FK
        date manufacturing_date
        date expiry_date
        integer quantity
        integer remaining
        numeric cost_price
        numeric sell_price
        varchar status "active | expiring_soon | expired | depleted"
    }

    DAMAGE_LOG {
        serial id PK
        integer batch_id FK
        integer quantity
        text reason
        integer reported_by FK
    }

    ORDER_ITEMS {
        serial id PK
        integer order_id FK
        integer product_id FK
        integer batch_id FK
        varchar product_name
        integer quantity
        numeric unit_price
        numeric cost_price
        numeric subtotal
    }
```

### الأتمتة داخل PostgreSQL (Triggers, Functions, Views)
1. **توليد رقم الدفعة تلقائياً (`set_batch_number()`):** عند إدخال دفعة جديدة بدون `batch_number`، يُنشئ المشغّل رقماً بصيغة `BT-YYYY-XXXX` اعتماداً على `batch_number_seq`.
2. **تحديث حالة الدفعة تلقائياً (`update_batch_status()` Trigger قبل INSERT/UPDATE على `batches`):**
   - إذا `remaining <= 0` ← الحالة تصبح `depleted`.
   - إذا `expiry_date <= CURRENT_DATE` ← الحالة تصبح `expired`.
   - إذا `expiry_date <= CURRENT_DATE + 90 days` ← الحالة تصبح `expiring_soon`.
   - غير ذلك ← الحالة `active`.
   - كما تتوفر دالة `refresh_batch_statuses()` لتحديث حالات جميع الدفعات دورياً مع مرور الأيام.
3. **حساب المخزون (`get_product_total_stock(p_product_id)`):** يجمع `remaining` من الدفعات التي حالتها `active` أو `expiring_soon` فقط (يستبعد المنتهية).
4. **العروض الجاهزة (Views):**
   - `v_products_with_stock`: يعرض كل دواء مع مجموع المخزون الصالح، عدد الدفعات، أقرب تاريخ انتهاء، وحالة المخزون (`out_of_stock` / `low_stock` / `in_stock`).
   - `v_batches_detailed`: تفاصيل الدفعة مع اسم الدواء والباركود والمورد والأيام المتبقية ونسبة المتبقي.
   - `v_expiry_alerts`: الدفعات التي لها كمية متبقية وستنتهي خلال 90 يوماً أو انتهت فعلاً، مع تصنيف الخطورة (`expired`، `critical` ≤ 30 يوماً، `warning` ≤ 90 يوماً).

---

## 6. منطق العمل الصيدلاني الأساسي

### أ. آلية البيع والخصم بنظام FEFO (`OrderService.create`)
عند إتمام فاتورة من نقطة البيع داخل معاملة `BEGIN ... COMMIT`:
1. **التسعير حسب أحدث دفعة مورّدة:** يجلب النظام `sell_price` من أحدث دفعة للدواء (`ORDER BY created_at DESC, id DESC LIMIT 1`)، وإذا لم توجد دفعات يعود لسعر بطاقة الدواء (`sell_price` أو `price`).
2. **جلب الدفعات الصالحة مرتبة بالصلاحية (FEFO):**
   ```sql
   SELECT id, remaining, status, cost_price FROM batches 
   WHERE product_id = $1 AND remaining > 0 AND status IN ('active', 'expiring_soon')
   ORDER BY expiry_date ASC
   ```
3. **حماية المرضى من الدواء المنتهي:**
   - إذا لم تكفِ الكمية الصالحة، يفحص النظام هل يوجد رصيد منتهي الصلاحية (`status = 'expired'`) أم لا:
     - إذا كان كل المخزون منتهي الصلاحية، يرفض البيع برسالة واضحة: *"لا يمكن بيع الدواء لأن جميع الكميات الموجودة بالمخزن منتهية الصلاحية ومحظورة من البيع لحماية المرضى!"*
     - إذا كان هناك خليط، يوضح الكمية الصالحة المتبقية والكمية المنتهية المحظورة.
4. **توزيع الكمية وحفظ التكلفة الفعلية:**
   - إذا احتاجت الفاتورة كمية تتجاوز المتبقي في أقدم دفعة صالحة، ينتقل السحب للدفعة التالية تلقائياً.
   - لكل دفعة يُسحب منها، يتم خصم الكمية من `batches.remaining` (وتحويلها إلى `depleted` عند الصفر)، ويُدرج صف في `order_items` مرتبطاً بـ `batch_id` ويحفظ `cost_price` لتلك الدفعة تحديداً.
5. **الحالة الابتدائية للطلب:** تُنشأ طلبات الصيدلية مباشرة بحالة **`completed`**.

### ب. استرجاع المخزون عند الإلغاء أو الحذف
في `OrderService.updateStatus` (عند التحويل إلى `cancelled`) وفي `OrderService.deleteOrder` (إذا لم يكن الطلب ملغياً مسبقاً):
- يقرأ النظام `batch_id` و`quantity` من `order_items` ويعيد إضافة الكمية إلى `batches.remaining` مع إعادة الحالة إلى `active` إذا لم تكن الدفعة منتهية الصلاحية.

### ج. إدارة الدفعات والتوالف (`BatchService`)
- عند إنشاء أو تحديث أحدث دفعة بسعر بيع جديد، يتم تحديث `sell_price` و`price` في جدول `products` تلقائياً.
- يمنع حذف أي دفعة تم بيع جزء منها (`quantity !== remaining`).
- **تسجيل التالف (`reportDamage`):** يخصم الكمية التالفة من `batches.remaining` ويسجل السبب والمبلِّغ في `damage_log` داخل معاملة واحدة.

### د. البحث بالمادة الفعالة (`ProductService.searchByActiveIngredient`)
- يدعم النظام البحث عن البدائل عبر المادة الفعالة (`active_ingredients`) أو الاسم العلمي (`generic_name`)، مما يتيح للصيدلي إظهار جميع الأدوية المتوفرة التي تحتوي على نفس المادة الفعالة مرتبة حسب الشركة المصنعة واسم الدواء.

---

## 7. التقارير التحليلية والمالية والجدولية

### 1. لوحة التحكم (`DashboardService`)
بالإضافة لمبيعات وطلبات اليوم ومخطط الـ 30 يوماً وطرق الدفع (`cash` / `bankak`)، تعرض لوحة الصيدلية:
- **أرباح اليوم (`today_profit`)**: تُحسب بطرح `(oi.cost_price * oi.quantity)` من `oi.subtotal`.
- **إحصائيات المخزون:** إجمالي الأدوية، الموردون النشطون، عدد الدفعات، وعدد الدفعات القريبة من الانتهاء/المنتهية (`expiring_count`).
- **أعلى 5 موردين (`top_suppliers`):** حسب إجمالي قيمة التوريدات (`cost_price * quantity`).

### 2. التقارير المالية (`FinancialReportsService` — للمدير `admin` فقط)
| المسار | المخرجات |
| :--- | :--- |
| `/api/financial-reports/summary` | الإيرادات، تكلفة المبيعات (COGS)، مجمل الربح، هامش الربح %، تقييم المخزون الحالي بسعر التكلفة وبسعر البيع، الربح المتوقع من المخزون، خسائر الأدوية المنتهية والتوالف، وصافي الربح |
| `/api/financial-reports/daily-breakdown` | المبيعات والتكلفة والربح وهامش الربح لكل يوم |
| `/api/financial-reports/category-profits` | الإيرادات والتكلفة والأرباح لكل تصنيف دوائي |
| `/api/financial-reports/top-profitable` | أعلى الأدوية تحقيقاً للأرباح |

### 3. التقارير الجدولية (`SheetReportsService` — للمدير `admin` و`sales`)
| المسار | التقرير | المحتوى |
| :--- | :--- | :--- |
| `/api/sheet-reports/detailed-sales` | تقرير المبيعات التفصيلي | كل فاتورة مع بنودها وتاريخها والكاشير وطريقة الدفع |
| `/api/sheet-reports/medicine-prices` | قائمة الأدوية والأسعار | الدواء، المادة الفعالة، الشركة، التصنيف، التكلفة وسعر البيع |
| `/api/sheet-reports/current-stock` | تقرير المخزون الحالي | الكمية الصالحة، الكمية المنتهية، الحد الأدنى، وقيمة المخزون |
| `/api/sheet-reports/expiry-batches` | تقرير الصلاحية والدفعات | الدفعات المتبقية مرتبة بتاريخ الانتهاء وتصنيفها (`منتهية` / `قاربت على الانتهاء` / `صالحة`) |
| `/api/sheet-reports/shortages` | تقرير النواقص | الأدوية التي رصيدها الصالح `<= min_stock` ومقدار العجز |
| `/api/sheet-reports/purchase-suppliers` | تقرير المشتريات والموردين | الموردون وعدد الدفعات والوحدات المورّدة وإجمالي التكلفة وتفاصيل كل دفعة |

---

## 8. واجهات برمجة التطبيقات (API Endpoints)

- **المصادقة (`/api/auth`):** `POST /login` (محدد بـ 10 محاولات / 15 دقيقة)، `GET /me`، `POST /logout`.
- **الأدوية (`/api/products`):** `GET /`، `GET /by-ingredient`، `GET /:id`، وعمليات المدير `POST /`، `PUT /:id`، `DELETE /:id`، `PATCH /:id/toggle`.
- **المواد الفعالة (`/api/active-ingredients`):** `GET /`، `GET /:id`، `GET /:id/products`، وتعديلات المدير `POST/PUT/DELETE`.
- **التصنيفات (`/api/categories`):** قراءة للجميع، وتعديلات للمدير.
- **الموردون (`/api/suppliers`):** محصورة بـ `admin` (`GET`, `POST`, `PUT`, `DELETE`).
- **الدفعات (`/api/batches`):** محصورة بـ `admin`: `GET /`, `GET /counts`, `GET /expiring`, `GET /expired`, `GET /:id`, `POST /`, `POST /:id/damage`, `PUT /:id`, `DELETE /:id`.
- **الطلبات (`/api/orders`):** `GET /`, `GET /:id`, `POST /`, `PATCH /:id/status`, `DELETE /:id`.
- **لوحة التحكم والتقارير (`/api/dashboard`, `/api/reports`, `/api/sheet-reports`):** `admin` و `sales`.
- **التقارير المالية (`/api/financial-reports`):** `admin` فقط.
- **الطباعة (`/api/print`):** `POST /order/:id`, `GET /printers`, `GET /settings` للجميع؛ `POST /test` و`PUT /settings` للمدير فقط.

---

## 9. صفحات الواجهة الأمامية (Frontend Pages)

| المسار | الصفحة | الأدوار المسموحة |
| :--- | :--- | :--- |
| `/login` | `Login.jsx` | عام |
| `/dashboard` | `Dashboard.jsx` | `admin`, `sales` |
| `/pos` | `POS.jsx` | `admin`, `sales`, `cashier` |
| `/orders`, `/orders/:id` | `Orders.jsx`, `OrderDetails.jsx` | `admin`, `sales`, `cashier` |
| `/reports` | `Reports.jsx` | `admin`, `sales` |
| `/sheet-reports` | `SheetReport.jsx` | `admin`, `sales` |
| `/financial-reports` | `FinicalReport.jsx` | `admin` |
| `/medicines` | `Medicines.jsx` | `admin` |
| `/categories` | `Categories.jsx` | `admin` |
| `/suppliers` | `Suppliers.jsx` | `admin` |
| `/batches` | `Batches.jsx` | `admin` |
| `/expiry-alerts` | `ExpiryAlerts.jsx` | `admin` |
| `/print-settings` | `PrintSettings.jsx` | `admin` |
