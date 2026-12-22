export type BusinessType =
  | "☕ Coffee Shop"
  | "🍔 Burger Shop"
  | "🍕 Pizza Shop"
  | "🥤 Juice Bar"
  | "🍗 Fast Food"
  | "🍰 Bakery"
  | "🍨 Dessert Shop"
  | "🍜 Restaurant"
  | "🥘 Café"
  | "🍱 Cloud Kitchen"
  | "🧋 Bubble Tea Shop"
  | "🍽️ Catering Business"
  | "🥪 Sandwich Shop"
  | "🍦 Ice Cream Shop"
  | "Other";

export type CustomerSegment =
  | "ALL"
  | "VIP"
  | "LOYAL"
  | "NEW"
  | "AT_RISK"
  | "INACTIVE"
  | "REWARD_READY"
  | "NEAR_REWARD";

export type CustomerTier = "BRONZE" | "SILVER" | "GOLD" | "PLATINUM";

export type PlanType = "FREE" | "STARTER" | "GROWTH" | "BUSINESS" | "ENTERPRISE";

export type RuleType =
  | "PURCHASE_COUNT"
  | "SPENDING_BASED"
  | "FRACTIONAL_BILL"
  | "ITEM_SPECIFIC"
  | "CATEGORY_BASED"
  | "TIME_BASED"
  | "FIRST_PURCHASE"
  | "REFERRAL";

export type LoyaltyRuleType = RuleType;
export type RewardType = "FREE_ITEM" | "PERCENT_DISCOUNT" | "FLAT_DISCOUNT" | "VOUCHER";
export type OfferType = "BUY_X_GET_Y" | "SPEND_AND_SAVE" | "FLASH_DEAL" | "BIRTHDAY_SPECIAL" | "CUSTOM" | string;
export type AuditLogAction = string;

export type MessageChannel = "SMS" | "EMAIL" | "WHATSAPP";

export type MessageTrigger =
  | "AFTER_PURCHASE"
  | "REWARD_ALMOST_REACHED"
  | "REWARD_UNLOCKED"
  | "REWARD_EXPIRING"
  | "INACTIVE_CUSTOMER"
  | "BIRTHDAY"
  | "FIRST_PURCHASE"
  | "CUSTOM_CAMPAIGN";

export type MessageStatus = "DELIVERED" | "SENT" | "FAILED" | "PENDING";

export type StaffRole = "OWNER" | "MANAGER" | "CASHIER" | "STAFF";

export type AppViewMode = "LANDING" | "DASHBOARD" | "SUPER_ADMIN" | "CASHIER_POS" | "CUSTOMER_PORTAL";
export type LoginRole = "OWNER" | "MANAGER" | "CASHIER" | "CUSTOMER" | "SUPER_ADMIN";

export interface AuthenticatedSession {
  role: LoginRole;
  id: string;
  name: string;
  email?: string;
  phone?: string;
  tenantId?: string;
  tenantName?: string;
  branchId?: string;
  avatar?: string;
}

export interface Branch {
  id: string;
  name: string;
  code: string;
  address: string;
  phone: string;
  isDefault?: boolean;
}

export interface StaffMember {
  id: string;
  tenantId: string;
  name: string;
  email: string;
  phone: string;
  role: StaffRole;
  branchId?: string;
  active: boolean;
  pinCode?: string;
  createdAt: string;
}

export interface CustomerMessage {
  id: string;
  customerId: string;
  customerName: string;
  tenantId: string;
  trigger: MessageTrigger;
  channel: MessageChannel;
  recipientPhone: string;
  recipientEmail?: string;
  content: string;
  timestamp: string;
  status: MessageStatus;
  orderBillNumber?: string;
}

export interface AvailableReward {
  id: string;
  programId: string;
  programName: string;
  rewardTitle: string;
  rewardType: "FREE_ITEM" | "PERCENT_DISCOUNT" | "FLAT_DISCOUNT" | "VOUCHER";
  discountAmount?: number;
  discountPercent?: number;
  freeItemName?: string;
  unlockedAt: string;
  expiresAt: string;
  isUsed: boolean;
  usedAt?: string;
  usedOrderBillNumber?: string;
  usedStaffName?: string;
}

export interface Customer {
  id: string;
  tenantId: string;
  branchId?: string;
  name: string;
  phone: string;
  email?: string;
  gender?: "MALE" | "FEMALE" | "OTHER" | "PREFER_NOT_TO_SAY";
  birthday?: string;
  customerType: string; // "Regular", "Office", "Student", etc.
  notes?: string;
  tags: string[];
  createdAt: string;
  firstPurchaseDate: string;
  lastPurchaseDate: string;
  totalOrders: number;
  totalSpent: number;
  averageOrderValue: number;
  tier: CustomerTier;
  // Map of programId -> current count or current spending in active cycle
  programProgress: Record<string, number>;
  rewards: AvailableReward[];
  messageHistory: CustomerMessage[];
}

export interface OrderItem {
  id: string;
  name: string;
  category: string;
  price: number;
  quantity: number;
}

export interface Order {
  id: string;
  billNumber: string;
  tenantId: string;
  branchId?: string;
  customerId: string;
  customerName: string;
  customerPhone: string;
  items: OrderItem[];
  subtotal: number;
  discount: number;
  finalBill: number;
  paymentMethod: "CASH" | "CARD" | "BKASH" | "NAGAD" | "ONLINE" | "OTHER";
  staffId: string;
  staffName: string;
  notes?: string;
  date: string;
  appliedRewardId?: string;
  appliedRewardTitle?: string;
  unlockedRewards?: string[];
  nearRewardAlert?: {
    programName: string;
    remaining: string;
  };
}

