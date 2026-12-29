/**
 * HostelMate Enterprise v4.0 — Grouped Navigation & Information Architecture
 * 
 * Defines structured menu hierarchies for Desktop Sidebar and 5-Tab Mobile Navigation.
 */
import { isSaaSBillingEnabled } from "../../config/featureFlags";

const BILLING_KEYS = new Set(["subscription", "subscriptions", "revenue", "finance", "plans"]);
const BILLING_HREFS = new Set([
  "/owner/subscription",
  "/admin/subscriptions",
  "/admin/revenue",
  "/admin/finance",
]);

export const isBillingItem = (item) => {
  if (!item) return false;
  const key = (item.key || "").toLowerCase();
  const href = (item.href || "").toLowerCase();
  if (BILLING_KEYS.has(key)) return true;
  if (BILLING_HREFS.has(href)) return true;
  if (href.includes("/subscription") || href.includes("/admin/revenue") || href.includes("/admin/finance")) {
    return true;
  }
  return false;
};

export const filterSections = (sections) => {
  if (!Array.isArray(sections)) return [];
  if (isSaaSBillingEnabled()) return sections;
  return sections
    .map((sec) => ({
      ...sec,
      items: (sec.items || []).filter((item) => !isBillingItem(item)),
    }))
    .filter((sec) => sec.items.length > 0);
};

export const filterMobileItems = (items) => {
  if (!Array.isArray(items)) return [];
  if (isSaaSBillingEnabled()) return items;
  return items.filter((item) => !isBillingItem(item));
};

export const rawOwnerMenuItems = [
  { section: 'Dashboard', items: [
    { key: 'dashboard', label: 'Dashboard', icon: 'Home', href: '/owner/dashboard' },
    { key: 'analytics', label: 'Analytics', icon: 'BarChart3', href: '/owner/business-intelligence' },
  ]},
  { section: 'Operations', items: [
    { key: 'residents', label: 'Residents', icon: 'Users', href: '/residents' },
    { key: 'rooms', label: 'Rooms & Beds', icon: 'BedDouble', href: '/rooms' },
    { key: 'admissions', label: 'Admissions', icon: 'UserPlus', href: '/admissions', badgeKey: 'pendingAdmissions' },
    { key: 'payments', label: 'Payments', icon: 'Wallet', href: '/payments' },
    { key: 'expenses', label: 'Expenses', icon: 'Receipt', href: '/owner/expense-dashboard' },
  ]},
  { section: 'Management', items: [
    { key: 'hostels', label: 'My Hostels', icon: 'Building2', href: '/owner/hostels' },
    { key: 'staff', label: 'Staff Management', icon: 'UserCog', href: '/owner/staff-management' },
    { key: 'reports', label: 'Reports', icon: 'FileText', href: '/reports' },
    { key: 'settings', label: 'Hostel Settings', icon: 'Building', href: '/owner/settings' },
    { key: 'subscription', label: 'Subscription', icon: 'CreditCard', href: '/owner/subscription' },
    { key: 'profile', label: 'Profile', icon: 'User', href: '/owner/profile' },
  ]},
  { section: 'Advanced', items: [
    { key: 'ai', label: 'AI Insights', icon: 'Sparkles', href: '/owner/ai-insights' },
    { key: 'storage', label: 'Cloud Storage', icon: 'HardDrive', href: '/owner/storage-center' },
    { key: 'marketplace', label: 'Marketplace', icon: 'Store', href: '/owner/marketplace' },
    { key: 'developer', label: 'Developer Console', icon: 'Code', href: '/owner/developer-console' },
  ]},
];

export const ownerMenuItems = filterSections(rawOwnerMenuItems);

export const rawOwnerMobileItems = [
  { key: 'home', label: 'Home', icon: 'Home', href: '/owner/dashboard' },
  { key: 'residents', label: 'Residents', icon: 'Users', href: '/residents' },
  { key: 'payments', label: 'Payments', icon: 'CreditCard', href: '/payments' },
  { key: 'more', label: 'More', icon: 'Menu', href: 'more' },
];

export const ownerMobileItems = filterMobileItems(rawOwnerMobileItems);

