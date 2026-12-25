import { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import AppLayout from './components/layout/AppLayout';
import { PageSpinner } from './components/ui/Spinner';

// Lazy-loaded pages — each becomes a separate chunk
const Login = lazy(() => import('./pages/Login'));
const Dashboard = lazy(() => import('./pages/Dashboard'));
const POS = lazy(() => import('./pages/POS'));
const Orders = lazy(() => import('./pages/Orders'));
const OrderDetails = lazy(() => import('./pages/OrderDetails'));
const Medicines = lazy(() => import('./pages/Medicines'));
const Categories = lazy(() => import('./pages/Categories'));
const Reports = lazy(() => import('./pages/Reports'));
const SheetReport = lazy(() => import('./pages/SheetReport'));
const FinicalReport = lazy(() => import('./pages/FinicalReport'));
const PrintSettings = lazy(() => import('./pages/PrintSettings'));
const Suppliers = lazy(() => import('./pages/Suppliers'));
const Batches = lazy(() => import('./pages/Batches'));
const ExpiryAlerts = lazy(() => import('./pages/ExpiryAlerts'));

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60, // 1 minute
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

function ProtectedRoute({ children }) {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return <PageSpinner />;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return children;
}

function RoleRoute({ children, roles }) {
  const { user, isAuthenticated, loading } = useAuth();

  if (loading) {
    return <PageSpinner />;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (roles && !roles.includes(user?.role)) {
    const defaultPage = user?.role === 'cashier' ? '/pos' : '/dashboard';
    return <Navigate to={defaultPage} replace />;
  }

  return children;
}

function PublicRoute({ children }) {
  const { isAuthenticated, user, loading } = useAuth();

  if (loading) {
    return <PageSpinner />;
  }

  if (isAuthenticated) {
    const defaultPage = user?.role === 'cashier' ? '/pos' : '/dashboard';
    return <Navigate to={defaultPage} replace />;
  }

  return children;
}

function DefaultRedirect() {
  const { user } = useAuth();
  const target = user?.role === 'cashier' ? '/pos' : '/dashboard';
  return <Navigate to={target} replace />;
}

function AppRoutes() {
  return (
    <Suspense fallback={<PageSpinner />}>
      <Routes>
        <Route
          path="/login"
          element={
            <PublicRoute>
              <Login />
            </PublicRoute>
          }
        />

        <Route
          element={
            <ProtectedRoute>
              <CartProvider>
                <AppLayout />
              </CartProvider>
            </ProtectedRoute>
          }
        >
          {/* Main */}
          <Route
            path="/dashboard"
            element={
              <RoleRoute roles={['admin', 'sales']}>
                <Dashboard />
              </RoleRoute>
            }
          />
          <Route
            path="/pos"
            element={
              <RoleRoute roles={['admin', 'sales', 'cashier']}>
                <POS />
              </RoleRoute>
            }
          />

          {/* Sales & Orders */}
          <Route
            path="/orders"
            element={
              <RoleRoute roles={['admin', 'sales', 'cashier']}>
                <Orders />
              </RoleRoute>
            }
          />
          <Route
            path="/orders/:id"
            element={
              <RoleRoute roles={['admin', 'sales', 'cashier']}>
                <OrderDetails />
              </RoleRoute>
            }
          />

          {/* Reports */}
          <Route
            path="/reports"
            element={
              <RoleRoute roles={['admin', 'sales']}>
                <Reports />
              </RoleRoute>
            }
          />
          <Route
            path="/sheet-reports"
            element={
              <RoleRoute roles={['admin', 'sales']}>
                <SheetReport />
              </RoleRoute>
            }
          />
          <Route
            path="/financial-reports"
            element={
              <RoleRoute roles={['admin']}>
                <FinicalReport />
              </RoleRoute>
            }
          />

          {/* Inventory (Admin only) */}
          <Route
            path="/medicines"
            element={
              <RoleRoute roles={['admin']}>
                <Medicines />
              </RoleRoute>
            }
          />
          <Route
            path="/categories"
            element={
              <RoleRoute roles={['admin']}>
                <Categories />
              </RoleRoute>
            }
          />
          <Route
            path="/suppliers"
            element={
              <RoleRoute roles={['admin']}>
                <Suppliers />
              </RoleRoute>
            }
          />
          <Route
            path="/batches"
            element={
              <RoleRoute roles={['admin']}>
                <Batches />
              </RoleRoute>
            }
          />
          <Route
            path="/expiry-alerts"
            element={
              <RoleRoute roles={['admin']}>
                <ExpiryAlerts />
              </RoleRoute>
            }
          />

          {/* Settings (Admin only) */}
          <Route
            path="/print-settings"
            element={
              <RoleRoute roles={['admin']}>
                <PrintSettings />
              </RoleRoute>
            }
          />

          {/* Legacy redirect */}
          <Route path="/products" element={<Navigate to="/medicines" replace />} />
        </Route>

        <Route path="*" element={<DefaultRedirect />} />
      </Routes>
    </Suspense>
  );
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <AuthProvider>
          <AppRoutes />
          <Toaster
            position="top-center"
            toastOptions={{
              duration: 3000,
              style: {
                fontFamily: "'Cairo', sans-serif",
                borderRadius: '14px',
                padding: '12px 20px',
                fontSize: '14px',
                direction: 'rtl',
                background: '#0B2B26',
                color: '#ffffff',
                border: '1px solid rgba(214, 248, 101, 0.2)',
              },
              success: {
                iconTheme: { primary: '#D6F865', secondary: '#0B2B26' },
              },
              error: {
                iconTheme: { primary: '#ef4444', secondary: '#fff' },
              },
            }}
          />
        </AuthProvider>
      </BrowserRouter>
    </QueryClientProvider>
  );
}
