import React, { createContext, useContext, useState, useEffect, useMemo } from "react";
import confetti from "canvas-confetti";
import {
  TenantRestaurant,
  Customer,
  Order,
  LoyaltyProgram,
  Offer,
  MessageTemplate,
  Campaign,
  StaffMember,
  AuditLog,
  SubscriptionPlan,
  CustomerSegment,
  AvailableReward,
  CustomerMessage,
  PlanType,
  BusinessType,
  MessageChannel,
  MessageTrigger,
  AppViewMode,
  LoginRole,
  AuthenticatedSession,
} from "../types";
import {
  INITIAL_TENANTS,
  INITIAL_CUSTOMERS,
  INITIAL_ORDERS,
  INITIAL_LOYALTY_PROGRAMS,
  INITIAL_OFFERS,
  DEFAULT_MESSAGE_TEMPLATES,
  INITIAL_CAMPAIGNS,
  INITIAL_STAFF,
  INITIAL_AUDIT_LOGS,
  SUBSCRIPTION_PLANS,
} from "../data/seedData";

interface OrderResult {
  order: Order;
  unlockedRewards: AvailableReward[];
  nearRewardAlert?: {
    programName: string;
    remaining: string;
  };
  generatedMessage?: CustomerMessage;
}

interface AppContextType {
  // Navigation & View Mode
  viewMode: AppViewMode;
  setViewMode: (mode: AppViewMode) => void;
  activeNavTab: string;
  setActiveNavTab: (tab: string) => void;
  isSuperAdmin: boolean;
  setIsSuperAdmin: (val: boolean) => void;
  isLandingPageMode: boolean;
  isSuperAdminMode: boolean;
  isCashierPosMode: boolean;
  isCustomerPortalMode: boolean;

  // Authentication & Individual Logins
  authenticatedSession: AuthenticatedSession | null;
  activeCustomerId: string | null;
  setActiveCustomerId: (id: string | null) => void;
  currentCustomer: Customer | null;
  isLoginModalOpen: boolean;
  loginModalTab: LoginRole;
  openLoginModal: (tab?: LoginRole) => void;
  closeLoginModal: () => void;
  loginAsOwner: (tenantId: string, email?: string, pin?: string) => boolean;
  loginAsCashier: (tenantId: string, staffId: string, pin?: string) => boolean;
  loginAsCustomer: (phone: string) => boolean;
  loginAsSuperAdmin: (password?: string) => boolean;
  logout: () => void;

  // POS Modal Controls
  isQuickOrderOpen: boolean;
  setIsQuickOrderOpen: (val: boolean) => void;

  // Active Tenant & Staff
  tenants: TenantRestaurant[];
  currentTenantId: string;
  currentTenant: TenantRestaurant;
  setCurrentTenantId: (id: string) => void;
  currentBranchId: string;
  setCurrentBranchId: (id: string) => void;
  currentStaff: StaffMember;
  setCurrentStaff: (staff: StaffMember) => void;
  staffList: StaffMember[];
  registerRestaurant: (data: {
    name: string;
    ownerName: string;
    phone: string;
    email: string;
    businessType: BusinessType;
    address: string;
    country: string;
    currencySymbol: string;
    currencyCode: string;
    timezone: string;
  }) => string;
  updateTenantSettings: (settings: Partial<TenantRestaurant["settings"]>) => void;
  updateTenantFeatures: (features: Partial<TenantRestaurant["features"]>) => void;

  // Customers
  customers: Customer[];
  allPlatformCustomers: Customer[];
  addCustomer: (data: Omit<Customer, "id" | "tenantId" | "createdAt" | "firstPurchaseDate" | "lastPurchaseDate" | "totalOrders" | "totalSpent" | "averageOrderValue" | "tier" | "programProgress" | "rewards" | "messageHistory">) => { success: boolean; customer?: Customer; error?: string };
  updateCustomer: (id: string, updates: Partial<Customer>) => void;
  deleteCustomer: (id: string) => void;
  importCustomersCSV: (csvData: Array<Record<string, string>>) => { imported: number; skipped: number; limitReached: boolean };
  getCustomerSegments: (segment: CustomerSegment) => Customer[];
  getNearRewardCustomers: () => Array<{ customer: Customer; programName: string; progressText: string; remainingText: string; rewardTitle: string }>;

  // Orders & POS Entry (Heart UX)
  orders: Order[];
  addOrder: (orderData: {
    customerId: string;
    billNumber: string;
    items: Array<{ name: string; category: string; price: number; quantity: number }>;
    discount: number;
    paymentMethod: Order["paymentMethod"];
    notes?: string;
    appliedRewardId?: string;
    branchId?: string;
  }) => OrderResult;
  updateOrderBill: (orderId: string, newFinalBill: number, reason: string) => void;

  // Loyalty Programs & Rewards
  loyaltyPrograms: LoyaltyProgram[];
  addLoyaltyProgram: (program: Omit<LoyaltyProgram, "id" | "tenantId" | "createdAt">) => void;
  toggleLoyaltyProgram: (id: string) => void;
  deleteLoyaltyProgram: (id: string) => void;
  redeemReward: (customerId: string, rewardId: string, billNumber?: string) => boolean;

  // Offers
  offers: Offer[];
  addOffer: (offer: Omit<Offer, "id" | "tenantId" | "createdAt" | "currentRedemptions">) => void;
  toggleOfferStatus: (id: string) => void;
  deleteOffer: (id: string) => void;

  // Messaging & Campaigns
  messageTemplates: MessageTemplate[];
  addMessageTemplate: (template: Omit<MessageTemplate, "id">) => void;
  updateMessageTemplate: (id: string, body: string) => void;
  campaigns: Campaign[];
  createCampaign: (campaign: Omit<Campaign, "id" | "tenantId" | "createdAt" | "deliveredCount">) => void;
  sendCampaignNow: (campaignId: string) => void;
  sendManualMessage: (customerId: string, channel: MessageChannel, text: string, trigger?: MessageTrigger) => CustomerMessage;
  allMessages: CustomerMessage[];

  // Staff & Audit Logs
  addStaffMember: (staff: Omit<StaffMember, "id" | "tenantId" | "createdAt">) => void;
  toggleStaffStatus: (id: string) => void;
  auditLogs: AuditLog[];

  // Subscription & Limit Modal State
  subscriptionPlans: SubscriptionPlan[];
  upgradePlan: (planId: PlanType) => void;
  showLimitModal: boolean;
  setShowLimitModal: (val: boolean) => void;

  // Celebration Modal State
  celebrationData: OrderResult | null;
  setCelebrationData: (data: OrderResult | null) => void;

  // Super Admin Tools
  toggleTenantSuspension: (tenantId: string) => void;
  updateTenantPlanByAdmin: (tenantId: string, plan: PlanType) => void;
  updateTenantCustomerLimitByAdmin: (tenantId: string, limit: number) => void;
  impersonateTenant: (tenantId: string) => void;
}

const AppContext = createContext<AppContextType | null>(null);