export interface LoyaltyProgram {
  id: string;
  tenantId: string;
  name: string;
  icon: string;
  type: RuleType;
  description: string;
  // Requirements
  targetCount?: number; // e.g. 10 purchases
  targetSpending?: number; // e.g. 5000 ৳
  fractionalPercent?: number; // e.g. 10% of total 10 purchases
  specificItemName?: string; // e.g. "Cappuccino"
  specificCategory?: string; // e.g. "Beverages"
  timeConditionDays?: string[]; // e.g. ["Monday", "Friday"]
  firstPurchaseMinBill?: number; // e.g. 500
  referralRewardAmount?: number; // e.g. 100
  // Reward details
  rewardType: "FREE_ITEM" | "PERCENT_DISCOUNT" | "FLAT_DISCOUNT" | "VOUCHER";
  rewardValueTitle: string; // e.g. "1 Free Burger" or "10% Discount"
  discountPercent?: number;
  flatDiscountAmount?: number;
  freeItemName?: string;
  // Rules & Expiry
  expiryDays: number;
  minPurchaseRequired?: number;
  active: boolean;
  createdAt: string;
}

export interface Offer {
  id: string;
  tenantId: string;
  name: string;
  type: string;
  startDate: string;
  endDate: string;
  eligibility: string;
  reward: string;
  status: "ACTIVE" | "PAUSED" | "EXPIRED" | "ARCHIVED";
  redemptionLimit?: number;
  currentRedemptions: number;
  minPurchase?: number;
  targetSegment: string;
  messageCopy: string;
  createdAt: string;
}

export interface MessageTemplate {
  id: string;
  tenantId?: string; // null if system default
  name: string;
  trigger: MessageTrigger;
  channel: MessageChannel;
  body: string;
  isSystemDefault: boolean;
  availableTier: PlanType;
}

export interface Campaign {
  id: string;
  tenantId: string;
  name: string;
  targetSegment: CustomerSegment;
  templateId: string;
  channel: MessageChannel;
  scheduledDate: string;
  isRecurring: boolean;
  recurringSchedule?: string; // e.g. "Every Friday at 5 PM"
  status: "DRAFT" | "SCHEDULED" | "SENT" | "CANCELLED";
  recipientsCount: number;
  deliveredCount: number;
  messageContent: string;
  createdAt: string;
}

export interface AuditLog {
  id: string;
  tenantId: string;
  timestamp: string;
  actorName: string;
  actorRole: StaffRole;
  action: string;
  category: "ORDER" | "REWARD" | "CUSTOMER" | "OFFER" | "SETTINGS" | "BILL_EDIT" | "STAFF" | "AUTH";
  details: string;
  billNumber?: string;
  customerId?: string;
}

export interface TenantSettings {
  defaultRewardExpiryDays: number;
  minPurchaseForLoyalty: number;
  allowMultipleRewardsPerOrder: boolean;
  duplicateBillProtection: boolean;
  duplicatePhoneProtection: boolean;
  requireStaffPinForRedemption: boolean;
  branchLoyaltyScope: "CHAIN_WIDE" | "BRANCH_SPECIFIC";
  smsProvider: "RetainBite SMS Gateway (Default)" | "Twilio" | "Infobip" | "GreenWeb BD";
  smsSenderId: string;
  emailProvider: "RetainBite Mail" | "SendGrid" | "Postmark";
  whatsAppEnabled: boolean;
  autoSendPurchaseSMS: boolean;
  autoSendRewardUnlockedSMS: boolean;
  autoSendNearRewardSMS: boolean;
  autoSendBirthdaySMS: boolean;
}

export interface TenantRestaurant {
  id: string;
  name: string;
  ownerName: string;
  phone: string;
  email: string;
  businessType: BusinessType;
  address: string;
  country: string;
  currency: {
    symbol: string;
    code: string;
  };
  logo?: string;
  timezone: string;
  createdAt: string;
  plan: PlanType;
  status: "ACTIVE" | "TRIAL" | "SUSPENDED";
  customerLimit: number;
  branches: Branch[];
  settings: TenantSettings;
  features: {
    loyaltySystem: boolean;
    smsMessaging: boolean;
    emailMessaging: boolean;
    whatsAppMessaging: boolean;
    pdfReports: boolean;
    customerSegmentation: boolean;
    multipleBranches: boolean;
    staffAccounts: boolean;
    referralSystem: boolean;
    aiGenerator: boolean;
  };
}

export interface SubscriptionPlan {
  id: PlanType;
  name: string;
  priceMonthly: number;
  priceYearly: number;
  currencySymbol: string;
  customerLimit: number;
  staffLimit: number;
  programsLimit: number | "UNLIMITED";
  features: string[];
  badge?: string;
  popular?: boolean;
}

export interface SuperAdminStats {
  totalRestaurants: number;
  activeRestaurants: number;
  freeRestaurants: number;
  paidRestaurants: number;
  trialRestaurants: number;
  mrr: number;
  arr: number;
  churnRate: number;
  totalPlatformCustomers: number;
  totalPlatformOrders: number;
  totalMessagesSent: number;
}
