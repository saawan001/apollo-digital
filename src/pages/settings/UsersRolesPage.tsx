import React, { useState } from 'react';
import { Edit2, Info, Plus } from 'lucide-react';
import { useLogistics } from '../../context/LogisticsContext';
import { PHILIPPINE_HUBS } from '../../data/mockLogisticsData';
import { PageHeader } from '../../components/ui/PageHeader';
import { SectionTabs } from '../../components/layout/SectionTabs';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { Modal } from '../../components/ui/Modal';
import { SETTINGS_TABS } from './CompanySettingsPage';
import type { AppUser, UserRole } from '../../types/logistics';
import {
  ALL_ROLES,
  PERMISSION_MATRIX,
  ROLE_LABELS,
} from '../../utils/rolePermissions';

interface UsersRolesPageProps {
  initialSection?: 'users' | 'roles';
}

export const UsersRolesPage: React.FC<UsersRolesPageProps> = ({ initialSection = 'users' }) => {
  const { state, createUser, updateUser } = useLogistics();

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<AppUser | null>(null);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<UserRole>('dispatcher');
  const [hubCity, setHubCity] = useState('Makati');
  const [status, setStatus] = useState<'active' | 'inactive'>('active');

  const openCreate = () => {
    setEditing(null);
    setName('');
    setEmail('');
    setRole('dispatcher');
    setHubCity('Makati');
    setStatus('active');
    setModalOpen(true);
  };

  const openEdit = (u: AppUser) => {
    setEditing(u);
    setName(u.name);
    setEmail(u.email);
    setRole(u.role);
    setHubCity(u.hubCity);
    setStatus(u.status);
    setModalOpen(true);
  };

  const handleSave = () => {
    if (!name.trim() || !email.trim()) return;
    const payload = {
      name: name.trim(),
      email: email.trim(),
      role,
      hubCity,
      status,
    };
    if (editing) {
      updateUser({ ...editing, ...payload });
    } else {
      createUser(payload);
    }
    setModalOpen(false);
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title={initialSection === 'roles' ? 'Roles & Permissions Matrix' : 'Users & Roles'}
        description="Manage sample team accounts and review module-level access across the 7 logistics roles."
        actions={
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex items-center gap-1.5 rounded-md bg-navy-900 px-3.5 py-2 text-xs font-medium text-white hover:bg-navy-800"
          >
            <Plus className="h-3.5 w-3.5" />
            Add User
          </button>
        }
      />
      <SectionTabs items={SETTINGS_TABS} />

      <div className="flex items-start gap-2.5 rounded-lg border border-slate-200 bg-slate-100/70 px-4 py-2.5 text-xs text-slate-600">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-slate-500" />
        <p>
          <strong className="text-slate-800">Simulated Role Management:</strong> User directory and
          role-permission matrix are frontend prototype controls. Real authentication and
          server-side authorization are not connected.
        </p>
      </div>

      {/* User Directory */}
      {initialSection === 'users' && (
        <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/80 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                <th className="px-4 py-2.5">Name & Email</th>
                <th className="px-4 py-2.5">Role</th>
                <th className="px-4 py-2.5">Hub</th>
                <th className="px-4 py-2.5">Status</th>
                <th className="px-4 py-2.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {state.users.map((u) => (
                <tr key={u.id} className="hover:bg-slate-50/60">
                  <td className="px-4 py-3">
                    <span className="block font-semibold text-slate-900">{u.name}</span>
                    <span className="text-[11px] text-slate-500">{u.email}</span>
                  </td>
                  <td className="px-4 py-3 font-medium text-slate-800">{ROLE_LABELS[u.role]}</td>
                  <td className="px-4 py-3 text-slate-600">{u.hubCity}</td>
                  <td className="px-4 py-3">
                    <StatusBadge status={u.status} />
                  </td>
                  <td className="px-4 py-3 text-right space-x-2">
                    <button
                      type="button"
                      onClick={() =>
                        updateUser({
                          ...u,
                          status: u.status === 'active' ? 'inactive' : 'active',
                        })
                      }
                      className="rounded border border-slate-200 bg-white px-2 py-1 text-[11px] font-medium text-slate-600 hover:bg-slate-50"
                    >
                      {u.status === 'active' ? 'Deactivate' : 'Activate'}
                    </button>
                    <button
                      type="button"
                      onClick={() => openEdit(u)}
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
      )}

      {/* Role-Permission Matrix */}
      <div className="overflow-hidden rounded-lg border border-slate-200 bg-white">
        <div className="border-b border-slate-200 px-4 py-3">
          <h2 className="text-sm font-semibold text-slate-900">Role-Permission Matrix</h2>
          <p className="text-xs text-slate-500">
            Reference access matrix across operational and administrative modules
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase text-slate-500">
                <th className="px-4 py-2.5">Module</th>
                {ALL_ROLES.map((r) => (
                  <th key={r} className="px-3 py-2.5 text-center">
                    {ROLE_LABELS[r]}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {PERMISSION_MATRIX.map((row) => (
                <tr key={row.module}>
                  <td className="px-4 py-2.5 font-medium text-slate-900">{row.module}</td>
                  {ALL_ROLES.map((r) => {
                    const level = row.access[r];
                    const cls =
                      level === 'Manage'
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                        : level === 'View'
                          ? 'bg-sky-50 text-sky-700 border-sky-200'
                          : 'bg-slate-50 text-slate-400 border-slate-200';
                    return (
                      <td key={r} className="px-3 py-2.5 text-center">
                        <span className={`inline-block rounded border px-2 py-0.5 text-[10px] font-medium ${cls}`}>
                          {level}
                        </span>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? `Edit ${editing.name}` : 'Create Sample User'}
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
              Save User
            </button>
          </>
        }
      >
        <div className="space-y-3 text-xs">
          <div>
            <label className="mb-1 block font-medium text-slate-700">Full Name *</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-md border border-slate-200 px-3 py-1.5"
            />
          </div>
          <div>
            <label className="mb-1 block font-medium text-slate-700">Email *</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-md border border-slate-200 px-3 py-1.5"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block font-medium text-slate-700">Role</label>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value as UserRole)}
                className="w-full rounded-md border border-slate-200 bg-white px-3 py-1.5"
              >
                {ALL_ROLES.map((r) => (
                  <option key={r} value={r}>
                    {ROLE_LABELS[r]}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block font-medium text-slate-700">Hub City</label>
              <select
                value={hubCity}
                onChange={(e) => setHubCity(e.target.value)}
                className="w-full rounded-md border border-slate-200 bg-white px-3 py-1.5"
              >
                {PHILIPPINE_HUBS.map((h) => (
                  <option key={h.city} value={h.city}>
                    {h.city}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label className="mb-1 block font-medium text-slate-700">Status</label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as 'active' | 'inactive')}
              className="w-full rounded-md border border-slate-200 bg-white px-3 py-1.5"
            >
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>
        </div>
      </Modal>
    </div>
  );
};

