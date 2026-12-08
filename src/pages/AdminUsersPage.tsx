import React, { useState } from 'react';
import { Search, Trash2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { StatusText } from '../components/StatusText';
import { UserRole } from '../types';
import { formatShortDate } from '../utils/formatters';

export const AdminUsersPage: React.FC = () => {
  const { users, currentUser, updateUserStatus, deleteUser } = useApp();
  const [roleFilter, setRoleFilter] = useState<'ALL' | UserRole>('ALL');
  const [search, setSearch] = useState('');

  const filteredUsers = users.filter((u) => {
    const matchesRole = roleFilter === 'ALL' || u.role === roleFilter;
    const q = search.trim().toLowerCase();
    const matchesSearch =
      !q ||
      u.fullName.toLowerCase().includes(q) ||
      u.organizationName.toLowerCase().includes(q) ||
      u.email.toLowerCase().includes(q);
    return matchesRole && matchesSearch;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-[#14221B] tracking-tight">
            Manage Donors, NGOs &amp; Administrators
          </h2>
          <p className="mt-1 text-sm text-[#55665D]">
            Verify new institutional accounts, manage active roles, or revoke
            access.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-[#65756C] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name or org..."
              className="pl-9 pr-3 py-2 bg-white border border-[#D4D8CE] rounded-lg text-sm text-[#14221B] focus:outline-none focus:border-[#155E3D]"
            />
          </div>

          <div className="inline-flex items-center gap-1 p-1 bg-[#EDEFE8] rounded-lg">
            {(['ALL', 'DONOR', 'NGO', 'ADMIN'] as const).map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setRoleFilter(r)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                  roleFilter === r
                    ? 'bg-white text-[#155E3D] shadow-sm'
                    : 'text-[#55665D] hover:text-[#14221B]'
                }`}
              >
                {r === 'ALL' ? 'All' : r}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="bg-white border border-[#E4E6DF] rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#E4E6DF] bg-[#FAF9F5] text-xs font-semibold text-[#55665D]">
                <th className="py-3 px-4">Organization &amp; Contact</th>
                <th className="py-3 px-4">Role</th>
                <th className="py-3 px-4">Phone &amp; Email</th>
                <th className="py-3 px-4">Joined</th>
                <th className="py-3 px-4">Account Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F0F1EC] text-sm">
              {filteredUsers.map((u) => (
                <tr key={u.id} className="hover:bg-[#FAF9F5]">
                  <td className="py-3.5 px-4">
                    <p className="font-semibold text-[#14221B]">
                      {u.organizationName}
                    </p>
                    <p className="text-xs text-[#55665D]">{u.fullName}</p>
                  </td>
                  <td className="py-3.5 px-4 font-mono text-xs text-[#34443C]">
                    {u.role}
                  </td>
                  <td className="py-3.5 px-4">
                    <p className="text-xs text-[#14221B] font-mono">
                      {u.email}
                    </p>
                    <p className="text-xs text-[#65756C] font-mono">
                      {u.phone}
                    </p>
                  </td>
                  <td className="py-3.5 px-4 font-mono text-xs text-[#55665D]">
                    {formatShortDate(u.createdAt)}
                  </td>
                  <td className="py-3.5 px-4">
                    <StatusText status={u.status} />
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    <div className="inline-flex items-center gap-2">
                      {u.status !== 'Approved' && (
                        <button
                          type="button"
                          onClick={() => updateUserStatus(u.id, 'Approved')}
                          className="px-2.5 py-1 bg-[#155E3D] hover:bg-[#0F492F] text-white text-xs font-medium rounded-md cursor-pointer"
                        >
                          Approve
                        </button>
                      )}
                      {u.status !== 'Rejected' &&
                        currentUser?.id !== u.id && (
                          <button
                            type="button"
                            onClick={() => updateUserStatus(u.id, 'Rejected')}
                            className="px-2.5 py-1 bg-white border border-[#D4D8CE] hover:border-[#B91C1C] text-[#B91C1C] text-xs font-medium rounded-md cursor-pointer"
                          >
                            Reject
                          </button>
                        )}
                      {currentUser?.id !== u.id && (
                        <button
                          type="button"
                          onClick={() => deleteUser(u.id)}
                          className="p-1.5 text-[#65756C] hover:text-[#B91C1C] rounded-md cursor-pointer"
                          aria-label={`Remove ${u.fullName}`}
                          title="Remove user"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
              {filteredUsers.length === 0 && (
                <tr>
                  <td
                    colSpan={6}
                    className="py-10 text-center text-sm text-[#65756C]"
                  >
                    No users match the selected filter.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
