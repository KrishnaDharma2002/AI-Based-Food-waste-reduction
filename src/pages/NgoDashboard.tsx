import React, { useMemo, useState } from 'react';
import { Search, MapPin, Clock, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { StatMetric } from '../components/StatMetric';
import { StatusText } from '../components/StatusText';
import { FoodCategory, FoodListing } from '../types';
import { formatDateTime, getTimeRemaining } from '../utils/formatters';

const CATEGORIES: Array<'All' | FoodCategory> = [
  'All',
  'Rice',
  'Meals',
  'Vegetables',
  'Fruits',
  'Snacks',
  'Others',
];

export const NgoDashboard: React.FC = () => {
  const { currentUser, foodListings, requests, createFoodRequest } = useApp();

  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<'All' | FoodCategory>('All');
  const [viewTab, setViewTab] = useState<'browse' | 'requests' | 'history'>(
    'browse'
  );
  const [selectedFood, setSelectedFood] = useState<FoodListing | null>(null);
  const [requestQty, setRequestQty] = useState('');
  const [pickupNote, setPickupNote] = useState('');
  const [requestError, setRequestError] = useState('');

  const myRequests = useMemo(() => {
    if (!currentUser) return [];
    if (currentUser.role === 'ADMIN') return requests;
    return requests.filter((r) => r.ngoId === currentUser.id);
  }, [requests, currentUser]);

  const availablePool = useMemo(() => {
    return foodListings.filter((f) => {
      const isOpen = f.status === 'Available' || f.status === 'Requested';
      const matchesCat = category === 'All' || f.category === category;
      const q = search.trim().toLowerCase();
      const matchesSearch =
        !q ||
        f.foodName.toLowerCase().includes(q) ||
        f.organizationName.toLowerCase().includes(q) ||
        f.pickupLocation.toLowerCase().includes(q);
      return isOpen && matchesCat && matchesSearch;
    });
  }, [foodListings, category, search]);

  const stats = useMemo(() => {
    const openDonations = foodListings.filter(
      (f) => f.status === 'Available'
    ).length;
    const totalRequested = myRequests.length;
    const approved = myRequests.filter((r) => r.status === 'Approved').length;
    const completed = myRequests.filter((r) => r.status === 'Completed').length;
    return { openDonations, totalRequested, approved, completed };
  }, [foodListings, myRequests]);

  const openRequestModal = (food: FoodListing) => {
    setSelectedFood(food);
    setRequestQty(String(food.quantity));
    setPickupNote('');
    setRequestError('');
  };

  const handleRequestSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFood) return;
    setRequestError('');
    const qty = Number(requestQty);
    const res = createFoodRequest(selectedFood.id, qty, pickupNote);
    if (!res.ok && res.error) {
      setRequestError(res.error);
      return;
    }
    setSelectedFood(null);
  };

  return (
    <div className="space-y-8">
      <div>
        <h2 className="font-display text-2xl font-bold text-[#14221B] tracking-tight">
          {currentUser?.organizationName} — Surplus Redistribution Portal
        </h2>
        <p className="mt-1 text-sm text-[#55665D]">
          Browse verified surplus food from kitchens, inspect expiry windows,
          and submit pickup requests.
        </p>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatMetric
          label="Available Food Donations"
          value={stats.openDonations}
          detail="Ready for immediate claim"
        />
        <StatMetric
          label="Total Requested Food"
          value={stats.totalRequested}
          detail="Submitted by your NGO"
        />
        <StatMetric
          label="Approved Requests"
          value={stats.approved}
          detail="Confirmed for pickup"
        />
        <StatMetric
          label="Completed Donations"
          value={stats.completed}
          detail="Successfully distributed"
        />
      </div>

      {/* View Switcher */}
      <div className="inline-flex items-center gap-1 p-1 bg-[#EDEFE8] rounded-lg">
        {(
          [
            { key: 'browse', label: 'Browse Available Food' },
            { key: 'requests', label: `Track Requests (${myRequests.length})` },
            { key: 'history', label: 'Donation History' },
          ] as const
        ).map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => setViewTab(t.key)}
            className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
              viewTab === t.key
                ? 'bg-white text-[#155E3D] shadow-sm'
                : 'text-[#55665D] hover:text-[#14221B]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {viewTab === 'browse' && (
        <div className="space-y-5">
          {/* Search & Category Filter */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="relative w-full md:w-80">
              <Search className="w-4 h-4 text-[#65756C] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search food name or donor kitchen..."
                className="w-full pl-10 pr-4 py-2.5 bg-white border border-[#D4D8CE] rounded-lg text-sm text-[#14221B] focus:outline-none focus:border-[#155E3D]"
              />
            </div>

            <div className="flex flex-wrap items-center gap-1 p-1 bg-[#EDEFE8] rounded-lg">
              {CATEGORIES.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setCategory(c)}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                    category === c
                      ? 'bg-white text-[#155E3D] shadow-sm'
                      : 'text-[#55665D] hover:text-[#14221B]'
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>

          {/* Food Grid */}
          {availablePool.length === 0 ? (
            <div className="bg-white border border-[#E4E6DF] rounded-xl p-10 text-center">
              <p className="text-sm font-medium text-[#14221B]">
                No surplus food items match your current filter.
              </p>
              <p className="mt-1 text-xs text-[#55665D]">
                Try switching back to &ldquo;All&rdquo; categories or clearing
                your search term.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {availablePool.map((food) => {
                const expiry = getTimeRemaining(food.expiresAt);
                return (
                  <div
                    key={food.id}
                    className="bg-white border border-[#E4E6DF] rounded-xl p-5 flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 text-xs text-[#55665D]">
                        <span>{food.category}</span>
                        <StatusText status={food.status} />
                      </div>

                      <h3 className="mt-2 font-display text-base font-bold text-[#14221B]">
                        {food.foodName}
                      </h3>

                      <p className="mt-1.5 text-xs text-[#55665D] leading-relaxed">
                        {food.description}
                      </p>

                      <div className="mt-4 pt-3 border-t border-[#F0F1EC] space-y-2 text-xs text-[#44544C]">
                        <div className="flex items-center justify-between">
                          <span className="text-[#65756C]">Available Qty</span>
                          <span className="font-mono font-bold text-sm text-[#14221B]">
                            {food.quantity} {food.unit}
                          </span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-[#65756C]">Donor Kitchen</span>
                          <span className="font-medium text-[#14221B] truncate max-w-[180px]">
                            {food.organizationName}
                          </span>
                        </div>
                        <div className="flex items-start gap-1.5 text-[#55665D]">
                          <MapPin className="w-3.5 h-3.5 shrink-0 mt-0.5 text-[#155E3D]" />
                          <span>{food.pickupLocation}</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <Clock
                            className={`w-3.5 h-3.5 shrink-0 ${
                              expiry.isUrgent
                                ? 'text-[#B45309]'
                                : 'text-[#155E3D]'
                            }`}
                          />
                          <span
                            className={`font-mono ${
                              expiry.isUrgent
                                ? 'text-[#B45309] font-semibold'
                                : 'text-[#55665D]'
                            }`}
                          >
                            {expiry.label} · {formatDateTime(food.expiresAt)}
                          </span>
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => openRequestModal(food)}
                      className="mt-5 w-full py-2.5 px-4 bg-[#155E3D] hover:bg-[#0F492F] text-white text-xs font-semibold rounded-lg transition-colors cursor-pointer"
                    >
                      Request Food Pickup
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {viewTab === 'requests' && (
        <div className="bg-white border border-[#E4E6DF] rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#E4E6DF] bg-[#FAF9F5] text-xs font-semibold text-[#55665D]">
                  <th className="py-3 px-4">Food Item</th>
                  <th className="py-3 px-4">Donor &amp; Pickup</th>
                  <th className="py-3 px-4 text-right">Requested Qty</th>
                  <th className="py-3 px-4">Pickup Note</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Updated</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F0F1EC] text-sm">
                {myRequests.map((req) => (
                  <tr key={req.id} className="hover:bg-[#FAF9F5]">
                    <td className="py-3.5 px-4 font-semibold text-[#14221B]">
                      {req.foodName}
                    </td>
                    <td className="py-3.5 px-4">
                      <p className="text-xs font-medium text-[#14221B]">
                        {req.donorOrg}
                      </p>
                      <p className="text-xs text-[#65756C]">
                        {req.pickupLocation}
                      </p>
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono tabular-nums font-medium">
                      {req.requestedQuantity} {req.unit}
                    </td>
                    <td className="py-3.5 px-4 text-xs text-[#55665D] max-w-xs">
                      {req.pickupNote}
                    </td>
                    <td className="py-3.5 px-4">
                      <StatusText status={req.status} />
                    </td>
                    <td className="py-3.5 px-4 font-mono text-xs text-[#55665D]">
                      {formatDateTime(req.updatedAt)}
                    </td>
                  </tr>
                ))}
                {myRequests.length === 0 && (
                  <tr>
                    <td
                      colSpan={6}
                      className="py-10 text-center text-sm text-[#65756C]"
                    >
                      You have not submitted any food requests yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {viewTab === 'history' && (
        <div className="bg-white border border-[#E4E6DF] rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#E4E6DF] bg-[#FAF9F5] text-xs font-semibold text-[#55665D]">
                  <th className="py-3 px-4">Food Batch</th>
                  <th className="py-3 px-4">Category</th>
                  <th className="py-3 px-4">Donor Organization</th>
                  <th className="py-3 px-4 text-right">Delivered Qty</th>
                  <th className="py-3 px-4">Completed At</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F0F1EC] text-sm">
                {myRequests
                  .filter((r) => r.status === 'Completed')
                  .map((r) => (
                    <tr key={r.id} className="hover:bg-[#FAF9F5]">
                      <td className="py-3.5 px-4 font-medium text-[#14221B]">
                        {r.foodName}
                      </td>
                      <td className="py-3.5 px-4 text-[#44544C]">
                        {r.category}
                      </td>
                      <td className="py-3.5 px-4 text-[#44544C]">
                        {r.donorOrg}
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono tabular-nums">
                        {r.requestedQuantity} {r.unit}
                      </td>
                      <td className="py-3.5 px-4 font-mono text-xs text-[#55665D]">
                        {formatDateTime(r.updatedAt)}
                      </td>
                    </tr>
                  ))}
                {myRequests.filter((r) => r.status === 'Completed').length ===
                  0 && (
                  <tr>
                    <td
                      colSpan={5}
                      className="py-10 text-center text-sm text-[#65756C]"
                    >
                      No completed deliveries logged yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Request Food Modal */}
      {selectedFood && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4">
          <div className="bg-white border border-[#E4E6DF] rounded-2xl max-w-md w-full p-6">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-display text-lg font-bold text-[#14221B]">
                Request Surplus Food
              </h3>
              <button
                type="button"
                onClick={() => setSelectedFood(null)}
                className="p-1 text-[#55665D] hover:text-[#14221B]"
                aria-label="Close modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-sm font-semibold text-[#155E3D]">
              {selectedFood.foodName}
            </p>
            <p className="text-xs text-[#55665D] mt-0.5">
              Donor: {selectedFood.organizationName} · Available:{' '}
              <span className="font-mono font-semibold">
                {selectedFood.quantity} {selectedFood.unit}
              </span>
            </p>

            <form onSubmit={handleRequestSubmit} className="mt-5 space-y-4">
              <div>
                <label className="block text-xs font-medium text-[#34443C] mb-1.5">
                  Requested Quantity ({selectedFood.unit})
                </label>
                <input
                  type="number"
                  min="1"
                  max={selectedFood.quantity}
                  required
                  value={requestQty}
                  onChange={(e) => setRequestQty(e.target.value)}
                  className="w-full px-3.5 py-2.5 border border-[#D4D8CE] rounded-lg text-sm font-mono focus:outline-none focus:border-[#155E3D]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#34443C] mb-1.5">
                  Pickup &amp; Transport Note
                </label>
                <textarea
                  rows={3}
                  value={pickupNote}
                  onChange={(e) => setPickupNote(e.target.value)}
                  placeholder="e.g. Volunteer van arriving at 18:00 with insulated crates."
                  className="w-full px-3.5 py-2.5 border border-[#D4D8CE] rounded-lg text-sm focus:outline-none focus:border-[#155E3D]"
                />
              </div>

              {requestError && (
                <p className="text-xs font-medium text-[#B91C1C]">
                  {requestError}
                </p>
              )}

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setSelectedFood(null)}
                  className="px-4 py-2 text-sm font-medium text-[#55665D] hover:text-[#14221B] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#155E3D] hover:bg-[#0F492F] text-white text-sm font-semibold rounded-lg cursor-pointer"
                >
                  Submit Request
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
