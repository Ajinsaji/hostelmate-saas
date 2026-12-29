/**
 * HostelMate Enterprise Frontend Feature Flags
 * Governs conditional availability of modules during staged phase rollouts.
 * Production-safe default: all unverified financial/subscription modules are FALSE.
 */

const readBooleanEnv = (key, defaultValue = false) => {
  try {
    const val = import.meta.env ? import.meta.env[key] : undefined;
    if (val === undefined || val === null || val === "") return defaultValue;
    return String(val).trim().toLowerCase() === "true";
  } catch {
    return defaultValue;
  }
};

export const FEATURE_FLAGS = {
  // Wave 2B.4 SaaS Commercial Billing & Payment Gateways (Strictly FALSE until Phase 2B-2E completion)
  ENABLE_SAAS_BILLING: readBooleanEnv("VITE_ENABLE_SAAS_BILLING", false),

  // Development/Test mock API adapter mode (Strictly FALSE in production)
  USE_MOCK_API: readBooleanEnv("VITE_USE_MOCK_API", false),
};

export const isSaaSBillingEnabled = () => FEATURE_FLAGS.ENABLE_SAAS_BILLING;
export const isMockApiEnabled = () => FEATURE_FLAGS.USE_MOCK_API;

export default FEATURE_FLAGS;
