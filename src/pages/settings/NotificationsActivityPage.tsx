import React, { useState } from 'react';
import { Bell, History, Info, Search } from 'lucide-react';
import { useLogistics } from '../../context/LogisticsContext';
import { PageHeader } from '../../components/ui/PageHeader';
import { SectionTabs } from '../../components/layout/SectionTabs';
import { SETTINGS_TABS } from './CompanySettingsPage';
import type { NotificationPreferences } from '../../types/logistics';

const NOTIFICATION_ITEMS: Array<{
  key: keyof NotificationPreferences;
  label: string;
  description: string;
}> = [
  {
    key: 'bookingConfirmed',
    label: 'Booking Confirmation',
    description: 'Notify sender and ops desk when a booking is confirmed.',
  },
  {
    key: 'shipmentStatusUpdated',
    label: 'Shipment Status Updates',
    description: 'Send milestone updates as shipments move between hubs.',
  },
  {
    key: 'deliveryConfirmed',
    label: 'Delivery Confirmation',
    description: 'Send Proof of Delivery summary upon completion.',
  },
  {
    key: 'failedDelivery',
    label: 'Failed Delivery Alerts',
    description: 'Immediate alert to dispatchers when a delivery attempt fails.',
  },
  {
    key: 'invoiceCreated',
    label: 'Invoice Creation',
    description: 'Send billing notice when a shipment invoice is generated.',
  },
  {
    key: 'paymentReminders',
    label: 'Payment Reminders',
    description: 'Automated reminder for unpaid or overdue customer invoices.',
  },
];

interface NotificationsActivityPageProps {
  section: 'notifications' | 'activity';
}

export const NotificationsActivityPage: React.FC<NotificationsActivityPageProps> = ({
  section,
}) => {
  const { state, updateNotificationPrefs } = useLogistics();
  const [logSearch, setLogSearch] = useState('');

  const togglePref = (key: keyof NotificationPreferences) => {
    updateNotificationPrefs({
      ...state.notificationPrefs,
      [key]: !state.notificationPrefs[key],
    });
  };

  const filteredLogs = state.activityLog.filter((entry) => {
    const q = logSearch.trim().toLowerCase();
    if (!q) return true;
    return (
      entry.action.toLowerCase().includes(q) ||
      entry.actor.toLowerCase().includes(q) ||
      entry.relatedRecord.toLowerCase().includes(q) ||
      entry.description.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-5">
      <PageHeader
        title={section === 'notifications' ? 'Notification Preferences' : 'System Activity Log'}
        description={
          section === 'notifications'
            ? 'Configure simulated email/SMS notification triggers for logistics events.'
            : 'Centralized audit trail of bookings, shipments, dispatch, billing, and configuration changes.'
        }
      />
      <SectionTabs items={SETTINGS_TABS} />

      {section === 'notifications' ? (
        <div className="max-w-2xl space-y-4">
          <div className="flex items-start gap-2.5 rounded-lg border border-slate-200 bg-slate-100/70 px-4 py-2.5 text-xs text-slate-600">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-slate-500" />
            <p>
              <strong className="text-slate-800">Simulated Preferences:</strong> No external email
              or SMS gateway is connected in this frontend prototype.
            </p>
          </div>

          <div className="divide-y divide-slate-100 rounded-lg border border-slate-200 bg-white">
            {NOTIFICATION_ITEMS.map((item) => {
              const enabled = state.notificationPrefs[item.key];
              return (
                <div
                  key={item.key}
                  className="flex items-center justify-between gap-4 px-5 py-4"
                >
                  <div className="flex items-start gap-3">
                    <Bell className="mt-0.5 h-4 w-4 text-slate-400" />
                    <div>
                      <p className="text-xs font-semibold text-slate-900">{item.label}</p>
                      <p className="mt-0.5 text-xs text-slate-500">{item.description}</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={enabled}
                    onClick={() => togglePref(item.key)}
                    className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors ${
                      enabled ? 'bg-blue-600' : 'bg-slate-200'
                    }`}
                  >
                    <span
                      className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${
                        enabled ? 'translate-x-4' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="relative max-w-md">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={logSearch}
              onChange={(e) => setLogSearch(e.target.value)}
              placeholder="Filter activity by action, actor, or record..."
              className="w-full rounded-md border border-slate-200 bg-white py-1.5 pl-8 pr-3 text-xs focus:border-blue-500 focus:outline-none"
            />
          </div>

          <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/80 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  <th className="px-4 py-2.5">Timestamp</th>
                  <th className="px-4 py-2.5">Actor</th>
                  <th className="px-4 py-2.5">Action</th>
                  <th className="px-4 py-2.5">Record</th>
                  <th className="px-4 py-2.5">Description</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredLogs.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-4 py-8 text-center text-slate-500">
                      <History className="mx-auto mb-2 h-5 w-5 text-slate-300" />
                      No matching activity log entries.
                    </td>
                  </tr>
                ) : (
                  filteredLogs.map((log) => (
                    <tr key={log.id} className="hover:bg-slate-50/60">
                      <td className="px-4 py-2.5 font-mono text-[11px] text-slate-500 whitespace-nowrap">
                        {log.timestamp}
                      </td>
                      <td className="px-4 py-2.5 font-medium text-slate-800">{log.actor}</td>
                      <td className="px-4 py-2.5 font-semibold text-slate-900">{log.action}</td>
                      <td className="px-4 py-2.5 font-mono text-blue-600">{log.relatedRecord}</td>
                      <td className="px-4 py-2.5 text-slate-600">{log.description}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

