export const APP_NAME = 'SafePass';
export const APP_VERSION = '0.1.0';

// Ödeme alacak Stellar cüzdan adresi (Testnet)
export const PAYMENT_RECIPIENT_ADDRESS = 'GXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX';

export const SUBSCRIPTION_PRICES = {
  FREE: 0,
  PREMIUM: 10,
} as const;

export const PLAN_LIMITS = {
  FREE: 10,
  PREMIUM: Infinity,
} as const;
