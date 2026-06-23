import { lazy, Suspense, type ReactNode } from "react";
import { Switch, Route, Router as WouterRouter, Redirect } from "wouter";
import { QueryClient, QueryClientProvider, QueryErrorResetBoundary } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider, useAuth } from "@/lib/auth";
import { ThemeProvider } from "@/lib/theme";
import { AdminLayout } from "@/components/admin-layout";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import { Loader2 } from "lucide-react";

// ── Eagerly loaded (critical path only) ─────────────────────────────────────
import LoginPage from "@/pages/login";

// ── Lazy-loaded admin pages (load only when visited) ─────────────────────────
const DashboardPage          = lazy(() => import("@/pages/dashboard"));
const UsersPage              = lazy(() => import("@/pages/users"));
const KycPage                = lazy(() => import("@/pages/kyc"));
const KycTemplatesPage       = lazy(() => import("@/pages/kyc-templates"));
const BanksPage              = lazy(() => import("@/pages/banks"));
const CoinsPage              = lazy(() => import("@/pages/coins"));
const NetworksPage           = lazy(() => import("@/pages/networks"));
const PairsPage              = lazy(() => import("@/pages/pairs"));
const GatewaysPage           = lazy(() => import("@/pages/gateways"));
const InrDepositsPage        = lazy(() => import("@/pages/inr-deposits"));
const InrWithdrawalsPage     = lazy(() => import("@/pages/inr-withdrawals"));
const CryptoDepositsPage     = lazy(() => import("@/pages/crypto-deposits"));
const CryptoWithdrawalsPage  = lazy(() => import("@/pages/crypto-withdrawals"));
const EarnPage               = lazy(() => import("@/pages/earn"));
const LegalPage              = lazy(() => import("@/pages/legal"));
const SettingsPage           = lazy(() => import("@/pages/settings"));
const LoginLogsPage          = lazy(() => import("@/pages/login-logs"));
const OptionsAdminPage       = lazy(() => import("@/pages/options-admin"));
const Web3AdminPage          = lazy(() => import("@/pages/web3-admin"));
const ListingsAdminPage      = lazy(() => import("@/pages/listings-admin"));
const OtpProvidersPage       = lazy(() => import("@/pages/otp-providers"));
const IntegrationsPage       = lazy(() => import("@/pages/integrations"));
const ChatPage               = lazy(() => import("@/pages/chat"));
const FundingRatesPage       = lazy(() => import("@/pages/funding-rates"));
const FuturesPositionsPage   = lazy(() => import("@/pages/futures-positions"));
const ApiKeysPage            = lazy(() => import("@/pages/api-keys"));
const BotsPage               = lazy(() => import("@/pages/bots"));
const OrdersPage             = lazy(() => import("@/pages/orders"));
const P2PAdminPage           = lazy(() => import("@/pages/p2p"));
const FeesAdminPage          = lazy(() => import("@/pages/fees"));
const UserAddressesPage      = lazy(() => import("@/pages/user-addresses"));
const BannersPage            = lazy(() => import("@/pages/banners"));
const PromotionsPage         = lazy(() => import("@/pages/promotions"));
const AnnouncementsCmsPage   = lazy(() => import("@/pages/announcements-cms"));
const NewsCmsPage            = lazy(() => import("@/pages/news-cms"));
const CompetitionsPage       = lazy(() => import("@/pages/competitions"));
const NotificationsBroadcastPage = lazy(() => import("@/pages/notifications-broadcast"));
const SiteSettingsPage       = lazy(() => import("@/pages/site-settings"));
const RedisPage              = lazy(() => import("@/pages/redis"));
const TradingEnginePage      = lazy(() => import("@/pages/trading-engine"));
const BackendStatusPage      = lazy(() => import("@/pages/backend-status"));
const CodeReferencePage      = lazy(() => import("@/pages/code-reference"));
const AuditLogPage           = lazy(() => import("@/pages/audit-log"));
const TDSReportPage          = lazy(() => import("@/pages/tds"));
const PushNotificationsPage  = lazy(() => import("@/pages/push-notifications"));
const BrokerConfigPage       = lazy(() => import("@/pages/broker-config"));
const InstrumentsAdminPage   = lazy(() => import("@/pages/instruments-admin"));
const BrokerApplicationsPage = lazy(() => import("@/pages/broker-applications"));
const AITradingPlansPage     = lazy(() => import("@/pages/ai-trading-plans"));
const AutoInvestAdminPage    = lazy(() => import("@/pages/auto-invest-admin"));
const ExchangeSettingsPage   = lazy(() => import("@/pages/exchange-settings"));
const ReferralSettingsPage   = lazy(() => import("@/pages/referral-settings"));
const FeaturesPage           = lazy(() => import("@/pages/features"));
const CopyTradingAdminPage   = lazy(() => import("@/pages/copy-trading-admin"));
const WalletManagerPage      = lazy(() => import("@/pages/wallet-manager"));
const SupportAdminPage       = lazy(() => import("@/pages/support-admin"));
const SystemStatusPage       = lazy(() => import("@/pages/system-status"));
const TeamPage               = lazy(() => import("@/pages/team"));
const CompanyMediaPage       = lazy(() => import("@/pages/company-media"));
const SeoPage                = lazy(() => import("@/pages/seo"));
const CreatorRewardsPage     = lazy(() => import("@/pages/creator-rewards"));
const NotFound               = lazy(() => import("@/pages/not-found"));