const STORAGE_KEYS = {
  TENANTS: "retainbite_tenants_v1",
  CURRENT_TENANT_ID: "retainbite_curr_tenant_id_v1",
  CUSTOMERS: "retainbite_customers_v1",
  ORDERS: "retainbite_orders_v1",
  LOYALTY: "retainbite_loyalty_v1",
  OFFERS: "retainbite_offers_v1",
  TEMPLATES: "retainbite_templates_v1",
  CAMPAIGNS: "retainbite_campaigns_v1",
  STAFF: "retainbite_staff_v1",
  AUDIT: "retainbite_audit_v1",
};

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Load initial persistent state
  const [tenants, setTenants] = useState<TenantRestaurant[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.TENANTS);
      return saved ? JSON.parse(saved) : INITIAL_TENANTS;
    } catch {
      return INITIAL_TENANTS;
    }
  });

  const [currentTenantId, setCurrentTenantId] = useState<string>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.CURRENT_TENANT_ID);
      return saved || INITIAL_TENANTS[0].id;
    } catch {
      return INITIAL_TENANTS[0].id;
    }
  });

  const [currentBranchId, setCurrentBranchId] = useState<string>("ALL");
  const [viewMode, setViewMode] = useState<AppViewMode>("DASHBOARD");
  const [activeNavTab, setActiveNavTab] = useState<string>("dashboard");
  const [isSuperAdmin, setIsSuperAdmin] = useState<boolean>(false);
  const [showLimitModal, setShowLimitModal] = useState<boolean>(false);
  const [celebrationData, setCelebrationData] = useState<OrderResult | null>(null);
  const [isQuickOrderOpen, setIsQuickOrderOpen] = useState<boolean>(false);

  // Authentication & Login Panels State
  const [authenticatedSession, setAuthenticatedSession] = useState<AuthenticatedSession | null>(() => {
    try {
      const saved = localStorage.getItem("retainbite_auth_session_v1");
      if (saved) return JSON.parse(saved);
    } catch {
      // fallback
    }
    // Default to owner of first restaurant for instant preview
    return {
      role: "OWNER",
      id: "staff-1",
      name: INITIAL_TENANTS[0].ownerName,
      email: INITIAL_TENANTS[0].email,
      phone: INITIAL_TENANTS[0].phone,
      tenantId: INITIAL_TENANTS[0].id,
      tenantName: INITIAL_TENANTS[0].name,
    };
  });

  const [activeCustomerId, setActiveCustomerId] = useState<string | null>(() => {
    try {
      return localStorage.getItem("retainbite_active_cust_id_v1") || null;
    } catch {
      return null;
    }
  });

  const [isLoginModalOpen, setIsLoginModalOpen] = useState<boolean>(false);
  const [loginModalTab, setLoginModalTab] = useState<LoginRole>("OWNER");

  const [allCustomers, setAllCustomers] = useState<Customer[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.CUSTOMERS);
      return saved ? JSON.parse(saved) : INITIAL_CUSTOMERS;
    } catch {
      return INITIAL_CUSTOMERS;
    }
  });

  const [allOrders, setAllOrders] = useState<Order[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.ORDERS);
      return saved ? JSON.parse(saved) : INITIAL_ORDERS;
    } catch {
      return INITIAL_ORDERS;
    }
  });

  const [allLoyaltyPrograms, setAllLoyaltyPrograms] = useState<LoyaltyProgram[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.LOYALTY);
      return saved ? JSON.parse(saved) : INITIAL_LOYALTY_PROGRAMS;
    } catch {
      return INITIAL_LOYALTY_PROGRAMS;
    }
  });

  const [allOffers, setAllOffers] = useState<Offer[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.OFFERS);
      return saved ? JSON.parse(saved) : INITIAL_OFFERS;
    } catch {
      return INITIAL_OFFERS;
    }
  });

  const [messageTemplates, setMessageTemplates] = useState<MessageTemplate[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.TEMPLATES);
      return saved ? JSON.parse(saved) : DEFAULT_MESSAGE_TEMPLATES;
    } catch {
      return DEFAULT_MESSAGE_TEMPLATES;
    }
  });

  const [campaigns, setCampaigns] = useState<Campaign[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.CAMPAIGNS);
      return saved ? JSON.parse(saved) : INITIAL_CAMPAIGNS;
    } catch {
      return INITIAL_CAMPAIGNS;
    }
  });

  const [allStaff, setAllStaff] = useState<StaffMember[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.STAFF);
      return saved ? JSON.parse(saved) : INITIAL_STAFF;
    } catch {
      return INITIAL_STAFF;
    }
  });

  const [auditLogs, setAuditLogs] = useState<AuditLog[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.AUDIT);
      return saved ? JSON.parse(saved) : INITIAL_AUDIT_LOGS;
    } catch {
      return INITIAL_AUDIT_LOGS;
    }
  });

  // Current active tenant object
  const currentTenant = useMemo(() => {
    return tenants.find((t) => t.id === currentTenantId) || tenants[0] || INITIAL_TENANTS[0];
  }, [tenants, currentTenantId]);

  // Current active staff object
  const currentStaff = useMemo(() => {
    const tenantStaff = allStaff.filter((s) => s.tenantId === currentTenantId && s.active);
    return tenantStaff[0] || {
      id: "staff-default",
      tenantId: currentTenantId,
      name: currentTenant?.ownerName || "Manager",
      email: currentTenant?.email || "",
      phone: currentTenant?.phone || "",
      role: "OWNER" as const,
      active: true,
      createdAt: new Date().toISOString(),
    };
  }, [allStaff, currentTenantId, currentTenant]);

  const [activeStaffOverride, setActiveStaffOverride] = useState<StaffMember | null>(null);

  // Sync to local storage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.TENANTS, JSON.stringify(tenants));
      localStorage.setItem(STORAGE_KEYS.CURRENT_TENANT_ID, currentTenantId);
      localStorage.setItem(STORAGE_KEYS.CUSTOMERS, JSON.stringify(allCustomers));
      localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(allOrders));
      localStorage.setItem(STORAGE_KEYS.LOYALTY, JSON.stringify(allLoyaltyPrograms));
      localStorage.setItem(STORAGE_KEYS.OFFERS, JSON.stringify(allOffers));
      localStorage.setItem(STORAGE_KEYS.TEMPLATES, JSON.stringify(messageTemplates));
      localStorage.setItem(STORAGE_KEYS.CAMPAIGNS, JSON.stringify(campaigns));
      localStorage.setItem(STORAGE_KEYS.STAFF, JSON.stringify(allStaff));
      localStorage.setItem(STORAGE_KEYS.AUDIT, JSON.stringify(auditLogs));
    } catch (e) {
      console.warn("Storage sync failed:", e);
    }
  }, [tenants, currentTenantId, allCustomers, allOrders, allLoyaltyPrograms, allOffers, messageTemplates, campaigns, allStaff, auditLogs]);

  // Data isolated by currentTenantId
  const customers = useMemo(() => {
    return allCustomers.filter((c) => c.tenantId === currentTenantId);
  }, [allCustomers, currentTenantId]);

  const orders = useMemo(() => {
    return allOrders.filter((o) => {
      if (o.tenantId !== currentTenantId) return false;
      if (currentBranchId !== "ALL" && o.branchId && o.branchId !== currentBranchId) return false;
      return true;
    });
  }, [allOrders, currentTenantId, currentBranchId]);

  const loyaltyPrograms = useMemo(() => {
    return allLoyaltyPrograms.filter((p) => p.tenantId === currentTenantId);
  }, [allLoyaltyPrograms, currentTenantId]);

  const offers = useMemo(() => {
    return allOffers.filter((o) => o.tenantId === currentTenantId);
  }, [allOffers, currentTenantId]);

  const staffList = useMemo(() => {
    return allStaff.filter((s) => s.tenantId === currentTenantId);
  }, [allStaff, currentTenantId]);

  const tenantCampaigns = useMemo(() => {
    return campaigns.filter((c) => c.tenantId === currentTenantId);
  }, [campaigns, currentTenantId]);

  const allMessages = useMemo(() => {
    const msgs: CustomerMessage[] = [];
    customers.forEach((c) => {
      if (c.messageHistory) {
        msgs.push(...c.messageHistory);
      }
    });
    return msgs.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
  }, [customers]);

  const currentCustomer = useMemo(() => {
    if (!activeCustomerId) return null;
    return allCustomers.find((c) => c.id === activeCustomerId) || null;
  }, [allCustomers, activeCustomerId]);

  // Helper to log audit actions
  const logAudit = (action: string, category: AuditLog["category"], details: string, billNumber?: string, customerId?: string) => {
    const newLog: AuditLog = {
      id: `aud-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      tenantId: currentTenantId,
      timestamp: new Date().toISOString(),
      actorName: (activeStaffOverride || currentStaff).name,
      actorRole: (activeStaffOverride || currentStaff).role,
      action,
      category,
      details,
      billNumber,
      customerId,
    };
    setAuditLogs((prev) => [newLog, ...prev]);
  };

  // Auth Modals and Portal Switchers
  const openLoginModal = (tab: LoginRole = "OWNER") => {
    setLoginModalTab(tab);
    setIsLoginModalOpen(true);
  };

  const closeLoginModal = () => {
    setIsLoginModalOpen(false);
  };

  const loginAsOwner = (tenantId: string, email?: string, pin?: string) => {
    const targetTenant = tenants.find((t) => t.id === tenantId) || tenants[0];
    const ownerStaff = allStaff.find((s) => s.tenantId === targetTenant.id && s.role === "OWNER") || {
      id: "owner-" + targetTenant.id,
      tenantId: targetTenant.id,
      name: targetTenant.ownerName,
      email: targetTenant.email,
      phone: targetTenant.phone,
      role: "OWNER" as const,
      active: true,
      createdAt: new Date().toISOString(),
    };

    setCurrentTenantId(targetTenant.id);
    setActiveStaffOverride(ownerStaff);
    setIsSuperAdmin(false);
    setActiveCustomerId(null);
    const session: AuthenticatedSession = {
      role: "OWNER",
      id: ownerStaff.id,
      name: ownerStaff.name,
      email: ownerStaff.email,
      phone: ownerStaff.phone,
      tenantId: targetTenant.id,
      tenantName: targetTenant.name,
    };
    setAuthenticatedSession(session);
    try {
      localStorage.setItem("retainbite_auth_session_v1", JSON.stringify(session));
      localStorage.setItem(STORAGE_KEYS.CURRENT_TENANT_ID, targetTenant.id);
    } catch (e) {
      console.warn(e);
    }
    setViewMode("DASHBOARD");
    setActiveNavTab("dashboard");
    setIsLoginModalOpen(false);
    logAudit("LOGIN_SUCCESS", "AUTH", `${ownerStaff.name} logged into Owner Management Dashboard (${targetTenant.name}).`);
    return true;
  };

  const loginAsCashier = (tenantId: string, staffId: string, pin?: string) => {
    const targetTenant = tenants.find((t) => t.id === tenantId) || tenants[0];
    const targetStaff = allStaff.find((s) => s.id === staffId && s.tenantId === targetTenant.id) ||
      allStaff.find((s) => s.tenantId === targetTenant.id && (s.role === "CASHIER" || s.role === "STAFF")) || {
        id: staffId || "cashier-1",
        tenantId: targetTenant.id,
        name: "POS Counter Cashier",
        email: "cashier@" + targetTenant.name.toLowerCase().replace(/\s+/g, "") + ".com",
        phone: targetTenant.phone,
        role: "CASHIER" as const,
        active: true,
        createdAt: new Date().toISOString(),
      };

    setCurrentTenantId(targetTenant.id);
    if (targetStaff.branchId) {
      setCurrentBranchId(targetStaff.branchId);
    }
    setActiveStaffOverride(targetStaff);
    setIsSuperAdmin(false);
    setActiveCustomerId(null);
    const session: AuthenticatedSession = {
      role: targetStaff.role as LoginRole,
      id: targetStaff.id,
      name: targetStaff.name,
      email: targetStaff.email,
      phone: targetStaff.phone,
      tenantId: targetTenant.id,
      tenantName: targetTenant.name,
      branchId: targetStaff.branchId,
    };
    setAuthenticatedSession(session);
    try {
      localStorage.setItem("retainbite_auth_session_v1", JSON.stringify(session));
      localStorage.setItem(STORAGE_KEYS.CURRENT_TENANT_ID, targetTenant.id);
    } catch (e) {
      console.warn(e);
    }
    setViewMode("CASHIER_POS");
    setIsLoginModalOpen(false);
    logAudit("POS_CASHIER_LOGIN", "AUTH", `${targetStaff.name} logged into Fast Counter POS (${targetTenant.name}).`);
    return true;
  };

  const loginAsCustomer = (phone: string) => {
    const cleanPhone = phone.replace(/[^\d+]/g, "");
    let targetCustomer = allCustomers.find((c) => {
      const cClean = c.phone.replace(/[^\d+]/g, "");
      return cClean.includes(cleanPhone) || cleanPhone.includes(cClean);
    });

    if (!targetCustomer) {
      const newCust: Customer = {
        id: `cust-${Date.now()}`,
        tenantId: currentTenantId,
        name: "Diner (" + phone.slice(-4) + ")",
        phone: phone,
        tags: ["New Diner", "Web Portal Member"],
        customerType: "Regular",
        createdAt: new Date().toISOString(),
        firstPurchaseDate: new Date().toISOString().split("T")[0],
        lastPurchaseDate: new Date().toISOString().split("T")[0],
        totalOrders: 0,
        totalSpent: 0,
        averageOrderValue: 0,
        tier: "BRONZE",
        programProgress: {},
        rewards: [],
        messageHistory: [],
      };
      setAllCustomers((prev) => [newCust, ...prev]);
      targetCustomer = newCust;
    }

    setActiveCustomerId(targetCustomer.id);
    try {
      localStorage.setItem("retainbite_active_cust_id_v1", targetCustomer.id);
    } catch (e) {
      console.warn(e);
    }
    setCurrentTenantId(targetCustomer.tenantId);
    setIsSuperAdmin(false);

    const targetTenant = tenants.find((t) => t.id === targetCustomer.tenantId) || currentTenant;
    const session: AuthenticatedSession = {
      role: "CUSTOMER",
      id: targetCustomer.id,
      name: targetCustomer.name,
      phone: targetCustomer.phone,
      email: targetCustomer.email,
      tenantId: targetCustomer.tenantId,
      tenantName: targetTenant.name,
    };
    setAuthenticatedSession(session);
    try {
      localStorage.setItem("retainbite_auth_session_v1", JSON.stringify(session));
    } catch (e) {
      console.warn(e);
    }
    setViewMode("CUSTOMER_PORTAL");
    setIsLoginModalOpen(false);
    return true;
  };

  const loginAsSuperAdmin = (password?: string) => {
    setIsSuperAdmin(true);
    const session: AuthenticatedSession = {
      role: "SUPER_ADMIN",
      id: "super-admin",
      name: "Platform Super Administrator",
      email: "admin@loyalbite.io",
    };
    setAuthenticatedSession(session);
    try {
      localStorage.setItem("retainbite_auth_session_v1", JSON.stringify(session));
    } catch (e) {
      console.warn(e);
    }
    setViewMode("SUPER_ADMIN");
    setIsLoginModalOpen(false);
    logAudit("SUPER_ADMIN_LOGIN", "AUTH", "Master administrator logged into platform governance system.");
    return true;
  };

  const logout = () => {
    setAuthenticatedSession(null);
    try {
      localStorage.removeItem("retainbite_auth_session_v1");
      localStorage.removeItem("retainbite_active_cust_id_v1");
    } catch (e) {
      console.warn(e);
    }
    setActiveCustomerId(null);
    setIsSuperAdmin(false);
    setViewMode("LANDING");
  };

  // Register Restaurant (multi-tenant onboarding)
  const registerRestaurant = (data: {
    name: string;
    ownerName: string;
    phone: string;
    email: string;
    businessType: BusinessType;
    address: string;
    country: string;
    currencySymbol: string;
    currencyCode: string;
    timezone: string;
  }) => {
    const newTenantId = `tenant-${Date.now()}`;
    const branch1Id = `branch-${Date.now()}-main`;

    const newTenant: TenantRestaurant = {
      id: newTenantId,
      name: data.name,
      ownerName: data.ownerName,
      phone: data.phone,
      email: data.email,
      businessType: data.businessType,
      address: data.address,
      country: data.country,
      currency: { symbol: data.currencySymbol || "৳", code: data.currencyCode || "BDT" },
      timezone: data.timezone || "Asia/Dhaka",
      createdAt: new Date().toISOString(),
      plan: "FREE",
      status: "ACTIVE",
      customerLimit: 50, // 50 customers free allowance
      branches: [
        {
          id: branch1Id,
          name: "Main Branch",
          code: "MB-01",
          address: data.address,
          phone: data.phone,
          isDefault: true,
        },
      ],
      settings: {
        defaultRewardExpiryDays: 30,
        minPurchaseForLoyalty: 100,
        allowMultipleRewardsPerOrder: false,
        duplicateBillProtection: true,
        duplicatePhoneProtection: true,
        requireStaffPinForRedemption: false,
        branchLoyaltyScope: "CHAIN_WIDE",
        smsProvider: "RetainBite SMS Gateway (Default)",
        smsSenderId: data.name.replace(/[^A-Za-z0-9]/g, "").substring(0, 11).toUpperCase() || "LOYALTY",
        emailProvider: "RetainBite Mail",
        whatsAppEnabled: false,
        autoSendPurchaseSMS: true,
        autoSendRewardUnlockedSMS: true,
        autoSendNearRewardSMS: true,
        autoSendBirthdaySMS: true,
      },
      features: {
        loyaltySystem: true,
        smsMessaging: true,
        emailMessaging: true,
        whatsAppMessaging: false,
        pdfReports: true,
        customerSegmentation: true,
        multipleBranches: false,
        staffAccounts: true,
        referralSystem: true,
        aiGenerator: true,
      },
    };

    // Default loyalty programs tailored to business type
    const defaultProg1: LoyaltyProgram = {
      id: `prog-${newTenantId}-1`,
      tenantId: newTenantId,
      name: data.businessType.includes("Coffee") ? "Coffee Stamp Card" : data.businessType.includes("Burger") ? "Burger Stamp Pass" : "Frequent Diner Stamp Card",
      icon: data.businessType.includes("Coffee") ? "☕" : data.businessType.includes("Burger") ? "🍔" : "🎁",
      type: "PURCHASE_COUNT",
      description: "Buy 10 items or visits, get 1 free on your 10th visit!",
      targetCount: 10,
      rewardType: "FREE_ITEM",
      rewardValueTitle: data.businessType.includes("Coffee") ? "1 Free Coffee" : data.businessType.includes("Burger") ? "1 Free Burger" : "1 Free Special Item",
      freeItemName: data.businessType.includes("Coffee") ? "Signature Latte" : data.businessType.includes("Burger") ? "Cheeseburger" : "Chef's Delight",
      expiryDays: 30,
      minPurchaseRequired: 150,
      active: true,
      createdAt: new Date().toISOString(),
    };

    const defaultProg2: LoyaltyProgram = {
      id: `prog-${newTenantId}-2`,
      tenantId: newTenantId,
      name: "Spend & Save VIP",
      icon: "💰",
      type: "SPENDING_BASED",
      description: `Spend ${data.currencySymbol}5,000 cumulatively and unlock a flat 10% discount.`,
      targetSpending: 5000,
      rewardType: "PERCENT_DISCOUNT",
      rewardValueTitle: "10% OFF Bill",
      discountPercent: 10,
      expiryDays: 45,
      active: true,
      createdAt: new Date().toISOString(),
    };

    const ownerStaff: StaffMember = {
      id: `staff-${newTenantId}-owner`,
      tenantId: newTenantId,
      name: `${data.ownerName} (Owner)`,
      email: data.email,
      phone: data.phone,
      role: "OWNER",
      branchId: branch1Id,
      active: true,
      createdAt: new Date().toISOString(),
    };

    setTenants((prev) => [newTenant, ...prev]);
    setAllLoyaltyPrograms((prev) => [defaultProg1, defaultProg2, ...prev]);
    setAllStaff((prev) => [ownerStaff, ...prev]);
    setCurrentTenantId(newTenantId);
    setCurrentBranchId("ALL");
    setViewMode("DASHBOARD");
    setActiveNavTab("dashboard");

    logAudit("RESTAURANT_REGISTERED", "SETTINGS", `Registered new business ${data.name} on Free 50-Customer tier.`);

    return newTenantId;
  };

  // Add Customer with 50-Customer Free Limit Enforcement
  const addCustomer = (data: Omit<Customer, "id" | "tenantId" | "createdAt" | "firstPurchaseDate" | "lastPurchaseDate" | "totalOrders" | "totalSpent" | "averageOrderValue" | "tier" | "programProgress" | "rewards" | "messageHistory">) => {
    // 50-Customer limit check
    if (currentTenant.plan === "FREE" && customers.length >= currentTenant.customerLimit) {
      setShowLimitModal(true);
      return {
        success: false,
        error: `Customer Limit Reached (${customers.length}/${currentTenant.customerLimit}). Upgrade to Starter or Growth to add more customers. Existing customer records remain completely safe.`,
      };
    }

    // Check duplicate phone if enabled
    if (currentTenant.settings.duplicatePhoneProtection) {
      const existing = customers.find((c) => c.phone.replace(/[^0-9]/g, "") === data.phone.replace(/[^0-9]/g, ""));
      if (existing) {
        return {
          success: false,
          error: `A customer with phone number ${data.phone} already exists (${existing.name}).`,
        };
      }
    }

    const newCustomer: Customer = {
      ...data,
      id: `cust-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      tenantId: currentTenantId,
      branchId: currentBranchId !== "ALL" ? currentBranchId : currentTenant.branches[0]?.id,
      createdAt: new Date().toISOString(),
      firstPurchaseDate: new Date().toISOString().split("T")[0],
      lastPurchaseDate: new Date().toISOString().split("T")[0],
      totalOrders: 0,
      totalSpent: 0,
      averageOrderValue: 0,
      tier: "BRONZE",
      programProgress: {},
      rewards: [],
      messageHistory: [],
    };

    setAllCustomers((prev) => [newCustomer, ...prev]);
    logAudit("CUSTOMER_CREATED", "CUSTOMER", `Added new customer: ${data.name} (${data.phone})`, undefined, newCustomer.id);

    return { success: true, customer: newCustomer };
  };

  const updateCustomer = (id: string, updates: Partial<Customer>) => {
    setAllCustomers((prev) =>
      prev.map((c) => {
        if (c.id === id) {
          const updated = { ...c, ...updates };
          return updated;
        }
        return c;
      })
    );
    logAudit("CUSTOMER_UPDATED", "CUSTOMER", `Updated profile for customer ID ${id}`, undefined, id);
  };

  const deleteCustomer = (id: string) => {
    const cust = allCustomers.find((c) => c.id === id);
    setAllCustomers((prev) => prev.filter((c) => c.id !== id));
    logAudit("CUSTOMER_DELETED", "CUSTOMER", `Deleted customer: ${cust?.name || id}`, undefined, id);
  };

  // CSV Import
  const importCustomersCSV = (csvRows: Array<Record<string, string>>) => {
    let imported = 0;
    let skipped = 0;
    let limitReached = false;

    const currentCount = customers.length;
    const maxLimit = currentTenant.customerLimit;
    const isFree = currentTenant.plan === "FREE";

    const newCustomersList: Customer[] = [];

    for (const row of csvRows) {
      if (isFree && currentCount + imported >= maxLimit) {
        limitReached = true;
        break;
      }

      const name = row.name || row.Name || row["Customer Name"] || "Guest Customer";
      const phone = row.phone || row.Phone || row["Phone Number"] || `017${Math.floor(10000000 + Math.random() * 90000000)}`;
      const email = row.email || row.Email || "";
      const customerType = row.type || row.Type || row["Customer Type"] || "Regular";
      const tags = (row.tags || row.Tags || "Regular").split(",").map((t) => t.trim()).filter(Boolean);

      // check duplicate phone
      if (customers.some((c) => c.phone === phone) || newCustomersList.some((c) => c.phone === phone)) {
        skipped++;
        continue;
      }

      newCustomersList.push({
        id: `cust-csv-${Date.now()}-${imported}`,
        tenantId: currentTenantId,
        branchId: currentTenant.branches[0]?.id,
        name,
        phone,
        email,
        customerType,
        tags,
        createdAt: new Date().toISOString(),
        firstPurchaseDate: new Date().toISOString().split("T")[0],
        lastPurchaseDate: new Date().toISOString().split("T")[0],
        totalOrders: 0,
        totalSpent: 0,
        averageOrderValue: 0,
        tier: "BRONZE",
        programProgress: {},
        rewards: [],
        messageHistory: [],
      });

      imported++;
    }

    if (newCustomersList.length > 0) {
      setAllCustomers((prev) => [...newCustomersList, ...prev]);
      logAudit("CSV_CUSTOMERS_IMPORTED", "CUSTOMER", `Imported ${imported} customer records via CSV.`);
    }

    if (limitReached) {
      setShowLimitModal(true);
    }

    return { imported, skipped, limitReached };
  };

  // Customer Segmentation Engine
  const getCustomerSegments = (segment: CustomerSegment): Customer[] => {
    const tenantCustomers = customers;
    if (segment === "ALL") return tenantCustomers;

    const now = new Date().getTime();

    return tenantCustomers.filter((c) => {
      const daysSinceLastVisit = c.lastPurchaseDate
        ? Math.floor((now - new Date(c.lastPurchaseDate).getTime()) / (1000 * 60 * 60 * 24))
        : 999;

      switch (segment) {
        case "VIP":
          return c.tags.includes("VIP") || c.totalSpent >= 4000 || c.totalOrders >= 10;
        case "LOYAL":
          return c.totalOrders >= 4 && daysSinceLastVisit <= 30;
        case "NEW":
          return c.totalOrders <= 1;
        case "AT_RISK":
          return c.totalOrders >= 2 && daysSinceLastVisit > 25 && daysSinceLastVisit <= 60;
        case "INACTIVE":
          return daysSinceLastVisit > 60;
        case "REWARD_READY":
          return c.rewards.some((r) => !r.isUsed && new Date(r.expiresAt).getTime() > now);
        case "NEAR_REWARD": {
          // Check if within 2 purchases or < 20% spending away from any active program
          return loyaltyPrograms.some((p) => {
            if (!p.active) return false;
            const progress = c.programProgress[p.id] || 0;
            if (p.type === "PURCHASE_COUNT" && p.targetCount) {
              const rem = p.targetCount - (progress % p.targetCount);
              return rem <= 2 && rem > 0;
            }
            if (p.type === "SPENDING_BASED" && p.targetSpending) {
              const rem = p.targetSpending - (progress % p.targetSpending);
              return rem <= p.targetSpending * 0.25 && rem > 0;
            }
            return false;
          });
        }
        default:
          return true;
      }
    });
  };

  // Dedicated "Customers Near Reward" List
  const getNearRewardCustomers = () => {
    const results: Array<{ customer: Customer; programName: string; progressText: string; remainingText: string; rewardTitle: string }> = [];

    customers.forEach((c) => {
      loyaltyPrograms.forEach((p) => {
        if (!p.active) return;
        const progress = c.programProgress[p.id] || 0;
        if (p.type === "PURCHASE_COUNT" && p.targetCount) {
          const rem = p.targetCount - (progress % p.targetCount);
          if (rem <= 2 && rem > 0) {
            results.push({
              customer: c,
              programName: p.name,
              progressText: `${progress % p.targetCount} / ${p.targetCount} purchases`,
              remainingText: `${rem} more purchase${rem > 1 ? "s" : ""}`,
              rewardTitle: p.rewardValueTitle,
            });
          }
        } else if (p.type === "SPENDING_BASED" && p.targetSpending) {
          const rem = p.targetSpending - (progress % p.targetSpending);
          if (rem <= p.targetSpending * 0.25 && rem > 0) {
            results.push({
              customer: c,
              programName: p.name,
              progressText: `${currentTenant.currency.symbol}${progress % p.targetSpending} / ${currentTenant.currency.symbol}${p.targetSpending}`,
              remainingText: `${currentTenant.currency.symbol}${rem} more`,
              rewardTitle: p.rewardValueTitle,
            });
          }
        }
      });
    });

    return results;
  };

  // MANUAL PURCHASE / ORDER ENTRY (THE HEART FLOW)
  const addOrder = (orderData: {
    customerId: string;
    billNumber: string;
    items: Array<{ name: string; category: string; price: number; quantity: number }>;
    discount: number;
    paymentMethod: Order["paymentMethod"];
    notes?: string;
    appliedRewardId?: string;
    branchId?: string;
  }): OrderResult => {
    const cust = customers.find((c) => c.id === orderData.customerId);
    if (!cust) throw new Error("Customer not found");

    const subtotal = orderData.items.reduce((acc, it) => acc + it.price * it.quantity, 0);
    const finalBill = Math.max(0, subtotal - (orderData.discount || 0));
    const now = new Date();
    const nowIso = now.toISOString();

    // Check duplicate bill fraud protection
    if (currentTenant.settings.duplicateBillProtection) {
      const isDuplicate = orders.some((o) => o.billNumber === orderData.billNumber);
      if (isDuplicate) {
        logAudit("FRAUD_ALERT", "BILL_EDIT", `Duplicate Bill Number attempted: ${orderData.billNumber}`);
      }
    }

    // Handle reward redemption if applied
    let appliedRewardTitle: string | undefined = undefined;
    if (orderData.appliedRewardId) {
      const rewardIndex = cust.rewards.findIndex((r) => r.id === orderData.appliedRewardId && !r.isUsed);
      if (rewardIndex >= 0) {
        cust.rewards[rewardIndex].isUsed = true;
        cust.rewards[rewardIndex].usedAt = nowIso;
        cust.rewards[rewardIndex].usedOrderBillNumber = orderData.billNumber;
        cust.rewards[rewardIndex].usedStaffName = (activeStaffOverride || currentStaff).name;
        appliedRewardTitle = cust.rewards[rewardIndex].rewardTitle;
        logAudit("REWARD_REDEEMED", "REWARD", `Redeemed '${appliedRewardTitle}' on bill ${orderData.billNumber} for ${cust.name}`, orderData.billNumber, cust.id);
      }
    }

    // Compute loyalty rules evaluation
    const updatedProgress = { ...cust.programProgress };
    const newlyUnlockedRewards: AvailableReward[] = [];
    let nearRewardAlert: { programName: string; remaining: string } | undefined = undefined;

    loyaltyPrograms.forEach((prog) => {
      if (!prog.active) return;

      const currentVal = updatedProgress[prog.id] || 0;

      // RULE TYPE A: Purchase Count (e.g. Buy 10 -> Get 1 Free)
      if (prog.type === "PURCHASE_COUNT" && prog.targetCount) {
        const newVal = currentVal + 1;
        updatedProgress[prog.id] = newVal;

        if (newVal >= prog.targetCount && newVal % prog.targetCount === 0) {
          const rewardExpiry = new Date();
          rewardExpiry.setDate(rewardExpiry.getDate() + (prog.expiryDays || 30));

          const newRew: AvailableReward = {
            id: `rew-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
            programId: prog.id,
            programName: prog.name,
            rewardTitle: prog.rewardValueTitle,
            rewardType: prog.rewardType,
            freeItemName: prog.freeItemName,
            discountPercent: prog.discountPercent,
            discountAmount: prog.flatDiscountAmount,
            unlockedAt: nowIso,
            expiresAt: rewardExpiry.toISOString(),
            isUsed: false,
          };
          newlyUnlockedRewards.push(newRew);
          logAudit("REWARD_UNLOCKED", "REWARD", `🎉 Unlocked '${prog.rewardValueTitle}' for ${cust.name}! Completed ${prog.targetCount} visits.`, orderData.billNumber, cust.id);
        } else {
          const rem = prog.targetCount - (newVal % prog.targetCount);
          if (rem <= 2 && rem > 0) {
            nearRewardAlert = {
              programName: prog.name,
              remaining: `${rem} more purchase${rem > 1 ? "s" : ""} to unlock ${prog.rewardValueTitle}!`,
            };
          }
        }
      }

      // RULE TYPE B: Spending Based (e.g. Spend ৳5,000 -> Get 10% Discount or ৳500 voucher)
      else if (prog.type === "SPENDING_BASED" && prog.targetSpending) {
        const newVal = currentVal + finalBill;
        updatedProgress[prog.id] = newVal;

        if (newVal >= prog.targetSpending && Math.floor(newVal / prog.targetSpending) > Math.floor(currentVal / prog.targetSpending)) {
          const rewardExpiry = new Date();
          rewardExpiry.setDate(rewardExpiry.getDate() + (prog.expiryDays || 45));

          const newRew: AvailableReward = {
            id: `rew-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
            programId: prog.id,
            programName: prog.name,
            rewardTitle: prog.rewardValueTitle,
            rewardType: prog.rewardType,
            discountPercent: prog.discountPercent,
            discountAmount: prog.flatDiscountAmount,
            unlockedAt: nowIso,
            expiresAt: rewardExpiry.toISOString(),
            isUsed: false,
          };
          newlyUnlockedRewards.push(newRew);
          logAudit("REWARD_UNLOCKED", "REWARD", `🎉 Unlocked Spending Reward '${prog.rewardValueTitle}' for ${cust.name}! Total spent: ${currentTenant.currency.symbol}${newVal}.`, orderData.billNumber, cust.id);
        } else {
          const rem = prog.targetSpending - (newVal % prog.targetSpending);
          if (rem <= prog.targetSpending * 0.25 && rem > 0) {
            nearRewardAlert = {
              programName: prog.name,
              remaining: `Spend ${currentTenant.currency.symbol}${rem} more to unlock ${prog.rewardValueTitle}!`,
            };
          }
        }
      }

      // RULE TYPE D: Item Specific (e.g. Buy 5 Cappuccinos -> Get 1 Free Cappuccino)
      else if (prog.type === "ITEM_SPECIFIC" && prog.specificItemName && prog.targetCount) {
        const matchingItemsCount = orderData.items
          .filter((i) => i.name.toLowerCase().includes(prog.specificItemName!.toLowerCase()))
          .reduce((sum, i) => sum + i.quantity, 0);

        if (matchingItemsCount > 0) {
          const newVal = currentVal + matchingItemsCount;
          updatedProgress[prog.id] = newVal;

          if (newVal >= prog.targetCount && Math.floor(newVal / prog.targetCount) > Math.floor(currentVal / prog.targetCount)) {
            const rewardExpiry = new Date();
            rewardExpiry.setDate(rewardExpiry.getDate() + (prog.expiryDays || 30));

            const newRew: AvailableReward = {
              id: `rew-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
              programId: prog.id,
              programName: prog.name,
              rewardTitle: prog.rewardValueTitle,
              rewardType: "FREE_ITEM",
              freeItemName: prog.freeItemName || prog.specificItemName,
              unlockedAt: nowIso,
              expiresAt: rewardExpiry.toISOString(),
              isUsed: false,
            };
            newlyUnlockedRewards.push(newRew);
          }
        }
      }
    });

    // Update customer stats
    const newTotalOrders = cust.totalOrders + 1;
    const newTotalSpent = cust.totalSpent + finalBill;
    const newAOV = Math.round(newTotalSpent / newTotalOrders);

    let newTier = cust.tier;
    if (newTotalSpent > 10000 || newTotalOrders >= 20) newTier = "PLATINUM";
    else if (newTotalSpent > 5000 || newTotalOrders >= 10) newTier = "GOLD";
    else if (newTotalSpent > 2000 || newTotalOrders >= 4) newTier = "SILVER";

    // Auto-generate message
    let generatedMessage: CustomerMessage | undefined = undefined;
    if (newlyUnlockedRewards.length > 0 && currentTenant.settings.autoSendRewardUnlockedSMS) {
      const topRew = newlyUnlockedRewards[0];
      generatedMessage = {
        id: `msg-${Date.now()}`,
        customerId: cust.id,
        customerName: cust.name,
        tenantId: currentTenantId,
        trigger: "REWARD_UNLOCKED",
        channel: "SMS",
        recipientPhone: cust.phone,
        content: `Hi ${cust.name}! 🎉 Congratulations! You've unlocked ${topRew.rewardTitle} from ${currentTenant.name}. Valid for 30 days. Show your phone to redeem!`,
        timestamp: nowIso,
        status: "DELIVERED",
        orderBillNumber: orderData.billNumber,
      };
    } else if (nearRewardAlert && currentTenant.settings.autoSendNearRewardSMS) {
      generatedMessage = {
        id: `msg-${Date.now()}`,
        customerId: cust.id,
        customerName: cust.name,
        tenantId: currentTenantId,
        trigger: "REWARD_ALMOST_REACHED",
        channel: "SMS",
        recipientPhone: cust.phone,
        content: `Hi ${cust.name} 👋 Your latest bill at ${currentTenant.name} was ${currentTenant.currency.symbol}${finalBill}. Total visits: ${newTotalOrders}. ${nearRewardAlert.remaining} 🎁`,
        timestamp: nowIso,
        status: "DELIVERED",
        orderBillNumber: orderData.billNumber,
      };
    } else if (currentTenant.settings.autoSendPurchaseSMS) {
      generatedMessage = {
        id: `msg-${Date.now()}`,
        customerId: cust.id,
        customerName: cust.name,
        tenantId: currentTenantId,
        trigger: "AFTER_PURCHASE",
        channel: "SMS",
        recipientPhone: cust.phone,
        content: `Thank you for visiting ${currentTenant.name}! Bill: ${currentTenant.currency.symbol}${finalBill}. Total spent: ${currentTenant.currency.symbol}${newTotalSpent}. See you again soon!`,
        timestamp: nowIso,
        status: "DELIVERED",
        orderBillNumber: orderData.billNumber,
      };
    }

    const updatedCustomer: Customer = {
      ...cust,
      totalOrders: newTotalOrders,
      totalSpent: newTotalSpent,
      averageOrderValue: newAOV,
      tier: newTier,
      lastPurchaseDate: nowIso.split("T")[0],
      programProgress: updatedProgress,
      rewards: [...cust.rewards, ...newlyUnlockedRewards],
      messageHistory: generatedMessage ? [generatedMessage, ...cust.messageHistory] : cust.messageHistory,
    };

    const newOrder: Order = {
      id: `ord-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      billNumber: orderData.billNumber,
      tenantId: currentTenantId,
      branchId: orderData.branchId || currentBranchId !== "ALL" ? orderData.branchId || currentBranchId : currentTenant.branches[0]?.id,
      customerId: cust.id,
      customerName: cust.name,
      customerPhone: cust.phone,
      items: orderData.items.map((i, idx) => ({ id: `it-${idx}`, ...i })),
      subtotal,
      discount: orderData.discount || 0,
      finalBill,
      paymentMethod: orderData.paymentMethod,
      staffId: (activeStaffOverride || currentStaff).id,
      staffName: (activeStaffOverride || currentStaff).name,
      notes: orderData.notes,
      date: nowIso,
      appliedRewardId: orderData.appliedRewardId,
      appliedRewardTitle,
      unlockedRewards: newlyUnlockedRewards.map((r) => r.rewardTitle),
      nearRewardAlert,
    };

    setAllCustomers((prev) => prev.map((c) => (c.id === cust.id ? updatedCustomer : c)));
    setAllOrders((prev) => [newOrder, ...prev]);

    logAudit("ORDER_CREATED", "ORDER", `Saved bill ${orderData.billNumber} for ${cust.name} (${currentTenant.currency.symbol}${finalBill}). Payment: ${orderData.paymentMethod}.`, orderData.billNumber, cust.id);

    const result: OrderResult = {
      order: newOrder,
      unlockedRewards: newlyUnlockedRewards,
      nearRewardAlert,
      generatedMessage,
    };

    // Confetti celebration if reward unlocked!
    if (newlyUnlockedRewards.length > 0) {
      try {
        confetti({
          particleCount: 80,
          spread: 70,
          origin: { y: 0.6 },
        });
      } catch {}
    }

    setCelebrationData(result);
    return result;
  };

  // Edit Bill with strict audit tracking
  const updateOrderBill = (orderId: string, newFinalBill: number, reason: string) => {
    const order = allOrders.find((o) => o.id === orderId);
    if (!order) return;

    const oldBill = order.finalBill;
    const diff = newFinalBill - oldBill;

    setAllOrders((prev) =>
      prev.map((o) => {
        if (o.id === orderId) {
          return { ...o, finalBill: newFinalBill };
        }
        return o;
      })
    );

    // Adjust customer totalSpent
    setAllCustomers((prev) =>
      prev.map((c) => {
        if (c.id === order.customerId) {
          const newTotalSpent = Math.max(0, c.totalSpent + diff);
          const newAOV = Math.round(newTotalSpent / Math.max(1, c.totalOrders));
          return { ...c, totalSpent: newTotalSpent, averageOrderValue: newAOV };
        }
        return c;
      })
    );

    logAudit("BILL_EDIT", "BILL_EDIT", `Bill ${order.billNumber} edited from ${currentTenant.currency.symbol}${oldBill} to ${currentTenant.currency.symbol}${newFinalBill}. Reason: ${reason}`, order.billNumber, order.customerId);
  };

  // Loyalty Programs CRUD
  const addLoyaltyProgram = (program: Omit<LoyaltyProgram, "id" | "tenantId" | "createdAt">) => {
    const newProg: LoyaltyProgram = {
      ...program,
      id: `prog-${Date.now()}`,
      tenantId: currentTenantId,
      createdAt: new Date().toISOString(),
    };
    setAllLoyaltyPrograms((prev) => [newProg, ...prev]);
    logAudit("LOYALTY_PROGRAM_CREATED", "SETTINGS", `Created loyalty rule: ${program.name} (${program.type})`);
  };

  const toggleLoyaltyProgram = (id: string) => {
    setAllLoyaltyPrograms((prev) =>
      prev.map((p) => {
        if (p.id === id) {
          const updated = { ...p, active: !p.active };
          logAudit("LOYALTY_PROGRAM_TOGGLED", "SETTINGS", `Toggled loyalty program '${p.name}' to ${updated.active ? "ACTIVE" : "PAUSED"}`);
          return updated;
        }
        return p;
      })
    );
  };

  const deleteLoyaltyProgram = (id: string) => {
    const p = allLoyaltyPrograms.find((lp) => lp.id === id);
    setAllLoyaltyPrograms((prev) => prev.filter((lp) => lp.id !== id));
    logAudit("LOYALTY_PROGRAM_DELETED", "SETTINGS", `Deleted loyalty program: ${p?.name || id}`);
  };

  // Redeem Reward manually in Wallet
  const redeemReward = (customerId: string, rewardId: string, billNumber?: string) => {
    const cust = customers.find((c) => c.id === customerId);
    if (!cust) return false;

    let rewardTitle = "";
    const updatedRewards = cust.rewards.map((r) => {
      if (r.id === rewardId && !r.isUsed) {
        rewardTitle = r.rewardTitle;
        return {
          ...r,
          isUsed: true,
          usedAt: new Date().toISOString(),
          usedOrderBillNumber: billNumber || "MANUAL_CHECKOUT",
          usedStaffName: (activeStaffOverride || currentStaff).name,
        };
      }
      return r;
    });

    setAllCustomers((prev) => prev.map((c) => (c.id === customerId ? { ...c, rewards: updatedRewards } : c)));
    logAudit("REWARD_REDEEMED", "REWARD", `Staff redeemed '${rewardTitle}' for ${cust.name}.`, billNumber, customerId);
    return true;
  };

  // Offers CRUD
  const addOffer = (offer: Omit<Offer, "id" | "tenantId" | "createdAt" | "currentRedemptions">) => {
    const newOffer: Offer = {
      ...offer,
      id: `off-${Date.now()}`,
      tenantId: currentTenantId,
      currentRedemptions: 0,
      createdAt: new Date().toISOString(),
    };
    setAllOffers((prev) => [newOffer, ...prev]);
    logAudit("OFFER_CREATED", "OFFER", `Created promotion offer: ${offer.name}`);
  };

  const toggleOfferStatus = (id: string) => {
    setAllOffers((prev) =>
      prev.map((o) => {
        if (o.id === id) {
          const nextStatus = o.status === "ACTIVE" ? "PAUSED" : "ACTIVE";
          logAudit("OFFER_TOGGLED", "OFFER", `Changed offer '${o.name}' status to ${nextStatus}`);
          return { ...o, status: nextStatus };
        }
        return o;
      })
    );
  };

  const deleteOffer = (id: string) => {
    const off = allOffers.find((o) => o.id === id);
    setAllOffers((prev) => prev.filter((o) => o.id !== id));
    logAudit("OFFER_DELETED", "OFFER", `Deleted offer: ${off?.name || id}`);
  };

  // Messaging & Templates
  const addMessageTemplate = (template: Omit<MessageTemplate, "id">) => {
    const newTpl: MessageTemplate = {
      ...template,
      id: `tpl-${Date.now()}`,
      tenantId: currentTenantId,
    };
    setMessageTemplates((prev) => [newTpl, ...prev]);
    logAudit("MESSAGE_TEMPLATE_CREATED", "SETTINGS", `Created message template: ${template.name}`);
  };

  const updateMessageTemplate = (id: string, body: string) => {
    setMessageTemplates((prev) =>
      prev.map((t) => {
        if (t.id === id) {
          return { ...t, body };
        }
        return t;
      })
    );
  };

  const createCampaign = (campaignData: Omit<Campaign, "id" | "tenantId" | "createdAt" | "deliveredCount">) => {
    const newCamp: Campaign = {
      ...campaignData,
      id: `camp-${Date.now()}`,
      tenantId: currentTenantId,
      deliveredCount: campaignData.status === "SENT" ? campaignData.recipientsCount : 0,
      createdAt: new Date().toISOString(),
    };
    setCampaigns((prev) => [newCamp, ...prev]);
    logAudit("CAMPAIGN_CREATED", "OFFER", `Scheduled campaign '${campaignData.name}' to ${campaignData.recipientsCount} recipients.`);
  };

  const sendCampaignNow = (campaignId: string) => {
    const camp = campaigns.find((c) => c.id === campaignId);
    if (!camp) return;

    const targetCusts = getCustomerSegments(camp.targetSegment);
    const nowIso = new Date().toISOString();

    const newMessages: CustomerMessage[] = targetCusts.map((c) => ({
      id: `msg-camp-${Date.now()}-${c.id}`,
      customerId: c.id,
      customerName: c.name,
      tenantId: currentTenantId,
      trigger: "CUSTOM_CAMPAIGN",
      channel: camp.channel,
      recipientPhone: c.phone,
      content: camp.messageContent.replace(/\{CUSTOMER_NAME\}/g, c.name).replace(/\{BUSINESS_NAME\}/g, currentTenant.name),
      timestamp: nowIso,
      status: "DELIVERED",
    }));

    // Append to customer histories
    setAllCustomers((prev) =>
      prev.map((c) => {
        const msg = newMessages.find((m) => m.customerId === c.id);
        if (msg) {
          return { ...c, messageHistory: [msg, ...c.messageHistory] };
        }
        return c;
      })
    );

    setCampaigns((prev) =>
      prev.map((c) => {
        if (c.id === campaignId) {
          return { ...c, status: "SENT", deliveredCount: targetCusts.length };
        }
        return c;
      })
    );

    logAudit("CAMPAIGN_DISPATCHED", "OFFER", `Sent campaign '${camp.name}' to ${targetCusts.length} ${camp.targetSegment} customers.`);
  };

  const sendManualMessage = (customerId: string, channel: MessageChannel, text: string, trigger: MessageTrigger = "CUSTOM_CAMPAIGN") => {
    const cust = customers.find((c) => c.id === customerId);
    if (!cust) throw new Error("Customer not found");

    const newMsg: CustomerMessage = {
      id: `msg-${Date.now()}`,
      customerId: cust.id,
      customerName: cust.name,
      tenantId: currentTenantId,
      trigger,
      channel,
      recipientPhone: cust.phone,
      recipientEmail: cust.email,
      content: text,
      timestamp: new Date().toISOString(),
      status: "DELIVERED",
    };

    setAllCustomers((prev) =>
      prev.map((c) => {
        if (c.id === customerId) {
          return { ...c, messageHistory: [newMsg, ...c.messageHistory] };
        }
        return c;
      })
    );

    logAudit("MESSAGE_SENT", "SETTINGS", `Sent ${channel} message to ${cust.name} (${cust.phone})`, undefined, customerId);
    return newMsg;
  };

  // Staff Management
  const addStaffMember = (staff: Omit<StaffMember, "id" | "tenantId" | "createdAt">) => {
    const newStaff: StaffMember = {
      ...staff,
      id: `staff-${Date.now()}`,
      tenantId: currentTenantId,
      createdAt: new Date().toISOString(),
    };
    setAllStaff((prev) => [...prev, newStaff]);
    logAudit("STAFF_CREATED", "STAFF", `Added new staff member: ${staff.name} (${staff.role})`);
  };

  const toggleStaffStatus = (id: string) => {
    setAllStaff((prev) =>
      prev.map((s) => {
        if (s.id === id) {
          return { ...s, active: !s.active };
        }
        return s;
      })
    );
  };

  // Plan Upgrade
  const upgradePlan = (planId: PlanType) => {
    const selectedPlan = SUBSCRIPTION_PLANS.find((p) => p.id === planId);
    if (!selectedPlan) return;

    setTenants((prev) =>
      prev.map((t) => {
        if (t.id === currentTenantId) {
          return {
            ...t,
            plan: planId,
            customerLimit: selectedPlan.customerLimit,
            features: {
              ...t.features,
              automatedMessaging: planId !== "FREE",
              customerSegmentation: planId !== "FREE",
              multipleBranches: planId === "BUSINESS" || planId === "ENTERPRISE",
              whatsAppMessaging: planId !== "FREE" && planId !== "STARTER",
              aiGenerator: true,
            },
          };
        }
        return t;
      })
    );

    logAudit("PLAN_UPGRADED", "SETTINGS", `Upgraded plan to ${selectedPlan.name} (${selectedPlan.customerLimit} customer capacity).`);
    setShowLimitModal(false);
  };

  const updateTenantSettings = (settings: Partial<TenantRestaurant["settings"]>) => {
    setTenants((prev) =>
      prev.map((t) => {
        if (t.id === currentTenantId) {
          return { ...t, settings: { ...t.settings, ...settings } };
        }
        return t;
      })
    );
    logAudit("SETTINGS_UPDATED", "SETTINGS", "Updated restaurant settings and messaging configuration.");
  };

  const updateTenantFeatures = (features: Partial<TenantRestaurant["features"]>) => {
    setTenants((prev) =>
      prev.map((t) => {
        if (t.id === currentTenantId) {
          return { ...t, features: { ...t.features, ...features } };
        }
        return t;
      })
    );
  };

  // Super Admin Tools
  const toggleTenantSuspension = (tenantId: string) => {
    setTenants((prev) =>
      prev.map((t) => {
        if (t.id === tenantId) {
          const nextStatus = t.status === "ACTIVE" ? "SUSPENDED" : "ACTIVE";
          return { ...t, status: nextStatus };
        }
        return t;
      })
    );
  };

  const updateTenantPlanByAdmin = (tenantId: string, plan: PlanType) => {
    const targetPlan = SUBSCRIPTION_PLANS.find((p) => p.id === plan);
    setTenants((prev) =>
      prev.map((t) => {
        if (t.id === tenantId) {
          return {
            ...t,
            plan,
            customerLimit: targetPlan?.customerLimit || t.customerLimit,
          };
        }
        return t;
      })
    );
  };

  const updateTenantCustomerLimitByAdmin = (tenantId: string, limit: number) => {
    setTenants((prev) =>
      prev.map((t) => {
        if (t.id === tenantId) {
          return { ...t, customerLimit: limit };
        }
        return t;
      })
    );
  };

  const impersonateTenant = (tenantId: string) => {
    setCurrentTenantId(tenantId);
    setCurrentBranchId("ALL");
    setIsSuperAdmin(false);
    setViewMode("DASHBOARD");
    setActiveNavTab("dashboard");
    logAudit("SUPER_ADMIN_IMPERSONATION", "AUTH", `Super Admin logged into tenant session (${tenantId}).`);
  };

  return (
    <AppContext.Provider
      value={{
        viewMode,
        setViewMode,
        activeNavTab,
        setActiveNavTab,
        isSuperAdmin,
        setIsSuperAdmin,
        isLandingPageMode: viewMode === "LANDING",
        isSuperAdminMode: viewMode === "SUPER_ADMIN",
        isCashierPosMode: viewMode === "CASHIER_POS",
        isCustomerPortalMode: viewMode === "CUSTOMER_PORTAL",
        authenticatedSession,
        activeCustomerId,
        setActiveCustomerId,
        currentCustomer,
        isLoginModalOpen,
        loginModalTab,
        openLoginModal,
        closeLoginModal,
        loginAsOwner,
        loginAsCashier,
        loginAsCustomer,
        loginAsSuperAdmin,
        logout,
        isQuickOrderOpen,
        setIsQuickOrderOpen,
        tenants,
        currentTenantId,
        currentTenant,
        setCurrentTenantId,
        currentBranchId,
        setCurrentBranchId,
        currentStaff: activeStaffOverride || currentStaff,
        setCurrentStaff: setActiveStaffOverride,
        staffList,
        registerRestaurant,
        updateTenantSettings,
        updateTenantFeatures,
        customers,
        allPlatformCustomers: allCustomers,
        addCustomer,
        updateCustomer,
        deleteCustomer,
        importCustomersCSV,
        getCustomerSegments,
        getNearRewardCustomers,
        orders,
        addOrder,
        updateOrderBill,
        loyaltyPrograms,
        addLoyaltyProgram,
        toggleLoyaltyProgram,
        deleteLoyaltyProgram,
        redeemReward,
        offers,
        addOffer,
        toggleOfferStatus,
        deleteOffer,
        messageTemplates,
        addMessageTemplate,
        updateMessageTemplate,
        campaigns: tenantCampaigns,
        createCampaign,
        sendCampaignNow,
        sendManualMessage,
        allMessages,
        addStaffMember,
        toggleStaffStatus,
        auditLogs: auditLogs.filter((a) => a.tenantId === currentTenantId),
        subscriptionPlans: SUBSCRIPTION_PLANS,
        upgradePlan,
        showLimitModal,
        setShowLimitModal,
        celebrationData,
        setCelebrationData,
        toggleTenantSuspension,
        updateTenantPlanByAdmin,
        updateTenantCustomerLimitByAdmin,
        impersonateTenant,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error("useApp must be used within an AppProvider");
  }
  return context;
};
