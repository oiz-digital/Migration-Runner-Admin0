import { lazy, Suspense, type ReactNode } from "react";
import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider, QueryErrorResetBoundary } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as SonnerToaster } from "sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider, RequireAuth } from "@/lib/auth";
import { AppShell } from "@/components/layout/AppShell";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import { ThemeProvider } from "@/lib/theme";
import { useFeatureFlags, type FeatureKey } from "@/lib/features";
import { Loader2 } from "lucide-react";

// ── Eagerly loaded (critical path — must be instant) ─────────────────────────
import Login from "@/pages/Login";
import Signup from "@/pages/Signup";
import Home from "@/pages/Home";

// ── Lazy-loaded pages (load only when visited) ────────────────────────────────
const Markets          = lazy(() => import("@/pages/Markets"));
const Trade            = lazy(() => import("@/pages/Trade"));
const Futures          = lazy(() => import("@/pages/Futures"));
const Options          = lazy(() => import("@/pages/Options"));
const Web3             = lazy(() => import("@/pages/Web3"));
const Discover         = lazy(() => import("@/pages/Discover"));
const Wallet           = lazy(() => import("@/pages/Wallet"));
const Orders           = lazy(() => import("@/pages/Orders"));
const Invoice          = lazy(() => import("@/pages/Invoice"));
const ConvertInvoice   = lazy(() => import("@/pages/ConvertInvoice"));
const Portfolio        = lazy(() => import("@/pages/Portfolio"));
const ForgotPassword   = lazy(() => import("@/pages/ForgotPassword"));
const Profile          = lazy(() => import("@/pages/Profile"));
const Kyc              = lazy(() => import("@/pages/Kyc"));
const Banks            = lazy(() => import("@/pages/Banks"));
const Settings         = lazy(() => import("@/pages/Settings"));
const Earn             = lazy(() => import("@/pages/Earn"));
const Invite           = lazy(() => import("@/pages/Invite"));
const Support          = lazy(() => import("@/pages/Support"));
const About            = lazy(() => import("@/pages/About"));
const Terms            = lazy(() => import("@/pages/Terms"));
const Privacy          = lazy(() => import("@/pages/Privacy"));
const Aml              = lazy(() => import("@/pages/Aml"));
const Cookies          = lazy(() => import("@/pages/Cookies"));
const Risk             = lazy(() => import("@/pages/Risk"));
const Fees             = lazy(() => import("@/pages/Fees"));
const ApiDocs          = lazy(() => import("@/pages/ApiDocs"));
const ApiStatus        = lazy(() => import("@/pages/ApiStatus"));
const Careers          = lazy(() => import("@/pages/Careers"));
const Blog             = lazy(() => import("@/pages/Blog"));
const Press            = lazy(() => import("@/pages/Press"));
const Contact          = lazy(() => import("@/pages/Contact"));
const Help             = lazy(() => import("@/pages/Help"));
const Tutorials        = lazy(() => import("@/pages/Tutorials"));
const Status           = lazy(() => import("@/pages/Status"));
const P2P              = lazy(() => import("@/pages/P2P"));
const Convert          = lazy(() => import("@/pages/Convert"));
const Notifications    = lazy(() => import("@/pages/Notifications"));
const Bots             = lazy(() => import("@/pages/Bots"));
const AITrading        = lazy(() => import("@/pages/AITrading"));
const AutoInvest       = lazy(() => import("@/pages/AutoInvest"));
const AIInvoice        = lazy(() => import("@/pages/AIInvoice"));
const SpotStatement    = lazy(() => import("@/pages/SpotStatement"));
const AIStatement      = lazy(() => import("@/pages/AIStatement"));
const Ledger           = lazy(() => import("@/pages/Ledger"));
const Referrals        = lazy(() => import("@/pages/Referrals"));
const CopyTrading      = lazy(() => import("@/pages/CopyTrading"));
const PortfolioPro     = lazy(() => import("@/pages/PortfolioPro"));
const ProDashboard     = lazy(() => import("@/pages/ProDashboard"));
const Calculator       = lazy(() => import("@/pages/tools/Calculator"));
const Converter        = lazy(() => import("@/pages/tools/Converter"));
const Compare          = lazy(() => import("@/pages/tools/Compare"));
const Predictions      = lazy(() => import("@/pages/tools/Predictions"));
const Announcements    = lazy(() => import("@/pages/Announcements"));
const News             = lazy(() => import("@/pages/News"));
const Leagues          = lazy(() => import("@/pages/Leagues"));
const Forex            = lazy(() => import("@/pages/Forex"));
const SmartAPI         = lazy(() => import("@/pages/SmartAPI"));
const Stocks           = lazy(() => import("@/pages/Stocks"));
const Commodities      = lazy(() => import("@/pages/Commodities"));
const BrokerOnboarding = lazy(() => import("@/pages/BrokerOnboarding"));
const BrokerDashboard  = lazy(() => import("@/pages/BrokerDashboard"));
const SupportChatWidget = lazy(() => import("@/components/SupportChatWidget"));
const PriceAlerts      = lazy(() => import("@/pages/PriceAlerts"));
const INRPayments      = lazy(() => import("@/pages/INRPayments"));
const SupportTickets   = lazy(() => import("@/pages/SupportTickets"));
const ComingSoon       = lazy(() => import("@/pages/ComingSoon"));
const CreatorRewards   = lazy(() => import("@/pages/CreatorRewards"));
const NotFound         = lazy(() => import("@/pages/not-found"));

