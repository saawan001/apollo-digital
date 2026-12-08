import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Download } from 'lucide-react';
import { useLogistics } from '../../context/LogisticsContext';
import { PageHeader } from '../../components/ui/PageHeader';
import { SectionTabs } from '../../components/layout/SectionTabs';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { REPORTS_TABS } from './ReportsOverviewPage';
import type { InvoiceStatus } from '../../types/logistics';
import { exportToCsv } from '../../utils/csvExport';
import { formatDate, formatPHP } from '../../utils/formatters';

export const FinancialReportPage: React.FC = () => {
  const { state } = useLogistics();
  const navigate = useNavigate();
  const [statusFilter, setStatusFilter] = useState<InvoiceStatus | 'all'>('all');
  const [periodFilter, setPeriodFilter] = useState('');

  const filteredInvoices = useMemo(() => {
    return state.invoices.filter((inv) => {
      if (statusFilter !== 'all' && inv.status !== statusFilter) return false;
      if (periodFilter && !inv.issuedAt.startsWith(periodFilter)) return false;
      return true;
    });
  }, [state.invoices, statusFilter, periodFilter]);

  const totalInvoiced = filteredInvoices.reduce((s, i) => s + i.amount, 0);
  const totalCollected = filteredInvoices.reduce((s, i) => s + i.paidAmount, 0);
  const totalOutstanding = Math.max(0, totalInvoiced - totalCollected);
  const partialCount = filteredInvoices.filter((i) => i.status === 'partially_paid').length;
  const overdueCount = filteredInvoices.filter((i) => i.status === 'overdue').length;

  const revenueByPeriod = useMemo(() => {
    const map = new Map<string, { invoiced: number; collected: number }>();
    filteredInvoices.forEach((inv) => {
      const month = inv.issuedAt.slice(0, 7);
      const curr = map.get(month) ?? { invoiced: 0, collected: 0 };
      curr.invoiced += inv.amount;
      curr.collected += inv.paidAmount;
      map.set(month, curr);
    });
    return Array.from(map.entries()).sort((a, b) => b[0].localeCompare(a[0]));
  }, [filteredInvoices]);

  const revenueByCustomer = useMemo(() => {
    const map = new Map<string, { name: string; invoiced: number; collected: number }>();
    filteredInvoices.forEach((inv) => {
      const custName =
        state.customers.find((c) => c.id === inv.customerId)?.name ?? inv.customerId;
      const curr = map.get(inv.customerId) ?? { name: custName, invoiced: 0, collected: 0 };
      curr.invoiced += inv.amount;
      curr.collected += inv.paidAmount;
      map.set(inv.customerId, curr);
    });
    return Array.from(map.values()).sort((a, b) => b.invoiced - a.invoiced);
  }, [filteredInvoices, state.customers]);

  const getCustomerName = (id: string) =>
    state.customers.find((c) => c.id === id)?.name ?? 'Unknown';

  const handleExportCsv = () => {
    exportToCsv(
      'apollos-financial-report.csv',
      [
        'Invoice Number',
        'Customer',
        'Issued Date',
        'Due Date',
        'Invoiced Amount (PHP)',
        'Collected Payments (PHP)',
        'Outstanding Balance (PHP)',
        'Status',
      ],
      filteredInvoices.map((inv) => [
        inv.invoiceNo,
        getCustomerName(inv.customerId),
        inv.issuedAt,
        inv.dueDate,
        inv.amount.toFixed(2),
        inv.paidAmount.toFixed(2),
        Math.max(0, inv.amount - inv.paidAmount).toFixed(2),
        inv.status,
      ])
    );
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Financial Report"
        description="Analyze invoiced totals versus collected payments, partial payments, and overdue balances."
        actions={
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 rounded-md bg-navy-900 px-3.5 py-2 text-xs font-medium text-white hover:bg-navy-800"
          >
            <Download className="h-3.5 w-3.5" />
            Export CSV ({filteredInvoices.length})
          </button>
        }
      />
      <SectionTabs items={REPORTS_TABS} />

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3 rounded-lg border border-slate-200 bg-white p-3.5 text-xs">
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as InvoiceStatus | 'all')}
          className="rounded-md border border-slate-200 bg-white px-2.5 py-1.5"
        >
          <option value="all">All Invoice Statuses</option>
          <option value="paid">Paid</option>
          <option value="partially_paid">Partially Paid</option>
          <option value="unpaid">Unpaid</option>
          <option value="overdue">Overdue</option>
        </select>

        <input
          type="month"
          value={periodFilter}
          onChange={(e) => setPeriodFilter(e.target.value)}
          className="rounded-md border border-slate-200 px-2.5 py-1.5 font-mono"
        />

        {(statusFilter !== 'all' || periodFilter) && (
          <button
            type="button"
            onClick={() => {
              setStatusFilter('all');
              setPeriodFilter('');
            }}
            className="rounded-md px-2.5 py-1.5 font-medium text-slate-500 hover:bg-slate-100"
          >
            Reset
          </button>
        )}
      </div>

      {/* Totals Strip */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
        <div className="rounded-lg border border-slate-200 bg-white p-4">
          <p className="text-xs text-slate-500">Total Invoiced</p>
          <p className="mt-1 font-mono text-lg font-semibold text-slate-900 tabular-nums">
            {formatPHP(totalInvoiced)}
          </p>
        </div>
        <div className="rounded-lg border border-slate-200 bg-white p-4">
          <p className="text-xs text-slate-500">Collected Payments</p>
          <p className="mt-1 font-mono text-lg font-semibold text-emerald-700 tabular-nums">
            {formatPHP(totalCollected)}
          </p>
        </div>
        <div className="rounded-lg border border-slate-200 bg-white p-4">
          <p className="text-xs text-slate-500">Outstanding</p>
          <p className="mt-1 font-mono text-lg font-semibold text-amber-700 tabular-nums">
            {formatPHP(totalOutstanding)}
          </p>
        </div>
        <div className="rounded-lg border border-slate-200 bg-white p-4">
          <p className="text-xs text-slate-500">Partial Payments</p>
          <p className="mt-1 font-mono text-lg font-semibold text-sky-700 tabular-nums">
            {partialCount}
          </p>
        </div>
        <div className="rounded-lg border border-slate-200 bg-white p-4">
          <p className="text-xs text-slate-500">Overdue Invoices</p>
          <p className="mt-1 font-mono text-lg font-semibold text-rose-700 tabular-nums">
            {overdueCount}
          </p>
        </div>
      </div>

      {/* Period & Customer Breakdown */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="overflow-hidden rounded-lg border border-slate-200 bg-white">
          <div className="border-b border-slate-200 px-4 py-3">
            <h2 className="text-sm font-semibold text-slate-900">Revenue by Period</h2>
          </div>
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase text-slate-500">
                <th className="px-4 py-2">Month</th>
                <th className="px-4 py-2 text-right">Invoiced</th>
                <th className="px-4 py-2 text-right">Collected</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {revenueByPeriod.map(([period, vals]) => (
                <tr key={period}>
                  <td className="px-4 py-2.5 font-mono font-medium text-slate-900">{period}</td>
                  <td className="px-4 py-2.5 text-right font-mono tabular-nums">
                    {formatPHP(vals.invoiced)}
                  </td>
                  <td className="px-4 py-2.5 text-right font-mono text-emerald-700 tabular-nums">
                    {formatPHP(vals.collected)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="overflow-hidden rounded-lg border border-slate-200 bg-white">
          <div className="border-b border-slate-200 px-4 py-3">
            <h2 className="text-sm font-semibold text-slate-900">Revenue by Customer</h2>
          </div>
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase text-slate-500">
                <th className="px-4 py-2">Customer</th>
                <th className="px-4 py-2 text-right">Invoiced</th>
                <th className="px-4 py-2 text-right">Collected</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {revenueByCustomer.map((row) => (
                <tr key={row.name}>
                  <td className="px-4 py-2.5 font-medium text-slate-900">{row.name}</td>
                  <td className="px-4 py-2.5 text-right font-mono tabular-nums">
                    {formatPHP(row.invoiced)}
                  </td>
                  <td className="px-4 py-2.5 text-right font-mono text-emerald-700 tabular-nums">
                    {formatPHP(row.collected)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Invoice Ledger */}
      <div className="overflow-hidden rounded-lg border border-slate-200 bg-white">
        <div className="border-b border-slate-200 px-4 py-3">
          <h2 className="text-sm font-semibold text-slate-900">Invoice Ledger</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase text-slate-500">
                <th className="px-4 py-2.5">Invoice #</th>
                <th className="px-4 py-2.5">Customer</th>
                <th className="px-4 py-2.5">Issued</th>
                <th className="px-4 py-2.5 text-right">Invoiced</th>
                <th className="px-4 py-2.5 text-right">Collected</th>
                <th className="px-4 py-2.5 text-right">Balance</th>
                <th className="px-4 py-2.5">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredInvoices.map((inv) => (
                <tr
                  key={inv.id}
                  onClick={() => navigate(`/billing/invoices/${inv.id}`)}
                  className="cursor-pointer hover:bg-slate-50"
                >
                  <td className="px-4 py-2.5 font-mono font-semibold text-blue-600">
                    {inv.invoiceNo}
                  </td>
                  <td className="px-4 py-2.5 font-medium text-slate-900">
                    {getCustomerName(inv.customerId)}
                  </td>
                  <td className="px-4 py-2.5 font-mono text-slate-600">
                    {formatDate(inv.issuedAt)}
                  </td>
                  <td className="px-4 py-2.5 text-right font-mono tabular-nums">
                    {formatPHP(inv.amount)}
                  </td>
                  <td className="px-4 py-2.5 text-right font-mono text-emerald-700 tabular-nums">
                    {formatPHP(inv.paidAmount)}
                  </td>
                  <td className="px-4 py-2.5 text-right font-mono text-amber-700 tabular-nums">
                    {formatPHP(Math.max(0, inv.amount - inv.paidAmount))}
                  </td>
                  <td className="px-4 py-2.5">
                    <StatusBadge status={inv.status} />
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

