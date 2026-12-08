import React, { useMemo, useState } from 'react';
import { Download, Printer } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { StatMetric } from '../components/StatMetric';
import { StatusText } from '../components/StatusText';
import {
  CategoryDistributionChart,
  MonthlyDonationsChart,
} from '../components/Charts';
import { HISTORICAL_MONTHLY_STATS } from '../data/seedData';
import { FoodCategory } from '../types';
import {
  computeListingKg,
  exportDonationsCSV,
  formatDateTime,
  toEquivalentKg,
} from '../utils/formatters';

export const ReportsPage: React.FC = () => {
  const { foodListings, requests } = useApp();
  const [statusFilter, setStatusFilter] = useState<'All' | 'Completed' | 'Approved' | 'Pending'>('All');

  const summary = useMemo(() => {
    const historicalDonated = HISTORICAL_MONTHLY_STATS.reduce(
      (s, m) => s + m.donatedKg,
      0
    );
    const historicalRedistributed = HISTORICAL_MONTHLY_STATS.reduce(
      (s, m) => s + m.redistributedKg,
      0
    );

    const liveDonatedKg = Math.round(
      foodListings.reduce((s, f) => s + computeListingKg(f), 0)
    );
    const liveRedistributedKg = Math.round(
      requests
        .filter((r) => r.status === 'Completed')
        .reduce((s, r) => s + toEquivalentKg(r.requestedQuantity, r.unit), 0)
    );

    const totalDonatedKg = historicalDonated + liveDonatedKg;
    const totalRedistributedKg = historicalRedistributed + liveRedistributedKg;
    const estimatedWasteReducedKg = Math.round(totalRedistributedKg * 1.05);

    const monthlyData = [
      ...HISTORICAL_MONTHLY_STATS,
      {
        month: 'Dec',
        donatedKg: liveDonatedKg,
        redistributedKg: liveRedistributedKg,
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
          .reduce((s, f) => s + computeListingKg(f), 0)
      ),
    }));

    return {
      totalDonatedKg,
      totalRedistributedKg,
      estimatedWasteReducedKg,
      monthlyData,
      categoryData,
    };
  }, [foodListings, requests]);

  const filteredRows = useMemo(() => {
    if (statusFilter === 'All') return requests;
    return requests.filter((r) => r.status === statusFilter);
  }, [requests, statusFilter]);

  const handleDownloadCSV = () => {
    exportDonationsCSV(
      filteredRows.map((r) => ({
        id: r.id,
        foodName: r.foodName,
        category: r.category,
        donorOrg: r.donorOrg,
        ngoOrg: r.ngoOrg,
        quantity: r.requestedQuantity,
        unit: r.unit,
        status: r.status,
        date: formatDateTime(r.updatedAt),
      }))
    );
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-[#14221B] tracking-tight">
            Redistribution Reports &amp; Audit Analytics
          </h2>
          <p className="mt-1 text-sm text-[#55665D]">
            Consolidated metrics across institutional food donations, NGO
            recoveries, and waste reduction.
          </p>
        </div>

        <div className="flex items-center gap-2.5 no-print">
          <button
            type="button"
            onClick={handleDownloadCSV}
            className="inline-flex items-center gap-2 px-4 py-2 bg-white border border-[#D4D8CE] hover:border-[#155E3D] text-[#14221B] text-xs font-semibold rounded-lg transition-colors cursor-pointer"
          >
            <Download className="w-4 h-4 text-[#155E3D]" />
            <span>Download CSV</span>
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 px-4 py-2 bg-[#155E3D] hover:bg-[#0F492F] text-white text-xs font-semibold rounded-lg transition-colors cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            <span>Print Report</span>
          </button>
        </div>
      </div>

      {/* Top Summary Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatMetric
          label="Total Food Donated"
          value={summary.totalDonatedKg.toLocaleString('en-IN')}
          unit="kg eq."
          detail="Cumulative institutional surplus logged"
        />
        <StatMetric
          label="Total Food Redistributed"
          value={summary.totalRedistributedKg.toLocaleString('en-IN')}
          unit="kg eq."
          detail="Delivered to verified NGOs"
        />
        <StatMetric
          label="Estimated Food Waste Reduced"
          value={summary.estimatedWasteReducedKg.toLocaleString('en-IN')}
          unit="kg"
          detail={`~${Math.round(summary.estimatedWasteReducedKg * 2.5).toLocaleString('en-IN')} kg CO₂e avoided`}
        />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-white border border-[#E4E6DF] rounded-xl p-6">
          <h3 className="font-display text-base font-semibold text-[#14221B]">
            Monthly Donation &amp; Redistribution Trend
          </h3>
          <p className="text-xs text-[#55665D] mb-4">
            Monthly surplus captured versus successful NGO handovers
          </p>
          <MonthlyDonationsChart data={summary.monthlyData} />
        </div>

        <div className="lg:col-span-5 bg-white border border-[#E4E6DF] rounded-xl p-6">
          <h3 className="font-display text-base font-semibold text-[#14221B]">
            Food Category Breakdown
          </h3>
          <p className="text-xs text-[#55665D] mb-4">
            Proportional distribution across food categories
          </p>
          <CategoryDistributionChart data={summary.categoryData} />
        </div>
      </div>

      {/* Donation History Table */}
      <div className="bg-white border border-[#E4E6DF] rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-[#E4E6DF] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h3 className="font-display text-base font-semibold text-[#14221B]">
            Donation &amp; Redistribution History ({filteredRows.length})
          </h3>
          <div className="inline-flex items-center gap-1 p-1 bg-[#EDEFE8] rounded-lg self-start no-print">
            {(['All', 'Completed', 'Approved', 'Pending'] as const).map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setStatusFilter(s)}
                className={`px-3 py-1 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                  statusFilter === s
                    ? 'bg-white text-[#155E3D] shadow-sm'
                    : 'text-[#55665D] hover:text-[#14221B]'
                }`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#E4E6DF] bg-[#FAF9F5] text-xs font-semibold text-[#55665D]">
                <th className="py-3 px-4">ID</th>
                <th className="py-3 px-4">Food Item</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4">Donor</th>
                <th className="py-3 px-4">NGO Recipient</th>
                <th className="py-3 px-4 text-right">Quantity</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F0F1EC] text-sm">
              {filteredRows.map((row) => (
                <tr key={row.id} className="hover:bg-[#FAF9F5]">
                  <td className="py-3 px-4 font-mono text-xs text-[#65756C]">
                    {row.id}
                  </td>
                  <td className="py-3 px-4 font-medium text-[#14221B]">
                    {row.foodName}
                  </td>
                  <td className="py-3 px-4 text-[#44544C]">{row.category}</td>
                  <td className="py-3 px-4 text-[#44544C]">{row.donorOrg}</td>
                  <td className="py-3 px-4 text-[#44544C]">{row.ngoOrg}</td>
                  <td className="py-3 px-4 text-right font-mono tabular-nums font-medium">
                    {row.requestedQuantity} {row.unit}
                  </td>
                  <td className="py-3 px-4">
                    <StatusText status={row.status} />
                  </td>
                  <td className="py-3 px-4 font-mono text-xs text-[#55665D]">
                    {formatDateTime(row.updatedAt)}
                  </td>
                </tr>
              ))}
              {filteredRows.length === 0 && (
                <tr>
                  <td
                    colSpan={8}
                    className="py-8 text-center text-sm text-[#65756C]"
                  >
                    No donation records match this filter.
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
