import { Suspense, lazy } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { LogisticsProvider } from './context/LogisticsContext';
import { MarketingShell } from './components/marketing/MarketingShell';
import { HomePage } from './pages/marketing/HomePage';
import { SolutionsPage } from './pages/marketing/SolutionsPage';
import { FeaturesPage } from './pages/marketing/FeaturesPage';
import { PricingPage } from './pages/marketing/PricingPage';
import { ContactPage } from './pages/marketing/ContactPage';
import { LegalPlaceholderPage } from './pages/marketing/LegalPlaceholderPage';

const AppShell = lazy(() =>
  import('./components/layout/AppShell').then((m) => ({ default: m.AppShell }))
);
const DashboardPage = lazy(() =>
  import('./pages/DashboardPage').then((m) => ({ default: m.DashboardPage }))
);
const BookingsListPage = lazy(() =>
  import('./pages/BookingsListPage').then((m) => ({ default: m.BookingsListPage }))
);
const CreateBookingPage = lazy(() =>
  import('./pages/CreateBookingPage').then((m) => ({ default: m.CreateBookingPage }))
);
const BookingDetailsPage = lazy(() =>
  import('./pages/BookingDetailsPage').then((m) => ({ default: m.BookingDetailsPage }))
);
const ShipmentsListPage = lazy(() =>
  import('./pages/ShipmentsListPage').then((m) => ({ default: m.ShipmentsListPage }))
);
const ShipmentDetailsPage = lazy(() =>
  import('./pages/ShipmentDetailsPage').then((m) => ({ default: m.ShipmentDetailsPage }))
);
const LiveTrackingPage = lazy(() =>
  import('./pages/LiveTrackingPage').then((m) => ({ default: m.LiveTrackingPage }))
);
const DispatchPage = lazy(() =>
  import('./pages/DispatchPage').then((m) => ({ default: m.DispatchPage }))
);
const CustomersListPage = lazy(() =>
  import('./pages/CustomersListPage').then((m) => ({ default: m.CustomersListPage }))
);
const CustomerDetailsPage = lazy(() =>
  import('./pages/CustomerDetailsPage').then((m) => ({ default: m.CustomerDetailsPage }))
);
const RatesPage = lazy(() =>
  import('./pages/RatesPage').then((m) => ({ default: m.RatesPage }))
);
const BillingListPage = lazy(() =>
  import('./pages/BillingListPage').then((m) => ({ default: m.BillingListPage }))
);
const InvoiceDetailsPage = lazy(() =>
  import('./pages/InvoiceDetailsPage').then((m) => ({ default: m.InvoiceDetailsPage }))
);
const MonthlyStatementsPage = lazy(() =>
  import('./pages/MonthlyStatementsPage').then((m) => ({ default: m.MonthlyStatementsPage }))
);
const WaybillDetailsPage = lazy(() =>
  import('./pages/WaybillDetailsPage').then((m) => ({ default: m.WaybillDetailsPage }))
);
const ReportsOverviewPage = lazy(() =>
  import('./pages/reports/ReportsOverviewPage').then((m) => ({ default: m.ReportsOverviewPage }))
);
const ShipmentReportPage = lazy(() =>
  import('./pages/reports/ShipmentReportPage').then((m) => ({ default: m.ShipmentReportPage }))
);
const FinancialReportPage = lazy(() =>
  import('./pages/reports/FinancialReportPage').then((m) => ({ default: m.FinancialReportPage }))
);
const CustomerReportPage = lazy(() =>
  import('./pages/reports/CustomerReportPage').then((m) => ({ default: m.CustomerReportPage }))
);
const OperationsReportPage = lazy(() =>
  import('./pages/reports/OperationsReportPage').then((m) => ({ default: m.OperationsReportPage }))
);
const CompanySettingsPage = lazy(() =>
  import('./pages/settings/CompanySettingsPage').then((m) => ({ default: m.CompanySettingsPage }))
);
const ServicesSettingsPage = lazy(() =>
  import('./pages/settings/ServicesSettingsPage').then((m) => ({ default: m.ServicesSettingsPage }))
);
const ZonesSettingsPage = lazy(() =>
  import('./pages/settings/ZonesSettingsPage').then((m) => ({ default: m.ZonesSettingsPage }))
);
const UsersRolesPage = lazy(() =>
  import('./pages/settings/UsersRolesPage').then((m) => ({ default: m.UsersRolesPage }))
);
const NotificationsActivityPage = lazy(() =>
  import('./pages/settings/NotificationsActivityPage').then((m) => ({
    default: m.NotificationsActivityPage,
  }))
);
const UpcomingModulePage = lazy(() =>
  import('./pages/UpcomingModulePage').then((m) => ({ default: m.UpcomingModulePage }))
);

