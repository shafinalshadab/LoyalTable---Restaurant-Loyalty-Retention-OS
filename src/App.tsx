import React, { useState } from "react";
import { AppProvider, useApp } from "./context/AppContext";
import { Navbar } from "./components/Navbar";
import { DashboardSidebar } from "./components/DashboardSidebar";
import { LandingPage } from "./components/LandingPage";
import { RestaurantRegistrationModal } from "./components/RestaurantRegistrationModal";
import { QuickOrderModal } from "./components/QuickOrderModal";
import { AddCustomerModal } from "./components/AddCustomerModal";
import { CelebrationModal } from "./components/CelebrationModal";
import { CustomerLimitReachedModal } from "./components/CustomerLimitReachedModal";
import { CustomerDetailDrawer } from "./components/CustomerDetailDrawer";
import { LoginModal } from "./components/LoginModal";

// Views
import { DashboardView } from "./components/views/DashboardView";
import { CustomersView } from "./components/views/CustomersView";
import { OrdersView } from "./components/views/OrdersView";
import { LoyaltyEngineView } from "./components/views/LoyaltyEngineView";
import { OffersView } from "./components/views/OffersView";
import { MessagingView } from "./components/views/MessagingView";
import { AnalyticsView } from "./components/views/AnalyticsView";
import { ReportsView } from "./components/views/ReportsView";
import { BranchesView } from "./components/views/BranchesView";
import { StaffAuditView } from "./components/views/StaffAuditView";
import { SubscriptionView } from "./components/views/SubscriptionView";
import { SettingsView } from "./components/views/SettingsView";
import { SuperAdminView } from "./components/views/SuperAdminView";
import { CashierPOSView } from "./components/views/CashierPOSView";
import { CustomerPortalView } from "./components/views/CustomerPortalView";

const AppContent: React.FC = () => {
  const {
    viewMode,
    activeNavTab,
    isQuickOrderOpen,
    setIsQuickOrderOpen,
  } = useApp();

  const [isAddCustomerOpen, setIsAddCustomerOpen] = useState(false);
  const [isRegisterModalOpen, setIsRegisterModalOpen] = useState(false);
  const [selectedCustomerId, setSelectedCustomerId] = useState<string | null>(null);
  const [preselectedQuickOrderCustomerId, setPreselectedQuickOrderCustomerId] = useState<string | undefined>(undefined);

  const handleOpenQuickOrderForCustomer = (customerId: string) => {
    setPreselectedQuickOrderCustomerId(customerId);
    setIsQuickOrderOpen(true);
  };

  const handleOpenGeneralQuickOrder = () => {
    setPreselectedQuickOrderCustomerId(undefined);
    setIsQuickOrderOpen(true);
  };

  return (
    <div className="min-h-screen bg-stone-100 text-stone-900 flex flex-col font-sans selection:bg-amber-500 selection:text-stone-950">
      {/* Universal Top Navbar */}
      <Navbar
        onOpenQuickOrder={handleOpenGeneralQuickOrder}
        onOpenAddCustomer={() => setIsAddCustomerOpen(true)}
        onOpenRegisterModal={() => setIsRegisterModalOpen(true)}
      />

      {/* Main Multi-Portal Route Switcher */}
      {viewMode === "LANDING" ? (
        <main className="flex-1">
          <LandingPage />
        </main>
      ) : viewMode === "SUPER_ADMIN" ? (
        <main className="flex-1 p-4 md:p-8 max-w-7xl mx-auto w-full">
          <SuperAdminView />
        </main>
      ) : viewMode === "CASHIER_POS" ? (
        <main className="flex-1">
          <CashierPOSView onOpenAddCustomer={() => setIsAddCustomerOpen(true)} />
        </main>
      ) : viewMode === "CUSTOMER_PORTAL" ? (
        <main className="flex-1">
          <CustomerPortalView />
        </main>
      ) : (
        /* Store Owner Operating System with Collapsible Sidebar */
        <div className="flex-1 flex overflow-hidden">
          <DashboardSidebar />

          <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
            <div className="max-w-7xl mx-auto">
              {activeNavTab === "dashboard" && (
                <DashboardView
                  onOpenQuickOrder={handleOpenGeneralQuickOrder}
                  onOpenAddCustomer={() => setIsAddCustomerOpen(true)}
                  onSelectCustomer={(id) => setSelectedCustomerId(id)}
                />
              )}

              {activeNavTab === "customers" && (
                <CustomersView
                  onOpenAddCustomer={() => setIsAddCustomerOpen(true)}
                  onOpenQuickOrderForCustomer={handleOpenQuickOrderForCustomer}
                  onSelectCustomer={(id) => setSelectedCustomerId(id)}
                />
              )}

              {activeNavTab === "orders" && (
                <OrdersView
                  onOpenQuickOrder={handleOpenGeneralQuickOrder}
                  onSelectCustomer={(id) => setSelectedCustomerId(id)}
                />
              )}

              {activeNavTab === "loyalty" && <LoyaltyEngineView />}

              {activeNavTab === "offers" && <OffersView />}

              {activeNavTab === "messaging" && <MessagingView />}

              {activeNavTab === "analytics" && <AnalyticsView />}

              {activeNavTab === "reports" && <ReportsView />}

              {activeNavTab === "branches" && <BranchesView />}

              {activeNavTab === "staff" && <StaffAuditView />}

              {activeNavTab === "subscription" && <SubscriptionView />}

              {activeNavTab === "settings" && <SettingsView />}
            </div>
          </main>
        </div>
      )}

      {/* Global Modals and Overlay Sheets */}
      <QuickOrderModal
        isOpen={isQuickOrderOpen}
        onClose={() => {
          setIsQuickOrderOpen(false);
          setPreselectedQuickOrderCustomerId(undefined);
        }}
        preselectedCustomerId={preselectedQuickOrderCustomerId}
        onOpenAddCustomer={() => setIsAddCustomerOpen(true)}
      />

      <AddCustomerModal
        isOpen={isAddCustomerOpen}
        onClose={() => setIsAddCustomerOpen(false)}
        onCustomerAdded={(id) => {
          setSelectedCustomerId(id);
        }}
      />

      <CustomerDetailDrawer
        customerId={selectedCustomerId}
        onClose={() => setSelectedCustomerId(null)}
        onOpenQuickOrder={handleOpenQuickOrderForCustomer}
      />

      <RestaurantRegistrationModal
        isOpen={isRegisterModalOpen}
        onClose={() => setIsRegisterModalOpen(false)}
      />
      <CustomerLimitReachedModal />
      <CelebrationModal onOpenCustomerProfile={(id) => setSelectedCustomerId(id)} />

      {/* Universal Individual Login Hub Modal */}
      <LoginModal />
    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}