// ── QueryClient (tuned for admin: longer stale, no window-focus refetch) ─────
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      gcTime: 5 * 60_000,
      refetchOnWindowFocus: false,
      retry: 1,
      retryDelay: (attempt) => Math.min(1000 * 2 ** attempt, 30_000),
    },
    mutations: {
      retry: 0,
    },
  },
});

// ── Page loading skeleton ─────────────────────────────────────────────────────
function PageLoader() {
  return (
    <div className="min-h-[60vh] flex items-center justify-center">
      <Loader2 className="w-6 h-6 animate-spin text-primary" />
    </div>
  );
}

const ADMIN_ROLES = ["support", "compliance", "finance", "marketing", "admin", "superadmin"];

/** Wrap a page that requires a stricter role than the global admin gate. */
function RoleGated({ allow, children }: { allow: string[]; children: ReactNode }) {
  const { user } = useAuth();
  if (!user || !allow.includes(user.role)) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center p-6">
        <div className="max-w-md text-center space-y-3">
          <div className="text-lg font-semibold">Access restricted</div>
          <div className="text-sm text-muted-foreground">
            This page is restricted to {allow.join(" / ")} roles. Please contact your administrator to request access.
          </div>
        </div>
      </div>
    );
  }
  return <>{children}</>;
}

function Protected() {
  const { user, loading, logout } = useAuth();
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-6 h-6 animate-spin text-primary" />
      </div>
    );
  }
  if (!user) return <Redirect to="/login" />;
  if (!ADMIN_ROLES.includes(user.role)) {
    void logout();
    return <Redirect to="/login" />;
  }

  return (
    <AdminLayout>
      <Suspense fallback={<PageLoader />}>
        <Switch>
          <Route path="/" component={() => <Redirect to="/dashboard" />} />
          <Route path="/dashboard" component={DashboardPage} />
          <Route path="/users" component={UsersPage} />
          <Route path="/kyc" component={KycPage} />
          <Route path="/kyc-templates" component={KycTemplatesPage} />
          <Route path="/banks" component={BanksPage} />
          <Route path="/coins" component={CoinsPage} />
          <Route path="/networks" component={NetworksPage} />
          <Route path="/pairs" component={PairsPage} />
          <Route path="/funding-rates" component={FundingRatesPage} />
          <Route path="/futures-positions" component={FuturesPositionsPage} />
          <Route path="/options-admin" component={OptionsAdminPage} />
          <Route path="/web3-admin" component={Web3AdminPage} />
          <Route path="/listings-admin" component={ListingsAdminPage} />
          <Route path="/api-keys" component={ApiKeysPage} />
          <Route path="/bots" component={BotsPage} />
          <Route path="/orders" component={OrdersPage} />
          <Route path="/p2p" component={P2PAdminPage} />
          <Route path="/copy-trading" component={CopyTradingAdminPage} />
          <Route path="/fees">
            <RoleGated allow={["admin", "superadmin"]}>
              <FeesAdminPage />
            </RoleGated>
          </Route>
          <Route path="/gateways" component={GatewaysPage} />
          <Route path="/inr-deposits" component={InrDepositsPage} />
          <Route path="/inr-withdrawals" component={InrWithdrawalsPage} />
          <Route path="/crypto-deposits" component={CryptoDepositsPage} />
          <Route path="/user-addresses" component={UserAddressesPage} />
          <Route path="/crypto-withdrawals" component={CryptoWithdrawalsPage} />
          <Route path="/earn" component={EarnPage} />
          <Route path="/ai-trading-plans" component={AITradingPlansPage} />
          <Route path="/auto-invest-admin" component={AutoInvestAdminPage} />
          <Route path="/banners" component={BannersPage} />
          <Route path="/referral-settings" component={ReferralSettingsPage} />
          <Route path="/promotions" component={PromotionsPage} />
          <Route path="/announcements" component={AnnouncementsCmsPage} />
          <Route path="/news" component={NewsCmsPage} />
          <Route path="/competitions" component={CompetitionsPage} />
          <Route path="/broadcast-notifications" component={NotificationsBroadcastPage} />
          <Route path="/site-settings" component={SiteSettingsPage} />
          <Route path="/redis" component={RedisPage} />
          <Route path="/trading-engine">
            <RoleGated allow={["admin", "superadmin"]}>
              <TradingEnginePage />
            </RoleGated>
          </Route>
          <Route path="/legal" component={LegalPage} />
          <Route path="/chat" component={ChatPage} />
          <Route path="/login-logs" component={LoginLogsPage} />
          <Route path="/integrations" component={IntegrationsPage} />
          <Route path="/otp-providers" component={OtpProvidersPage} />
          <Route path="/settings" component={SettingsPage} />
          <Route path="/backend-status" component={BackendStatusPage} />
          <Route path="/code-reference" component={CodeReferencePage} />
          <Route path="/audit-log" component={AuditLogPage} />
          <Route path="/tds-report" component={TDSReportPage} />
          <Route path="/push-notifications" component={PushNotificationsPage} />
          <Route path="/broker-config" component={BrokerConfigPage} />
          <Route path="/instruments-admin" component={InstrumentsAdminPage} />
          <Route path="/broker-applications" component={BrokerApplicationsPage} />
          <Route path="/features" component={FeaturesPage} />
          <Route path="/exchange-settings" component={ExchangeSettingsPage} />
          <Route path="/wallet-manager" component={WalletManagerPage} />
          <Route path="/support-admin" component={SupportAdminPage} />
          <Route path="/system-status" component={SystemStatusPage} />
          <Route path="/team" component={TeamPage} />
          <Route path="/company-media" component={CompanyMediaPage} />
          <Route path="/seo" component={SeoPage} />
          <Route path="/creator-rewards" component={CreatorRewardsPage} />
          <Route component={NotFound} />
        </Switch>
      </Suspense>
    </AdminLayout>
  );
}

function Router() {
  const { user, loading } = useAuth();
  return (
    <Switch>
      <Route path="/login">{loading ? null : user ? <Redirect to="/dashboard" /> : <LoginPage />}</Route>
      <Route><Protected /></Route>
    </Switch>
  );
}

function App() {
  return (
    <ThemeProvider defaultTheme="dark">
      <QueryClientProvider client={queryClient}>
        <QueryErrorResetBoundary>
          {({ reset }) => (
            <ErrorBoundary onReset={reset}>
              <AuthProvider>
                <TooltipProvider>
                  <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
                    <Router />
                  </WouterRouter>
                  <Toaster />
                </TooltipProvider>
              </AuthProvider>
            </ErrorBoundary>
          )}
        </QueryErrorResetBoundary>
      </QueryClientProvider>
    </ThemeProvider>
  );
}

export default App;
