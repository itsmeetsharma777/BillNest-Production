import { Navigate, Route } from "react-router-dom";

import App from "@/App";
import ExplorePage from "@/pages/ExplorePage";
import GetStartedPage from "@/pages/GetStartedPage";
import PublicWarrantyCardPage from "@/pages/PublicWarrantyCardPage";

import ForgotPasswordPage from "@/pages/shopkeeper/ForgotPasswordPage";
import ResetPasswordPage from "@/pages/shopkeeper/ResetPasswordPage";

import ShopkeeperLoginPage from "@/pages/shopkeeper/LoginPage";
import ShopkeeperRegisterPage from "@/pages/shopkeeper/RegisterPage";
import ShopkeeperLearnMorePage from "@/pages/shopkeeper/LearnMorePage";

import CustomerLoginPage from "@/pages/customer/LoginPage";
import CustomerRegisterPage from "@/pages/customer/RegisterPage";
import CustomerLearnMorePage from "@/pages/customer/LearnMorePage";

import { useAuth } from "@/context/AuthContext";
import { usePreferences } from "@/context/preferences-context";

function PublicRootRedirect() {
  const { user, isLoading } = useAuth();
  const { preferences, loading: preferencesLoading } = usePreferences();

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background text-foreground">
        <p className="text-sm text-muted-foreground">
          Checking your session...
        </p>
      </div>
    );
  }

  /*
   * The landing page is available when there is
   * no authenticated user.
   *
   * If an authenticated user visits "/",
   * send them to their appropriate dashboard.
   */
  if (user && preferencesLoading) return <div className="flex min-h-screen items-center justify-center text-sm text-muted-foreground">Loading your workspace…</div>;

  if (user?.role === "shopkeeper") {
    const shopkeeperDestinations: Record<string, string> = { Dashboard: "/shopkeeper", Customers: "/shopkeeper/customers", Products: "/shopkeeper/products", Invoices: "/shopkeeper/invoices", Inventory: "/shopkeeper/inventory/history" };
    return <Navigate to={shopkeeperDestinations[preferences.defaultLandingPage] ?? "/shopkeeper"} replace />;
  }

  if (user?.role === "customer") {
    const customerDestinations: Record<string, string> = { Dashboard: "/customer", "My Purchases": "/customer/invoices", "My Bills": "/customer/bills", Warranties: "/customer/warranties" };
    return <Navigate to={customerDestinations[preferences.defaultLandingPage] ?? "/customer"} replace />;
  }

  return <App />;
}

export function PublicRoutes() {
  return (
    <>
      {/* =====================================================
          LANDING
      ===================================================== */}

      <Route
        path="/"
        element={<PublicRootRedirect />}
      />

      {/* =====================================================
          ACCOUNT SELECTION
      ===================================================== */}

      <Route
        path="/get-started"
        element={<GetStartedPage />}
      />

      {/* =====================================================
          EXPLORE
      ===================================================== */}

      <Route
        path="/explore"
        element={<ExplorePage />}
      />

      {/* =====================================================
          PUBLIC WARRANTY CARD
          ===================================================== */}

      <Route
        path="/warranty-card/:warrantyId/:token"
        element={<PublicWarrantyCardPage />}
      />

      {/* =====================================================
          SHOPKEEPER AUTH
      ===================================================== */}

      <Route
        path="/shopkeeper/login"
        element={<ShopkeeperLoginPage />}
      />

      <Route
        path="/shopkeeper/register"
        element={<ShopkeeperRegisterPage />}
      />

      <Route
        path="/shopkeeper/learn-more"
        element={<ShopkeeperLearnMorePage />}
      />

      {/* =====================================================
          CUSTOMER AUTH
      ===================================================== */}

      <Route
        path="/customer/login"
        element={<CustomerLoginPage />}
      />

      <Route
        path="/customer/register"
        element={<CustomerRegisterPage />}
      />

      <Route
        path="/customer/learn-more"
        element={<CustomerLearnMorePage />}
      />

      {/* =====================================================
          PASSWORD
      ===================================================== */}

      <Route
        path="/forgot-password"
        element={<ForgotPasswordPage />}
      />

      <Route
        path="/reset-password"
        element={<ResetPasswordPage />}
      />

      {/* =====================================================
          BACKWARD COMPATIBILITY
      ===================================================== */}

      <Route
        path="/login"
        element={
          <Navigate
            to="/shopkeeper/login"
            replace
          />
        }
      />

      <Route
        path="/register"
        element={
          <Navigate
            to="/shopkeeper/register"
            replace
          />
        }
      />

      {/*
       * IMPORTANT:
       *
       * Do NOT put a "*" catch-all route here.
       *
       * Protected routes such as:
       * /shopkeeper/categories
       * /shopkeeper/products
       * /shopkeeper/inventory/history
       *
       * are registered separately in protected-routes.tsx.
       *
       * The global fallback belongs in index.tsx AFTER
       * both PublicRoutes() and ProtectedRoutes().
       */}
    </>
  );
}

export default PublicRoutes;