const RouteFallback = () => (
  <div className="flex min-h-[50vh] items-center justify-center text-xs text-slate-500">
    Loading workspace...
  </div>
);

export function App() {
  return (
    <LogisticsProvider>
      <BrowserRouter>
        <Suspense fallback={<RouteFallback />}>
          <Routes>
            {/* Public Marketing Website */}
            <Route element={<MarketingShell />}>
              <Route path="/" element={<HomePage />} />
              <Route path="/solutions" element={<SolutionsPage />} />
              <Route path="/features" element={<FeaturesPage />} />
              <Route path="/pricing" element={<PricingPage />} />
              <Route path="/contact" element={<ContactPage />} />
              <Route path="/privacy" element={<LegalPlaceholderPage title="Privacy Policy" />} />
              <Route path="/terms" element={<LegalPlaceholderPage title="Terms of Service" />} />
            </Route>

            {/* Logistics SaaS Application */}
            <Route element={<AppShell />}>
              <Route path="/dashboard" element={<DashboardPage />} />
              <Route path="/bookings" element={<BookingsListPage />} />
              <Route path="/bookings/new" element={<CreateBookingPage />} />
              <Route path="/bookings/:id" element={<BookingDetailsPage />} />

              {/* Phase 2 Modules */}
              <Route path="/shipments" element={<ShipmentsListPage />} />
              <Route path="/shipments/:id" element={<ShipmentDetailsPage />} />
              <Route path="/dispatch" element={<DispatchPage />} />
              <Route path="/tracking" element={<LiveTrackingPage />} />

              {/* Phase 3 Modules */}
              <Route path="/customers" element={<CustomersListPage />} />
              <Route path="/customers/:id" element={<CustomerDetailsPage />} />
              <Route path="/rates" element={<RatesPage />} />
              <Route path="/billing" element={<BillingListPage />} />
              <Route path="/billing/invoices/:id" element={<InvoiceDetailsPage />} />
              <Route path="/billing/statements" element={<MonthlyStatementsPage />} />
              <Route path="/billing/waybills/:id" element={<WaybillDetailsPage />} />

              {/* Phase 4 Reports & Analytics */}
              <Route path="/reports" element={<ReportsOverviewPage />} />
              <Route path="/reports/shipments" element={<ShipmentReportPage />} />
              <Route path="/reports/financial" element={<FinancialReportPage />} />
              <Route path="/reports/customers" element={<CustomerReportPage />} />
              <Route path="/reports/operations" element={<OperationsReportPage />} />

              {/* Phase 4 Administration & Settings */}
              <Route path="/settings" element={<Navigate to="/settings/company" replace />} />
              <Route path="/settings/company" element={<CompanySettingsPage />} />
              <Route path="/settings/users" element={<UsersRolesPage initialSection="users" />} />
              <Route path="/settings/roles" element={<UsersRolesPage initialSection="roles" />} />
              <Route path="/settings/services" element={<ServicesSettingsPage />} />
              <Route path="/settings/zones" element={<ZonesSettingsPage />} />
              <Route
                path="/settings/notifications"
                element={<NotificationsActivityPage section="notifications" />}
              />
              <Route
                path="/settings/activity"
                element={<NotificationsActivityPage section="activity" />}
              />

              {/* Legacy /admin redirects */}
              <Route path="/admin/users" element={<Navigate to="/settings/users" replace />} />
              <Route path="/admin/settings" element={<Navigate to="/settings/company" replace />} />
              <Route
                path="/admin/integrations"
                element={
                  <UpcomingModulePage
                    title="Integrations"
                    phase="Future Release"
                    description="External carrier, telematics, and accounting connector configuration."
                  />
                }
              />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Route>
          </Routes>
        </Suspense>
      </BrowserRouter>
    </LogisticsProvider>
  );
}

export default App;
