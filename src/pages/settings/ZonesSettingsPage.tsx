import React, { useState } from 'react';
import { Edit2, Plus } from 'lucide-react';
import { useLogistics } from '../../context/LogisticsContext';
import { PageHeader } from '../../components/ui/PageHeader';
import { SectionTabs } from '../../components/layout/SectionTabs';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { Modal } from '../../components/ui/Modal';
import { SETTINGS_TABS } from './CompanySettingsPage';
import type { DeliveryZone } from '../../types/logistics';

export const ZonesSettingsPage: React.FC = () => {
  const { state, createZone, updateZone } = useLogistics();
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<DeliveryZone | null>(null);
  const [name, setName] = useState('');
  const [zoneGroup, setZoneGroup] = useState<DeliveryZone['zoneGroup']>('NCR');
  const [hubCitiesText, setHubCitiesText] = useState('');
  const [active, setActive] = useState(true);

  const openCreate = () => {
    setEditing(null);
    setName('');
    setZoneGroup('Luzon');
    setHubCitiesText('');
    setActive(true);
    setModalOpen(true);
  };

  const openEdit = (z: DeliveryZone) => {
    setEditing(z);
    setName(z.name);
    setZoneGroup(z.zoneGroup);
    setHubCitiesText(z.hubCities.join(', '));
    setActive(z.active);
    setModalOpen(true);
  };

  const handleSave = () => {
    if (!name.trim()) return;
    const hubCities = hubCitiesText
      .split(',')
      .map((c) => c.trim())
      .filter(Boolean);
    const payload = {
      name: name.trim(),
      zoneGroup,
      hubCities,
      active,
    };
    if (editing) {
      updateZone({ ...editing, ...payload });
    } else {
      createZone(payload);
    }
    setModalOpen(false);
  };

  return (
    <div className="space-y-4">
      <PageHeader
        title="Delivery Zones"
        description="Configure domestic Philippine origin/destination zones and hub cities. Deactivated zones are excluded from new bookings and rate rules."
        actions={
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex items-center gap-1.5 rounded-md bg-navy-900 px-3.5 py-2 text-xs font-medium text-white hover:bg-navy-800"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Zone
          </button>
        }
      />
      <SectionTabs items={SETTINGS_TABS} />

      <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white">
        <table className="w-full border-collapse text-left text-xs">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50/80 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              <th className="px-4 py-2.5">Zone Name</th>
              <th className="px-4 py-2.5">Zone Group</th>
              <th className="px-4 py-2.5">Included Hub Cities</th>
              <th className="px-4 py-2.5">Status</th>
              <th className="px-4 py-2.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {state.zones.map((z) => (
              <tr key={z.id} className="hover:bg-slate-50/60">
                <td className="px-4 py-3 font-semibold text-slate-900">{z.name}</td>
                <td className="px-4 py-3 font-mono text-slate-700">{z.zoneGroup}</td>
                <td className="px-4 py-3 text-slate-600">
                  {z.hubCities.length > 0 ? z.hubCities.join(', ') : '—'}
                </td>
                <td className="px-4 py-3">
                  <StatusBadge status={z.active ? 'active' : 'inactive'} />
                </td>
                <td className="px-4 py-3 text-right space-x-2">
                  <button
                    type="button"
                    onClick={() => updateZone({ ...z, active: !z.active })}
                    className="rounded border border-slate-200 bg-white px-2 py-1 text-[11px] font-medium text-slate-600 hover:bg-slate-50"
                  >
                    {z.active ? 'Deactivate' : 'Activate'}
                  </button>
                  <button
                    type="button"
                    onClick={() => openEdit(z)}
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
        title={editing ? `Edit ${editing.name}` : 'Add Delivery Zone'}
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
              Save Zone
            </button>
          </>
        }
      >
        <div className="space-y-3 text-xs">
          <div>
            <label className="mb-1 block font-medium text-slate-700">Zone Name *</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Northern Luzon"
              className="w-full rounded-md border border-slate-200 px-3 py-1.5"
            />
          </div>
          <div>
            <label className="mb-1 block font-medium text-slate-700">Zone Group</label>
            <select
              value={zoneGroup}
              onChange={(e) => setZoneGroup(e.target.value as DeliveryZone['zoneGroup'])}
              className="w-full rounded-md border border-slate-200 bg-white px-3 py-1.5"
            >
              <option value="NCR">NCR</option>
              <option value="Luzon">Luzon</option>
              <option value="Visayas">Visayas</option>
              <option value="Mindanao">Mindanao</option>
            </select>
          </div>
          <div>
            <label className="mb-1 block font-medium text-slate-700">
              Hub Cities (comma-separated)
            </label>
            <input
              type="text"
              value={hubCitiesText}
              onChange={(e) => setHubCitiesText(e.target.value)}
              placeholder="e.g. Baguio, Clark, Subic"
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
            <span className="font-medium text-slate-700">Active for new bookings & rates</span>
          </label>
        </div>
      </Modal>
    </div>
  );
};

