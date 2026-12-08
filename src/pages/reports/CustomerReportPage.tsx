import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Download, Search } from 'lucide-react';
import { useLogistics } from '../../context/LogisticsContext';
import { PageHeader } from '../../components/ui/PageHeader';
import { SectionTabs } from '../../components/layout/SectionTabs';
import { REPORTS_TABS } from './ReportsOverviewPage';
import { exportToCsv } from '../../utils/csvExport';
import { formatPHP } from '../../utils/formatters';

export const CustomerReportPage: React.FC = () => {
  const { state } = useLogistics();
  const navigate = useNavigate();
  const [search, setSearch] = useState('');

  const rows = useMemo(() => {
    const q = search.trim().toLowerCase();
    return state.customers
      .filter((c) => !q || c.name.toLowerCase().includes(q) || c.city.toLowerCase().includes(q))
      .map((c) => {
        const shipmentVolume = state.shipments.filter((s) => s.customerId === c.id).length;
        const invs = state.invoices.filter((i) => i.customerId === c.id);
        const totalInvoiced = invs.reduce((sum, i) => sum + i.amount, 0);
        const totalPaid = invs.reduce((sum, i) => sum + i.paidAmount, 0);
        const outstandingBalance = Math.max(0, totalInvoiced - totalPaid);
        return {
          id: c.id,
          name: c.name,
          accountType: c.accountType,
          city: c.city,
          shipmentVolume,
          totalInvoiced,
          totalPaid,
          outstandingBalance,
        };
      });
  }, [state.customers, state.shipments, state.invoices, search]);

  const handleExportCsv = () => {
    exportToCsv(
      'apollos-customer-report.csv',
      [
        'Customer Name',
        'Account Type',
        'City',
        'Shipment Volume',
        'Total Invoiced (PHP)',
        'Total Paid (PHP)',
        'Outstanding Balance (PHP)',
      ],
      rows.map((r) => [
        r.name,
        r.accountType,
        r.city,
        r.shipmentVolume,
        r.totalInvoiced.toFixed(2),
        r.totalPaid.toFixed(2),
        r.outstandingBalance.toFixed(2),
      ])
    );
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Customer Report"
        description="Shipment volume, invoiced totals, payments, and outstanding balances by customer."
        actions={
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 rounded-md bg-navy-900 px-3.5 py-2 text-xs font-medium text-white hover:bg-navy-800"
          >
            <Download className="h-3.5 w-3.5" />
            Export CSV ({rows.length})
          </button>
        }
      />
      <SectionTabs items={REPORTS_TABS} />

      <div className="relative max-w-sm">
        <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Filter by customer name or city..."
          className="w-full rounded-md border border-slate-200 bg-white py-1.5 pl-8 pr-3 text-xs focus:border-blue-500 focus:outline-none"
        />
      </div>

      <div className="overflow-hidden rounded-lg border border-slate-200 bg-white">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/80 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                <th className="px-4 py-2.5">Customer Name</th>
                <th className="px-4 py-2.5">Type / Hub</th>
                <th className="px-4 py-2.5 text-right">Shipments</th>
                <th className="px-4 py-2.5 text-right">Total Invoiced</th>
                <th className="px-4 py-2.5 text-right">Total Paid</th>
                <th className="px-4 py-2.5 text-right">Outstanding</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rows.map((r) => (
                <tr
                  key={r.id}
                  onClick={() => navigate(`/customers/${r.id}`)}
                  className="cursor-pointer hover:bg-slate-50"
                >
                  <td className="px-4 py-3 font-semibold text-blue-600">{r.name}</td>
                  <td className="px-4 py-3 capitalize text-slate-600">
                    {r.accountType} • {r.city}
                  </td>
                  <td className="px-4 py-3 text-right font-mono font-semibold tabular-nums">
                    {r.shipmentVolume}
                  </td>
                  <td className="px-4 py-3 text-right font-mono tabular-nums">
                    {formatPHP(r.totalInvoiced)}
                  </td>
                  <td className="px-4 py-3 text-right font-mono text-emerald-700 tabular-nums">
                    {formatPHP(r.totalPaid)}
                  </td>
                  <td className="px-4 py-3 text-right font-mono font-semibold text-amber-700 tabular-nums">
                    {formatPHP(r.outstandingBalance)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

