import React, { useState } from 'react';
import { Edit2, Plus } from 'lucide-react';
import { useLogistics } from '../../context/LogisticsContext';
import { PageHeader } from '../../components/ui/PageHeader';
import { SectionTabs } from '../../components/layout/SectionTabs';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { Modal } from '../../components/ui/Modal';
import { SETTINGS_TABS } from './CompanySettingsPage';
import type { DeliveryServiceConfig, ServiceLevel } from '../../types/logistics';

export const ServicesSettingsPage: React.FC = () => {
  const { state, createService, updateService } = useLogistics();
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<DeliveryServiceConfig | null>(null);
  const [code, setCode] = useState<ServiceLevel>('standard');
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [estimatedRange, setEstimatedRange] = useState('');
  const [active, setActive] = useState(true);

  const openCreate = () => {
    setEditing(null);
    setCode('standard');
    setName('');
    setDescription('');
    setEstimatedRange('2–4 business days');
    setActive(true);
    setModalOpen(true);
  };

  const openEdit = (s: DeliveryServiceConfig) => {
    setEditing(s);
    setCode(s.code);
    setName(s.name);
    setDescription(s.description);
    setEstimatedRange(s.estimatedRange);
    setActive(s.active);
    setModalOpen(true);
  };

  const handleSave = () => {
    if (!name.trim()) return;
    const payload = {
      code,
      name: name.trim(),
      description: description.trim(),
      estimatedRange: estimatedRange.trim(),
      active,
    };
    if (editing) {
      updateService({ ...editing, ...payload });
    } else {
      createService(payload);
    }
    setModalOpen(false);
  };

  return (
    <div className="space-y-4">
      <PageHeader
        title="Delivery Services"
        description="Manage active service tiers available in booking creation. Deactivating a service hides it from new bookings without affecting historical shipments."
        actions={
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex items-center gap-1.5 rounded-md bg-navy-900 px-3.5 py-2 text-xs font-medium text-white hover:bg-navy-800"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Service
          </button>
        }
      />
      <SectionTabs items={SETTINGS_TABS} />

      <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white">
        <table className="w-full border-collapse text-left text-xs">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50/80 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              <th className="px-4 py-2.5">Service Name</th>
              <th className="px-4 py-2.5">Code</th>
              <th className="px-4 py-2.5">Description</th>
              <th className="px-4 py-2.5">Est. Delivery</th>
              <th className="px-4 py-2.5">Status</th>
              <th className="px-4 py-2.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {state.services.map((srv) => (
              <tr key={srv.id} className="hover:bg-slate-50/60">
                <td className="px-4 py-3 font-semibold text-slate-900">{srv.name}</td>
                <td className="px-4 py-3 font-mono text-slate-500">{srv.code}</td>
                <td className="px-4 py-3 text-slate-600">{srv.description}</td>
                <td className="px-4 py-3 text-slate-700">{srv.estimatedRange}</td>
                <td className="px-4 py-3">
                  <StatusBadge status={srv.active ? 'active' : 'inactive'} />
                </td>
                <td className="px-4 py-3 text-right space-x-2">
                  <button
                    type="button"
                    onClick={() => updateService({ ...srv, active: !srv.active })}
                    className="rounded border border-slate-200 bg-white px-2 py-1 text-[11px] font-medium text-slate-600 hover:bg-slate-50"
                  >
                    {srv.active ? 'Deactivate' : 'Activate'}
                  </button>
                  <button
                    type="button"
                    onClick={() => openEdit(srv)}
                    className="inline-flex items-center gap-1 rounded border border-slate-200 bg-white px-2 py-1 text-[11px] font-medium text-slate-700 hover:bg-slate-50"
                  >
                    <Edit2 className="h-3 w-3" />
                    Edit
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? `Edit ${editing.name}` : 'Add Delivery Service'}
        footer={
          <>
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="rounded-md border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSave}
              className="rounded-md bg-navy-900 px-3.5 py-1.5 text-xs font-medium text-white hover:bg-navy-800"
            >
              Save Service
            </button>
          </>
        }
      >
        <div className="space-y-3 text-xs">
          <div>
            <label className="mb-1 block font-medium text-slate-700">Service Name *</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-md border border-slate-200 px-3 py-1.5"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block font-medium text-slate-700">Service Tier Code</label>
              <select
                value={code}
                onChange={(e) => setCode(e.target.value as ServiceLevel)}
                className="w-full rounded-md border border-slate-200 bg-white px-3 py-1.5"
              >
                <option value="same_day">same_day</option>
                <option value="express">express</option>
                <option value="standard">standard</option>
                <option value="economy">economy</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block font-medium text-slate-700">Est. Delivery Range</label>
              <input
                type="text"
                value={estimatedRange}
                onChange={(e) => setEstimatedRange(e.target.value)}
                className="w-full rounded-md border border-slate-200 px-3 py-1.5"
              />
            </div>
          </div>
          <div>
            <label className="mb-1 block font-medium text-slate-700">Description</label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full rounded-md border border-slate-200 px-3 py-1.5"
            />
          </div>
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={active}
              onChange={(e) => setActive(e.target.checked)}
              className="rounded border-slate-300"
            />
            <span className="font-medium text-slate-700">Active for new bookings</span>
          </label>
        </div>
      </Modal>
    </div>
  );
};