export const wardenMenuItems = [
  { section: 'Operations', items: [
    { key: 'dashboard', label: 'Overview', icon: 'Home', href: '/warden/dashboard' },
    { key: 'residents', label: 'Residents', icon: 'Users', href: '/warden/dashboard?tab=residents' },
    { key: 'rooms', label: 'Rooms & Beds', icon: 'BedDouble', href: '/warden/dashboard?tab=rooms' },
    { key: 'complaints', label: 'Complaints', icon: 'AlertCircle', href: '/warden/dashboard?tab=complaints' },
    { key: 'notifications', label: 'Notifications', icon: 'Bell', href: '/warden/notifications' },
  ]},
];

export const wardenMobileItems = [
  { key: 'home', label: 'Overview', icon: 'Home', href: '/warden/dashboard' },
  { key: 'residents', label: 'Residents', icon: 'Users', href: '/warden/dashboard?tab=residents' },
  { key: 'rooms', label: 'Rooms', icon: 'BedDouble', href: '/warden/dashboard?tab=rooms' },
  { key: 'complaints', label: 'Issues', icon: 'AlertCircle', href: '/warden/dashboard?tab=complaints' },
];

export const cookMenuItems = [
  { section: 'Kitchen', items: [
    { key: 'dashboard', label: 'Overview', icon: 'Home', href: '/cook/dashboard' },
    { key: 'menu', label: 'Meal Menu', icon: 'UtensilsCrossed', href: '/cook/dashboard?tab=menu' },
    { key: 'attendance', label: 'Meal Attendance', icon: 'ClipboardList', href: '/cook/dashboard?tab=attendance' },
    { key: 'inventory', label: 'Inventory', icon: 'Package', href: '/cook/dashboard?tab=inventory' },
    { key: 'waste', label: 'Waste Logs', icon: 'Trash2', href: '/cook/dashboard?tab=waste' },
    { key: 'notifications', label: 'Notifications', icon: 'Bell', href: '/cook/notifications' },
  ]},
];

export const cookMobileItems = [
  { key: 'home', label: 'Overview', icon: 'Home', href: '/cook/dashboard' },
  { key: 'menu', label: 'Menu', icon: 'UtensilsCrossed', href: '/cook/dashboard?tab=menu' },
  { key: 'attendance', label: 'Meals', icon: 'ClipboardList', href: '/cook/dashboard?tab=attendance' },
  { key: 'inventory', label: 'Stock', icon: 'Package', href: '/cook/dashboard?tab=inventory' },
];

export const accountantMenuItems = [
  { section: 'Main', items: [
    { key: 'dashboard', label: 'Dashboard', icon: 'Home', href: '/accountant/dashboard' },
    { key: 'payments', label: 'Payments', icon: 'Wallet', href: '/accountant/payments' },
    { key: 'expenses', label: 'Expenses', icon: 'Receipt', href: '/accountant/expenses' },
    { key: 'reports', label: 'Reports', icon: 'FileText', href: '/accountant/reports' },
  ]},
];

export const accountantMobileItems = [
  { key: 'home', label: 'Home', icon: 'Home', href: '/accountant/dashboard' },
  { key: 'payments', label: 'Payments', icon: 'Wallet', href: '/accountant/payments' },
  { key: 'expenses', label: 'Expenses', icon: 'Receipt', href: '/accountant/expenses' },
  { key: 'reports', label: 'Reports', icon: 'FileText', href: '/accountant/reports' },
];

export const residentMenuItems = [
  { section: 'Main', items: [
    { key: 'dashboard', label: 'Dashboard', icon: 'Home', href: '/resident/dashboard' },
    { key: 'payments', label: 'Payments', icon: 'Wallet', href: '/resident/payments' },
    { key: 'complaints', label: 'Complaints', icon: 'MessageSquare', href: '/resident/complaints' },
    { key: 'profile', label: 'Profile', icon: 'User', href: '/resident/profile' },
  ]},
];

export const residentMobileItems = [
  { key: 'home', label: 'Home', icon: 'Home', href: '/resident/dashboard' },
  { key: 'payments', label: 'Payments', icon: 'Wallet', href: '/resident/payments' },
  { key: 'complaints', label: 'Complaints', icon: 'MessageSquare', href: '/resident/complaints' },
  { key: 'profile', label: 'Profile', icon: 'User', href: '/resident/profile' },
];

