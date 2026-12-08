import React, { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { FileSpreadsheet, Plus, Printer } from 'lucide-react';
import { useLogistics } from '../context/LogisticsContext';
import { PageHeader } from '../components/ui/PageHeader';
import { StatusBadge } from '../components/ui/StatusBadge';
import { formatDate, formatPHP } from '../utils/formatters';

export const MonthlyStatementsPage: React.FC = () => {
  const { state, generateStatement } = useLogistics();
  const [searchParams] = useSearchParams();

  const initialCustomer = searchParams.get('customerId') ?? state.customers[0]?.id ?? '';
  const [customerId, setCustomerId] = useState(initialCustomer);
  const [periodLabel, setPeriodLabel] = useState('2026-12');
  const [selectedStatementId, setSelectedStatementId] = useState<string>(
    state.statements[0]?.id ?? ''
  );

  const activeStatement =
    state.statements.find((s) => s.id === selectedStatementId) ?? state.statements[0];

  const statementCustomer = activeStatement
    ? state.customers.find((c) => c.id === activeStatement.customerId)
    : undefined;

  const statementInvoices = activeStatement
    ? state.invoices.filter((i) => activeStatement.invoiceIds.includes(i.id))
    : [];

  const handleGenerate = () => {
    if (!customerId || !periodLabel) return;
    const newId = generateStatement(customerId, periodLabel);
    setSelectedStatementId(newId);
  };

  return (
    <div className="space-y-6">
      <div className="no-print space-y-5">
        <PageHeader
          title="Monthly Customer Statements"
          description="Generate consolidated monthly billing statements from actual customer invoices and payments."
          backTo={{ label: 'Back to Billing', to: '/billing' }}
          actions={
            activeStatement && (
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
              >
                <Printer className="h-3.5 w-3.5" />
                Print Statement
              </button>
            )
          }
        />

        {/* Statement Generator Bar */}
        <div className="flex flex-col gap-3 rounded-lg border border-slate-200 bg-white p-4 sm:flex-row sm:items-end">
          <div className="flex-1">
            <label className="mb-1 block text-xs font-medium text-slate-700">Customer</label>
            <select
              value={customerId}
              onChange={(e) => setCustomerId(e.target.value)}
              className="w-full rounded-md border border-slate-200 bg-white px-3 py-1.5 text-xs"
            >
              {state.customers.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} ({c.billingCycle === 'monthly' ? 'Monthly' : 'Per Shipment'})
                </option>
              ))}
            </select>
          </div>
          <div className="w-full sm:w-44">
            <label className="mb-1 block text-xs font-medium text-slate-700">
              Statement Period
            </label>
            <input
              type="month"
              value={periodLabel}
              onChange={(e) => setPeriodLabel(e.target.value)}
              className="w-full rounded-md border border-slate-200 px-3 py-1.5 font-mono text-xs"
            />
          </div>
          <button
            type="button"
            onClick={handleGenerate}
            className="inline-flex items-center justify-center gap-1.5 rounded-md bg-navy-900 px-4 py-2 text-xs font-medium text-white hover:bg-navy-800"
          >
            <Plus className="h-3.5 w-3.5" />
            Generate Statement
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Left: Generated Statements List */}
        <div className="no-print lg:col-span-1 rounded-lg border border-slate-200 bg-white">
          <div className="flex items-center gap-2 border-b border-slate-200 px-4 py-3">
            <FileSpreadsheet className="h-4 w-4 text-slate-500" />
            <h2 className="text-sm font-semibold text-slate-900">Generated Statements</h2>
          </div>
          <div className="divide-y divide-slate-100">
            {state.statements.map((stmt) => {
              const cust = state.customers.find((c) => c.id === stmt.customerId);
              const isSelected = activeStatement?.id === stmt.id;
              return (
                <button
                  key={stmt.id}
                  type="button"
                  onClick={() => setSelectedStatementId(stmt.id)}
                  className={`flex w-full items-center justify-between px-4 py-3 text-left transition-colors ${
                    isSelected ? 'bg-blue-50/60' : 'hover:bg-slate-50'
                  }`}
                >
                  <div className="min-w-0">
                    <p className="font-mono text-xs font-semibold text-slate-900">
                      {stmt.statementNo}
                    </p>
                    <p className="truncate text-xs text-slate-600">{cust?.name ?? stmt.customerId}</p>
                    <p className="font-mono text-[11px] text-slate-400">
                      Period: {stmt.periodLabel}
                    </p>
                  </div>
                  <div className="text-right shrink-0 ml-2">
                    <StatusBadge status={stmt.status} />
                    <p className="mt-1 font-mono text-xs font-semibold text-slate-900 tabular-nums">
                      {formatPHP(stmt.closingBalance)}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right: Printable Statement View */}
        <div className="lg:col-span-2">
          {activeStatement ? (
            <div className="rounded-lg border border-slate-200 bg-white p-6 sm:p-8 space-y-6">
              <div className="flex flex-col gap-4 border-b border-slate-200 pb-5 sm:flex-row sm:justify-between">
                <div>
                  <p className="text-base font-bold text-slate-900">Apollos Digital Logistics</p>
                  <p className="mt-1 text-xs text-slate-500">
                    Statement of Account • Period {activeStatement.periodLabel}
                  </p>
                </div>
                <div className="sm:text-right">
                  <p className="font-mono text-base font-bold text-slate-900">
                    {activeStatement.statementNo}
                  </p>
                  <p className="text-xs text-slate-500">
                    Generated: <span className="font-mono">{formatDate(activeStatement.generatedAt)}</span>
                  </p>
                </div>
              </div>

              <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between text-xs">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    Account
                  </p>
                  <p className="mt-1 text-sm font-semibold text-slate-900">
                    {statementCustomer?.name}
                  </p>
                  <p className="text-slate-600">
                    {statementCustomer?.address}, {statementCustomer?.city}
                  </p>
                </div>
                <StatusBadge status={activeStatement.status} size="md" />
              </div>

              {/* Balance Summary Grid */}
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 rounded-md border border-slate-200 bg-slate-50/70 p-4 text-xs">
                <div>
                  <p className="text-slate-500">Opening Balance</p>
                  <p className="mt-1 font-mono text-sm font-semibold text-slate-900 tabular-nums">
                    {formatPHP(activeStatement.openingBalance)}
                  </p>
                </div>
                <div>
                  <p className="text-slate-500">Invoices Issued</p>
                  <p className="mt-1 font-mono text-sm font-semibold text-slate-900 tabular-nums">
                    {formatPHP(activeStatement.invoicesIssuedTotal)}
                  </p>
                </div>
                <div>
                  <p className="text-slate-500">Payments Received</p>
                  <p className="mt-1 font-mono text-sm font-semibold text-emerald-700 tabular-nums">
                    -{formatPHP(activeStatement.paymentsReceivedTotal)}
                  </p>
                </div>
                <div>
                  <p className="text-slate-500">Outstanding Balance</p>
                  <p className="mt-1 font-mono text-sm font-bold text-slate-900 tabular-nums">
                    {formatPHP(activeStatement.closingBalance)}
                  </p>
                </div>
              </div>

              {/* Itemized Invoices */}
              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-3">
                  Invoices in Period ({statementInvoices.length})
                </h3>
                {statementInvoices.length === 0 ? (
                  <p className="text-xs text-slate-500">
                    No invoices issued during {activeStatement.periodLabel}.
                  </p>
                ) : (
                  <div className="overflow-x-auto rounded-md border border-slate-200">
                    <table className="w-full border-collapse text-left text-xs">
                      <thead>
                        <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase text-slate-500">
                          <th className="px-3 py-2">Invoice #</th>
                          <th className="px-3 py-2">Issued</th>
                          <th className="px-3 py-2 text-right">Amount</th>
                          <th className="px-3 py-2 text-right">Paid</th>
                          <th className="px-3 py-2">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {statementInvoices.map((inv) => (
                          <tr key={inv.id}>
                            <td className="px-3 py-2 font-mono font-semibold text-blue-600">
                              <Link to={`/billing/invoices/${inv.id}`} className="hover:underline">
                                {inv.invoiceNo}
                              </Link>
                            </td>
                            <td className="px-3 py-2 font-mono text-slate-600">
                              {formatDate(inv.issuedAt)}
                            </td>
                            <td className="px-3 py-2 text-right font-mono tabular-nums">
                              {formatPHP(inv.amount)}
                            </td>
                            <td className="px-3 py-2 text-right font-mono text-emerald-700 tabular-nums">
                              {formatPHP(inv.paidAmount)}
                            </td>
                            <td className="px-3 py-2">
                              <StatusBadge status={inv.status} />
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="rounded-lg border border-dashed border-slate-200 bg-white p-10 text-center text-xs text-slate-500">
              Select or generate a monthly statement to preview.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

