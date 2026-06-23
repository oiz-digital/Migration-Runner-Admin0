/**
 * Admin panel route paths (BASE_PATH = /admin/)
 */
export const ADMIN_ROUTES = {
  LOGIN: "/login",
  DASHBOARD: "/",
  USERS: "/users",
  KYC: "/kyc",
  KYC_TEMPLATES: "/kyc-templates",
  BANKS: "/banks",
  COINS: "/coins",
  NETWORKS: "/networks",
  PAIRS: "/pairs",
  GATEWAYS: "/gateways",
  INR_DEPOSITS: "/inr-deposits",
  CRYPTO_DEPOSITS: "/crypto-deposits",
  WITHDRAWALS: "/withdrawals",
  WALLETS: "/wallets",
  FEES: "/fees",
  BOTS: "/bots",
  AI_PLANS: "/ai-plans",
  EARN: "/earn",
  CMS: "/cms",
  SEO: "/seo",
  SETTINGS: "/settings",
  ANALYTICS: "/analytics",
} as const;

/**
 * User portal route paths (BASE_PATH = /user/)
 */
export const USER_ROUTES = {
  HOME: "/",
  LOGIN: "/login",
  REGISTER: "/register",
  TRADE: "/trade",
  FUTURES: "/futures",
  P2P: "/p2p",
  EARN: "/earn",
  COPY_TRADE: "/copy-trade",
  AI_TRADING: "/ai-trading",
  PORTFOLIO: "/portfolio",
  WALLET: "/wallet",
  DEPOSIT: "/wallet/deposit",
  WITHDRAW: "/wallet/withdraw",
  KYC: "/kyc",
  REFERRAL: "/referral",
  SETTINGS: "/settings",
  PROFILE: "/profile",
} as const;

/**
 * API base paths
 */
export const API_PATHS = {
  BASE: "/api",
  AUTH: "/api/auth",
  USERS: "/api/users",
  MARKETS: "/api/markets",
  ORDERS: "/api/orders",
  TRADES: "/api/trades",
  WALLETS: "/api/wallets",
  KYC: "/api/kyc",
  EARN: "/api/earn",
  P2P: "/api/p2p",
  ADMIN: "/api/admin",
  SETTINGS: "/api/settings",
} as const;