export const rawAdminMenuItems = [
  { section: 'Console', items: [
    { key: 'dashboard', label: 'Dashboard', icon: 'Home', href: '/admin/dashboard' },
    { key: 'requests', label: 'Requests', icon: 'Clock', href: '/admin/requests' },
    { key: 'hostels', label: 'Hostels', icon: 'Building', href: '/admin/hostels' },
    { key: 'owners', label: 'Owners', icon: 'Users', href: '/admin/owners' },
    { key: 'residents', label: 'Residents', icon: 'Users', href: '/admin/residents' },
    { key: 'trash', label: 'Trash', icon: 'Trash2', href: '/admin/trash' },
    { key: 'subscriptions', label: 'Subscriptions', icon: 'CreditCard', href: '/admin/subscriptions' },
    { key: 'revenue', label: 'Revenue', icon: 'IndianRupee', href: '/admin/revenue' },
    { key: 'finance', label: 'Finance', icon: 'Wallet', href: '/admin/finance' },
  ]},
  { section: 'Intelligence', items: [
    { key: 'analytics', label: 'BI Analytics', icon: 'BarChart3', href: '/admin/analytics' },
    { key: 'customer-success', label: 'Customer Success', icon: 'Activity', href: '/admin/customer-success' },
  ]},
  { section: 'Operations', items: [
    { key: 'tasks', label: "Today's Tasks", icon: 'CheckSquare', href: '/admin/tasks' },
    { key: 'whatsapp', label: 'WhatsApp Engine', icon: 'MessageCircle', href: '/admin/communications/whatsapp' },
    { key: 'communication', label: 'Communication Desk', icon: 'MessageSquare', href: '/admin/communication' },
    { key: 'monitoring', label: 'Monitoring', icon: 'Activity', href: '/admin/monitoring' },
  ]},
  { section: 'Support & Security', items: [
    { key: 'support', label: 'Support Desk', icon: 'HelpCircle', href: '/admin/support' },
    { key: 'audit', label: 'Audit Trails', icon: 'Shield', href: '/admin/audit' },
    { key: 'settings', label: 'Settings', icon: 'Settings', href: '/admin/settings' },
    { key: 'profile', label: 'Profile', icon: 'User', href: '/admin/profile' },
  ]},
];

export const adminMenuItems = filterSections(rawAdminMenuItems);

export const rawAdminMobileItems = [
  { key: 'home', label: 'Home', icon: 'Home', href: '/admin/dashboard' },
  { key: 'hostels', label: 'Hostels', icon: 'Building', href: '/admin/hostels' },
  { key: 'trash', label: 'Trash', icon: 'Trash2', href: '/admin/trash' },
  { key: 'plans', label: 'Plans', icon: 'CreditCard', href: '/admin/subscriptions' },
  { key: 'settings', label: 'Settings', icon: 'Settings', href: '/admin/settings' },
];

export const adminMobileItems = filterMobileItems(rawAdminMobileItems);

export function getMenuConfig(role) {
  let baseConfig;
  switch (role) {
    case 'owner':
      baseConfig = { sidebar: rawOwnerMenuItems, mobile: rawOwnerMobileItems };
      break;
    case 'warden':
      baseConfig = { sidebar: wardenMenuItems, mobile: wardenMobileItems };
      break;
    case 'cook':
      baseConfig = { sidebar: cookMenuItems, mobile: cookMobileItems };
      break;
    case 'accountant':
      baseConfig = { sidebar: accountantMenuItems, mobile: accountantMobileItems };
      break;
    case 'resident':
      baseConfig = { sidebar: residentMenuItems, mobile: residentMobileItems };
      break;
    case 'admin':
    case 'superadmin':
      baseConfig = { sidebar: rawAdminMenuItems, mobile: rawAdminMobileItems };
      break;
    default:
      baseConfig = { sidebar: rawOwnerMenuItems, mobile: rawOwnerMobileItems };
      break;
  }
  return {
    sidebar: filterSections(baseConfig.sidebar),
    mobile: filterMobileItems(baseConfig.mobile),
  };
}

export default getMenuConfig;
