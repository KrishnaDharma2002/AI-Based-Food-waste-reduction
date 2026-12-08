import React, { useMemo, useState } from 'react';
import { useApp } from '../context/AppContext';
import { StatMetric } from '../components/StatMetric';
import { StatusText } from '../components/StatusText';
import {
  CategoryDistributionChart,
  MonthlyDonationsChart,
} from '../components/Charts';
import { HISTORICAL_MONTHLY_STATS } from '../data/seedData';
import { computeListingKg, formatDateTime } from '../utils/formatters';
import { FoodCategory } from '../types';

export const AdminDashboard: React.FC = () => {
  const {
    users,
    foodListings,
    requests,
    activities,
    navigate,
    updateUserStatus,
    updateRequestStatus,
  } = useApp();

  const [activeTab, setActiveTab] = useState<'overview' | 'donations' | 'history'>('overview');

  const stats = useMemo(() => {
    const availableCount = foodListings.filter(
      (f) => f.status === 'Available'
    ).length;
    const pendingReqCount = requests.filter(
      (r) => r.status === 'Pending'
    ).length;
    const completedReqCount = requests.filter(
      (r) => r.status === 'Completed'
    ).length;

    const currentDonatedKg = Math.round(
      foodListings.reduce((sum, f) => sum + computeListingKg(f), 0)
    );
    const currentRedistributedKg = Math.round(
      foodListings
        .filter((f) => f.status === 'Completed')
        .reduce((sum, f) => sum + computeListingKg(f), 0)
    );

    const totalWasteReducedKg =
      HISTORICAL_MONTHLY_STATS.reduce((s, m) => s + m.redistributedKg, 0) +
      currentRedistributedKg;

    const co2AvoidedKg = Math.round(totalWasteReducedKg * 2.5);

    const monthlyData = [
      ...HISTORICAL_MONTHLY_STATS,
      {
        month: 'Dec',
        donatedKg: currentDonatedKg,
        redistributedKg: currentRedistributedKg,
      },
    ];

    const categories: FoodCategory[] = [
      'Rice',
      'Meals',
      'Vegetables',
      'Fruits',
      'Snacks',
      'Others',
    ];
    const categoryData = categories.map((cat) => ({
      name: cat,
      value: Math.round(
        foodListings
          .filter((f) => f.category === cat)
          .reduce((sum, f) => sum + computeListingKg(f), 0)
      ),
    }));

    return {
      availableCount,
      pendingReqCount,
      completedReqCount,
      totalWasteReducedKg,
      co2AvoidedKg,
      monthlyData,
      categoryData,
    };
  }, [foodListings, requests]);

  const pendingUsers = users.filter((u) => u.status === 'Pending');

  return (
    <div className="space-y-8">
      {/* Header + Sub-View Tabs */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-[#14221B] tracking-tight">
            System Governance &amp; Redistribution Overview
          </h2>
          <p className="mt-1 text-sm text-[#55665D]">
            Monitor registered donors and NGOs, surplus food batches, and
            waste-reduction impact.
          </p>
        </div>

        <div className="inline-flex items-center gap-1 p-1 bg-[#EDEFE8] rounded-lg self-start">
          {(
            [
              { key: 'overview', label: 'Overview' },
              { key: 'donations', label: 'All Food Donations' },
              { key: 'history', label: 'Donation History' },
            ] as const
          ).map((t) => (
            <button
              key={t.key}
              type="button"
              onClick={() => setActiveTab(t.key)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                activeTab === t.key
                  ? 'bg-white text-[#155E3D] shadow-sm'
                  : 'text-[#55665D] hover:text-[#14221B]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* KPI Metrics Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        <StatMetric
          label="Registered Users"
          value={users.length}
          detail={`${pendingUsers.length} awaiting approval`}
        />
        <StatMetric
          label="Total Donations"
          value={foodListings.length}
          detail="Active + archived batches"
        />
        <StatMetric
          label="Available Surplus"
          value={stats.availableCount}
          detail="Ready for NGO pickup"
        />
        <StatMetric
          label="Pending Requests"
          value={stats.pendingReqCount}
          detail="Awaiting donor action"
        />
        <StatMetric
          label="Completed"
          value={stats.completedReqCount}
          detail="Verified handovers"
        />
        <StatMetric
          label="Waste Reduced"
          value={stats.totalWasteReducedKg}
          unit="kg"
          detail={`~${stats.co2AvoidedKg} kg CO₂ avoided`}
        />
      </div>

      {activeTab === 'overview' && (
        <>
          {/* Pending Account Verifications Banner */}
          {pendingUsers.length > 0 && (
            <div className="bg-white border border-[#E4E6DF] rounded-xl p-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
                <div>
                  <h3 className="font-display text-base font-semibold text-[#14221B]">
                    Pending Account Verifications ({pendingUsers.length})
                  </h3>
                  <p className="text-xs text-[#55665D]">
                    Review newly onboarded Donors and NGOs before granting
                    dispatch access.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => navigate('admin-users')}
                  className="text-xs font-semibold text-[#155E3D] hover:underline self-start sm:self-auto cursor-pointer"
                >
                  Open Full User Directory
                </button>
              </div>

              <div className="divide-y divide-[#F0F1EC]">
                {pendingUsers.map((u) => (
                  <div
                    key={u.id}
                    className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#14221B]">
                        {u.organizationName}
                      </p>
                      <p className="text-xs text-[#55665D]">
                        {u.fullName} · {u.role} · {u.email}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => updateUserStatus(u.id, 'Approved')}
                        className="px-3 py-1.5 bg-[#155E3D] hover:bg-[#0F492F] text-white text-xs font-medium rounded-lg cursor-pointer"
                      >
                        Approve
                      </button>
                      <button
                        type="button"
                        onClick={() => updateUserStatus(u.id, 'Rejected')}
                        className="px-3 py-1.5 bg-white border border-[#D4D8CE] hover:border-[#B91C1C] text-[#B91C1C] text-xs font-medium rounded-lg cursor-pointer"
                      >
                        Reject
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Charts Row */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7 bg-white border border-[#E4E6DF] rounded-xl p-6">
              <h3 className="font-display text-base font-semibold text-[#14221B]">
                Monthly Donations vs. Redistribution
              </h3>
              <p className="text-xs text-[#55665D] mb-4">
                6-month institutional volume normalized to equivalent kilograms
              </p>
              <MonthlyDonationsChart data={stats.monthlyData} />
            </div>

            <div className="lg:col-span-5 bg-white border border-[#E4E6DF] rounded-xl p-6">
              <h3 className="font-display text-base font-semibold text-[#14221B]">
                Surplus Food Categories
              </h3>
              <p className="text-xs text-[#55665D] mb-4">
                Share of donated volume by food classification
              </p>
              <CategoryDistributionChart data={stats.categoryData} />
            </div>
          </div>

          {/* Recent Activities & Pending Requests */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-6 bg-white border border-[#E4E6DF] rounded-xl p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-display text-base font-semibold text-[#14221B]">
                  Recent System Activity
                </h3>
                <span className="text-xs text-[#65756C]">
                  Latest {Math.min(6, activities.length)} events
                </span>
              </div>
              <div className="divide-y divide-[#F0F1EC]">
                {activities.slice(0, 6).map((act) => (
                  <div key={act.id} className="py-3 first:pt-0 last:pb-0">
                    <p className="text-sm text-[#14221B] font-medium">
                      {act.action}
                    </p>
                    <p className="mt-0.5 text-xs text-[#55665D]">
                      {act.actorName} ({act.actorRole}) · {act.target} ·{' '}
                      <span className="font-mono">
                        {formatDateTime(act.timestamp)}
                      </span>
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-6 bg-white border border-[#E4E6DF] rounded-xl p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-display text-base font-semibold text-[#14221B]">
                  Active NGO Requests
                </h3>
                <button
                  type="button"
                  onClick={() => navigate('requests')}
                  className="text-xs font-semibold text-[#155E3D] hover:underline cursor-pointer"
                >
                  View All Requests
                </button>
              </div>
              <div className="divide-y divide-[#F0F1EC]">
                {requests.slice(0, 5).map((req) => (
                  <div
                    key={req.id}
                    className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#14221B] truncate">
                        {req.foodName}
                      </p>
                      <p className="text-xs text-[#55665D] truncate">
                        {req.ngoOrg} ·{' '}
                        <span className="font-mono tabular-nums">
                          {req.requestedQuantity} {req.unit}
                        </span>
                      </p>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <StatusText status={req.status} />
                      {req.status === 'Pending' && (
                        <button
                          type="button"
                          onClick={() => updateRequestStatus(req.id, 'Approved')}
                          className="px-2.5 py-1 bg-[#155E3D] text-white text-xs font-medium rounded-md cursor-pointer"
                        >
                          Approve
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </>
      )}

      {activeTab === 'donations' && (
        <div className="bg-white border border-[#E4E6DF] rounded-xl overflow-hidden">
          <div className="px-6 py-4 border-b border-[#E4E6DF] flex items-center justify-between">
            <h3 className="font-display text-base font-semibold text-[#14221B]">
              All Food Donations ({foodListings.length})
            </h3>
            <button
              type="button"
              onClick={() => navigate('add-food')}
              className="px-3.5 py-1.5 bg-[#155E3D] text-white text-xs font-semibold rounded-lg cursor-pointer"
            >
              Add Listing
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#E4E6DF] bg-[#FAF9F5] text-xs font-semibold text-[#55665D]">
                  <th className="py-3 px-4">Food Item</th>
                  <th className="py-3 px-4">Category</th>
                  <th className="py-3 px-4">Donor Organization</th>
                  <th className="py-3 px-4 text-right">Quantity</th>
                  <th className="py-3 px-4">Expiry</th>
                  <th className="py-3 px-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F0F1EC] text-sm">
                {foodListings.map((f) => (
                  <tr key={f.id} className="hover:bg-[#FAF9F5]">
                    <td className="py-3 px-4 font-medium text-[#14221B]">
                      {f.foodName}
                    </td>
                    <td className="py-3 px-4 text-[#44544C]">{f.category}</td>
                    <td className="py-3 px-4 text-[#44544C]">
                      {f.organizationName}
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums text-[#14221B]">
                      {f.quantity} {f.unit}
                    </td>
                    <td className="py-3 px-4 font-mono text-xs text-[#55665D]">
                      {formatDateTime(f.expiresAt)}
                    </td>
                    <td className="py-3 px-4">
                      <StatusText status={f.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'history' && (
        <div className="bg-white border border-[#E4E6DF] rounded-xl overflow-hidden">
          <div className="px-6 py-4 border-b border-[#E4E6DF]">
            <h3 className="font-display text-base font-semibold text-[#14221B]">
              Redistribution &amp; Handover History
            </h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#E4E6DF] bg-[#FAF9F5] text-xs font-semibold text-[#55665D]">
                  <th className="py-3 px-4">Request ID</th>
                  <th className="py-3 px-4">Food Item</th>
                  <th className="py-3 px-4">Donor</th>
                  <th className="py-3 px-4">NGO Recipient</th>
                  <th className="py-3 px-4 text-right">Quantity</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Updated</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F0F1EC] text-sm">
                {requests.map((r) => (
                  <tr key={r.id} className="hover:bg-[#FAF9F5]">
                    <td className="py-3 px-4 font-mono text-xs text-[#55665D]">
                      {r.id}
                    </td>
                    <td className="py-3 px-4 font-medium text-[#14221B]">
                      {r.foodName}
                    </td>
                    <td className="py-3 px-4 text-[#44544C]">{r.donorOrg}</td>
                    <td className="py-3 px-4 text-[#44544C]">{r.ngoOrg}</td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums">
                      {r.requestedQuantity} {r.unit}
                    </td>
                    <td className="py-3 px-4">
                      <StatusText status={r.status} />
                    </td>
                    <td className="py-3 px-4 font-mono text-xs text-[#55665D]">
                      {formatDateTime(r.updatedAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