// ── QueryClient (tuned: deduplication, stale-while-revalidate, retry backoff) ─
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 10_000,
      gcTime: 5 * 60_000,
      refetchOnWindowFocus: false,
      refetchOnReconnect: true,
      retry: 2,
      retryDelay: (attempt) => Math.min(1000 * 2 ** attempt, 30_000),
    },
    mutations: {
      retry: 0,
    },
  },
});

// ── Full-screen page loading spinner ─────────────────────────────────────────
function PageLoader() {
  return (
    <div className="min-h-[50vh] flex items-center justify-center">
      <Loader2 className="w-5 h-5 animate-spin text-primary" />
    </div>
  );
}

/** Gates a feature — renders ComingSoon if the flag is off. */
function FeatureGate({ feature, children }: { feature: FeatureKey; children: ReactNode }) {
  const { flags, isLoading } = useFeatureFlags();
  if (isLoading) return null;
  if (!flags[feature]) return <ComingSoon featureKey={feature} />;
  return <>{children}</>;
}

function App() {
  return (
    <ThemeProvider>
      <QueryClientProvider client={queryClient}>
        <QueryErrorResetBoundary>
          {({ reset }) => (
            <ErrorBoundary onReset={reset}>
              <AuthProvider>
                <TooltipProvider>
                  <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
                    <AppShell>
                      <Suspense fallback={<PageLoader />}>
                        <Switch>
                          <Route path="/" component={Home} />
                          <Route path="/markets" component={Markets} />

                          {/* ── Spot Trading ───────────────────────────────── */}
                          <Route path="/trade/:symbol?">
                            {() => <RequireAuth><FeatureGate feature="spot_trading"><Trade /></FeatureGate></RequireAuth>}
                          </Route>

                          {/* ── Futures ────────────────────────────────────── */}
                          <Route path="/futures/:symbol?">
                            {() => <RequireAuth><FeatureGate feature="futures"><Futures /></FeatureGate></RequireAuth>}
                          </Route>

                          {/* ── Options ────────────────────────────────────── */}
                          <Route path="/options">
                            {() => <RequireAuth><FeatureGate feature="options"><Options /></FeatureGate></RequireAuth>}
                          </Route>

                          <Route path="/web3">{() => <RequireAuth><Web3 /></RequireAuth>}</Route>
                          <Route path="/discover" component={Discover} />

                          {/* ── Wallet ─────────────────────────────────────── */}
                          <Route path="/wallet">
                            {() => <RequireAuth><FeatureGate feature="wallet"><Wallet /></FeatureGate></RequireAuth>}
                          </Route>

                          <Route path="/orders/:id/invoice">
                            {() => <RequireAuth><Invoice /></RequireAuth>}
                          </Route>
                          <Route path="/convert/:id/invoice">
                            {() => <RequireAuth><ConvertInvoice /></RequireAuth>}
                          </Route>
                          <Route path="/orders/statement">
                            {() => <RequireAuth><SpotStatement /></RequireAuth>}
                          </Route>
                          <Route path="/orders">
                            {() => <RequireAuth><Orders /></RequireAuth>}
                          </Route>

                          {/* ── Portfolio ──────────────────────────────────── */}
                          <Route path="/portfolio">
                            {() => <RequireAuth><FeatureGate feature="portfolio"><Portfolio /></FeatureGate></RequireAuth>}
                          </Route>

                          <Route path="/profile">
                            {() => <RequireAuth><Profile /></RequireAuth>}
                          </Route>
                          <Route path="/kyc">
                            {() => <RequireAuth><Kyc /></RequireAuth>}
                          </Route>
                          <Route path="/banks">
                            {() => <RequireAuth><Banks /></RequireAuth>}
                          </Route>
                          <Route path="/settings">
                            {() => <RequireAuth><Settings /></RequireAuth>}
                          </Route>

                          {/* ── Earn ───────────────────────────────────────── */}
                          <Route path="/earn">
                            {() => <RequireAuth><FeatureGate feature="earn"><Earn /></FeatureGate></RequireAuth>}
                          </Route>

                          {/* ── Referrals ──────────────────────────────────── */}
                          <Route path="/invite">
                            {() => <RequireAuth><FeatureGate feature="referrals"><Invite /></FeatureGate></RequireAuth>}
                          </Route>

                          <Route path="/support" component={Support} />

                          {/* Legal — always available */}
                          <Route path="/about" component={About} />
                          <Route path="/terms" component={Terms} />
                          <Route path="/privacy" component={Privacy} />
                          <Route path="/aml" component={Aml} />
                          <Route path="/cookies" component={Cookies} />
                          <Route path="/risk" component={Risk} />
                          <Route path="/api-docs" component={ApiDocs} />
                          <Route path="/legal/terms" component={Terms} />
                          <Route path="/legal/privacy" component={Privacy} />
                          <Route path="/legal/aml" component={Aml} />
                          <Route path="/legal/cookies" component={Cookies} />
                          <Route path="/legal/risk" component={Risk} />
                          <Route path="/fees" component={Fees} />
                          <Route path="/creator-rewards" component={CreatorRewards} />
                          <Route path="/docs/api" component={ApiDocs} />
                          <Route path="/careers" component={Careers} />
                          <Route path="/blog" component={Blog} />
                          <Route path="/press" component={Press} />
                          <Route path="/contact" component={Contact} />
                          <Route path="/help" component={Help} />
                          <Route path="/tutorials" component={Tutorials} />
                          <Route path="/status" component={Status} />
                          <Route path="/api-status" component={ApiStatus} />

                          {/* ── P2P ────────────────────────────────────────── */}
                          <Route path="/p2p">
                            {() => <RequireAuth><FeatureGate feature="p2p"><P2P /></FeatureGate></RequireAuth>}
                          </Route>

                          {/* ── Convert ────────────────────────────────────── */}
                          <Route path="/convert">
                            {() => <RequireAuth><FeatureGate feature="convert"><Convert /></FeatureGate></RequireAuth>}
                          </Route>

                          <Route path="/dashboard">
                            {() => <RequireAuth><ProDashboard /></RequireAuth>}
                          </Route>
                          <Route path="/notifications">
                            {() => <RequireAuth><Notifications /></RequireAuth>}
                          </Route>

                          {/* ── Trading Bots ───────────────────────────────── */}
                          <Route path="/bots">
                            {() => <RequireAuth><FeatureGate feature="trading_bots"><Bots /></FeatureGate></RequireAuth>}
                          </Route>

                          {/* ── Auto Invest ────────────────────────────────── */}
                          <Route path="/auto-invest">
                            {() => <RequireAuth><AutoInvest /></RequireAuth>}
                          </Route>

                          {/* ── AI Trading ─────────────────────────────────── */}
                          <Route path="/ai-trading/:id/invoice">
                            {() => <RequireAuth><AIInvoice /></RequireAuth>}
                          </Route>
                          <Route path="/ai-trading/statement">
                            {() => <RequireAuth><AIStatement /></RequireAuth>}
                          </Route>
                          <Route path="/ai-trading">
                            {() => <RequireAuth><FeatureGate feature="ai_trading"><AITrading /></FeatureGate></RequireAuth>}
                          </Route>

                          <Route path="/ledger">
                            {() => <RequireAuth><Ledger /></RequireAuth>}
                          </Route>

                          {/* ── Referrals (detail page) ─────────────────────── */}
                          <Route path="/referrals">
                            {() => <RequireAuth><FeatureGate feature="referrals"><Referrals /></FeatureGate></RequireAuth>}
                          </Route>

                          {/* ── Copy Trading ───────────────────────────────── */}
                          <Route path="/copy-trading">
                            {() => <RequireAuth><FeatureGate feature="copy_trading"><CopyTrading /></FeatureGate></RequireAuth>}
                          </Route>

                          {/* ── Price Alerts ───────────────────────────────── */}
                          <Route path="/price-alerts">
                            {() => <RequireAuth><FeatureGate feature="price_alerts"><PriceAlerts /></FeatureGate></RequireAuth>}
                          </Route>

                          {/* ── INR Payments ───────────────────────────────── */}
                          <Route path="/inr">
                            {() => <RequireAuth><FeatureGate feature="inr_payments"><INRPayments /></FeatureGate></RequireAuth>}
                          </Route>

                          <Route path="/support-tickets">
                            {() => <RequireAuth><SupportTickets /></RequireAuth>}
                          </Route>
                          <Route path="/portfolio-pro">
                            {() => <RequireAuth><PortfolioPro /></RequireAuth>}
                          </Route>

                          <Route path="/tools/calculator" component={Calculator} />
                          <Route path="/tools/converter" component={Converter} />
                          <Route path="/tools/compare" component={Compare} />
                          <Route path="/tools/predictions" component={Predictions} />
                          <Route path="/announcements" component={Announcements} />
                          <Route path="/news" component={News} />

                          {/* ── Trading Leagues ────────────────────────────── */}
                          <Route path="/leagues">
                            {() => <RequireAuth><FeatureGate feature="leagues"><Leagues /></FeatureGate></RequireAuth>}
                          </Route>

                          <Route path="/forex" component={Forex} />

                          {/* ── Smart API ──────────────────────────────────── */}
                          <Route path="/smartapi">
                            {() => <RequireAuth><FeatureGate feature="smart_api"><SmartAPI /></FeatureGate></RequireAuth>}
                          </Route>

                          <Route path="/stocks" component={Stocks} />
                          <Route path="/commodities" component={Commodities} />

                          {/* ── Broker ─────────────────────────────────────── */}
                          <Route path="/broker/onboarding">
                            {() => <RequireAuth><FeatureGate feature="broker"><BrokerOnboarding /></FeatureGate></RequireAuth>}
                          </Route>
                          <Route path="/broker/dashboard">
                            {() => <RequireAuth><FeatureGate feature="broker"><BrokerDashboard /></FeatureGate></RequireAuth>}
                          </Route>

                          <Route path="/login" component={Login} />
                          <Route path="/signup" component={Signup} />
                          <Route path="/register">{() => { window.location.replace(import.meta.env.BASE_URL + "signup"); return null; }}</Route>
                          <Route path="/forgot-password" component={ForgotPassword} />

                          <Route component={NotFound} />
                        </Switch>
                      </Suspense>
                    </AppShell>
                    <Suspense fallback={null}>
                      <SupportChatWidget />
                    </Suspense>
                    <Toaster />
                    <SonnerToaster richColors position="top-right" expand closeButton duration={7000} />
                  </WouterRouter>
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
