import React, { useMemo, useState } from 'react';
import { useApp } from '../context/AppContext';
import { StatusText } from '../components/StatusText';
import { RequestStatus } from '../types';
import { formatDateTime } from '../utils/formatters';

export const RequestsPage: React.FC = () => {
  const { currentUser, requests, updateRequestStatus } = useApp();
  const [statusFilter, setStatusFilter] = useState<'All' | RequestStatus>('All');

  const visibleRequests = useMemo(() => {
    const roleScoped = requests.filter((r) => {
      if (!currentUser || currentUser.role === 'ADMIN') return true;
      if (currentUser.role === 'DONOR') return r.donorId === currentUser.id;
      return r.ngoId === currentUser.id;
    });

    if (statusFilter === 'All') return roleScoped;
    return roleScoped.filter((r) => r.status === statusFilter);
  }, [requests, currentUser, statusFilter]);

  const canManageApproval =
    currentUser?.role === 'DONOR' || currentUser?.role === 'ADMIN';

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-[#14221B] tracking-tight">
            Food Donation Requests
          </h2>
          <p className="mt-1 text-sm text-[#55665D]">
            {canManageApproval
              ? 'Review incoming NGO requests, approve pickups, or mark deliveries completed.'
              : 'Track live approval and handover status for your requested food batches.'}
          </p>
        </div>

        <div className="inline-flex flex-wrap items-center gap-1 p-1 bg-[#EDEFE8] rounded-lg self-start">
          {(['All', 'Pending', 'Approved', 'Completed', 'Rejected'] as const).map(
            (st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                  statusFilter === st
                    ? 'bg-white text-[#155E3D] shadow-sm'
                    : 'text-[#55665D] hover:text-[#14221B]'
                }`}
              >
                {st}
              </button>
            )
          )}
        </div>
      </div>

      {visibleRequests.length === 0 ? (
        <div className="bg-white border border-[#E4E6DF] rounded-xl p-10 text-center">
          <p className="text-sm font-medium text-[#14221B]">
            No donation requests found for this status.
          </p>
          <p className="mt-1 text-xs text-[#55665D]">
            Requests appear here as soon as NGOs claim available surplus food.
          </p>
        </div>
      ) : (
        <div className="bg-white border border-[#E4E6DF] rounded-xl divide-y divide-[#F0F1EC]">
          {visibleRequests.map((req) => (
            <div
              key={req.id}
              className="p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
            >
              <div className="space-y-1.5 min-w-0">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="font-mono text-xs text-[#65756C]">
                    {req.id}
                  </span>
                  <span className="text-xs text-[#C3C9C1]">/</span>
                  <h3 className="font-display font-semibold text-base text-[#14221B]">
                    {req.foodName}
                  </h3>
                  <span className="text-xs text-[#65756C]">·</span>
                  <span className="text-xs text-[#55665D]">{req.category}</span>
                  <span className="text-xs text-[#65756C]">·</span>
                  <StatusText status={req.status} />
                </div>

                <div className="text-sm text-[#44544C] flex flex-wrap items-center gap-x-4 gap-y-1">
                  <span>
                    Donor:{' '}
                    <strong className="font-medium text-[#14221B]">
                      {req.donorOrg}
                    </strong>
                  </span>
                  <span>
                    NGO:{' '}
                    <strong className="font-medium text-[#14221B]">
                      {req.ngoOrg}
                    </strong>{' '}
                    ({req.ngoName})
                  </span>
                  <span>
                    Requested Qty:{' '}
                    <strong className="font-mono font-semibold text-[#14221B]">
                      {req.requestedQuantity} {req.unit}
                    </strong>
                  </span>
                </div>

                <p className="text-xs text-[#55665D]">
                  Pickup: {req.pickupLocation} · Note: {req.pickupNote} ·{' '}
                  <span className="font-mono">
                    {formatDateTime(req.requestedAt)}
                  </span>
                </p>
              </div>

              {canManageApproval && (
                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  {req.status === 'Pending' && (
                    <>
                      <button
                        type="button"
                        onClick={() => updateRequestStatus(req.id, 'Approved')}
                        className="px-3.5 py-2 bg-[#155E3D] hover:bg-[#0F492F] text-white text-xs font-semibold rounded-lg transition-colors cursor-pointer"
                      >
                        Approve Request
                      </button>
                      <button
                        type="button"
                        onClick={() => updateRequestStatus(req.id, 'Rejected')}
                        className="px-3.5 py-2 bg-white border border-[#D4D8CE] hover:border-[#B91C1C] text-[#B91C1C] text-xs font-semibold rounded-lg transition-colors cursor-pointer"
                      >
                        Reject
                      </button>
                    </>
                  )}
                  {req.status === 'Approved' && (
                    <button
                      type="button"
                      onClick={() => updateRequestStatus(req.id, 'Completed')}
                      className="px-3.5 py-2 bg-[#0F3D28] hover:bg-[#155E3D] text-white text-xs font-semibold rounded-lg transition-colors cursor-pointer"
                    >
                      Mark Completed
                    </button>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
