import React, { useMemo, useState } from 'react';
import { Pencil, Trash2, PlusCircle, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { StatMetric } from '../components/StatMetric';
import { StatusText } from '../components/StatusText';
import { FoodCategory, FoodListing, QuantityUnit } from '../types';
import { formatDateTime } from '../utils/formatters';

const CATEGORIES: FoodCategory[] = [
  'Rice',
  'Meals',
  'Vegetables',
  'Fruits',
  'Snacks',
  'Others',
];

export const DonorDashboard: React.FC = () => {
  const {
    currentUser,
    foodListings,
    requests,
    navigate,
    updateFoodListing,
    deleteFoodListing,
    updateRequestStatus,
  } = useApp();

  const [editingFood, setEditingFood] = useState<FoodListing | null>(null);
  const [editForm, setEditForm] = useState({
    foodName: '',
    category: 'Meals' as FoodCategory,
    quantity: '',
    unit: 'kg' as QuantityUnit,
    pickupLocation: '',
    expiresAt: '',
    description: '',
  });
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [tab, setTab] = useState<'listings' | 'requests' | 'history'>('listings');

  // Show donor's own listings (and allow viewing all if admin)
  const myListings = useMemo(() => {
    if (!currentUser) return [];
    if (currentUser.role === 'ADMIN') return foodListings;
    return foodListings.filter((f) => f.donorId === currentUser.id);
  }, [foodListings, currentUser]);

  const myRequests = useMemo(() => {
    if (!currentUser) return [];
    if (currentUser.role === 'ADMIN') return requests;
    return requests.filter((r) => r.donorId === currentUser.id);
  }, [requests, currentUser]);

  const stats = useMemo(() => {
    const uploaded = myListings.length;
    const available = myListings.filter((f) => f.status === 'Available').length;
    const requested = myRequests.filter(
      (r) => r.status === 'Pending' || r.status === 'Approved'
    ).length;
    const completed = myRequests.filter((r) => r.status === 'Completed').length;
    return { uploaded, available, requested, completed };
  }, [myListings, myRequests]);

  const openEditModal = (food: FoodListing) => {
    setEditingFood(food);
    setEditForm({
      foodName: food.foodName,
      category: food.category,
      quantity: String(food.quantity),
      unit: food.unit,
      pickupLocation: food.pickupLocation,
      expiresAt: food.expiresAt,
      description: food.description,
    });
  };

  const handleEditSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingFood) return;
    const qty = Number(editForm.quantity);
    if (!editForm.foodName.trim() || !qty || qty <= 0) return;

    updateFoodListing(editingFood.id, {
      foodName: editForm.foodName,
      category: editForm.category,
      quantity: qty,
      unit: editForm.unit,
      pickupLocation: editForm.pickupLocation,
      expiresAt: editForm.expiresAt,
      description: editForm.description,
    });
    setEditingFood(null);
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-[#14221B] tracking-tight">
            {currentUser?.organizationName}
          </h2>
          <p className="mt-1 text-sm text-[#55665D]">
            Publish surplus kitchen batches, manage pickup details, and respond
            to NGO requests.
          </p>
        </div>

        <button
          type="button"
          onClick={() => navigate('add-food')}
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#155E3D] hover:bg-[#0F492F] text-white text-sm font-semibold rounded-lg transition-colors self-start sm:self-auto cursor-pointer"
        >
          <PlusCircle className="w-4 h-4" />
          <span>Add Surplus Food</span>
        </button>
      </div>

      {/* KPI Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatMetric
          label="Total Food Uploaded"
          value={stats.uploaded}
          detail="Batches logged by kitchen"
        />
        <StatMetric
          label="Available Food"
          value={stats.available}
          detail="Open for NGO request"
        />
        <StatMetric
          label="Active NGO Requests"
          value={stats.requested}
          detail="Pending or approved pickup"
        />
        <StatMetric
          label="Completed Donations"
          value={stats.completed}
          detail="Delivered to beneficiaries"
        />
      </div>

      {/* Section Tabs */}
      <div className="inline-flex items-center gap-1 p-1 bg-[#EDEFE8] rounded-lg">
        {(
          [
            { key: 'listings', label: `Uploaded Food (${myListings.length})` },
            {
              key: 'requests',
              label: `NGO Requests (${myRequests.filter((r) => r.status !== 'Completed').length})`,
            },
            { key: 'history', label: 'Donation History' },
          ] as const
        ).map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => setTab(t.key)}
            className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
              tab === t.key
                ? 'bg-white text-[#155E3D] shadow-sm'
                : 'text-[#55665D] hover:text-[#14221B]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Uploaded Food Table */}
      {tab === 'listings' && (
        <div className="bg-white border border-[#E4E6DF] rounded-xl overflow-hidden">
          {myListings.length === 0 ? (
            <div className="p-10 text-center space-y-3">
              <p className="text-sm font-medium text-[#14221B]">
                No surplus food batches uploaded yet.
              </p>
              <p className="text-xs text-[#55665D]">
                Log your first batch of leftover meals, rice, or produce to
                notify nearby NGOs.
              </p>
              <button
                type="button"
                onClick={() => navigate('add-food')}
                className="px-4 py-2 bg-[#155E3D] text-white text-xs font-semibold rounded-lg cursor-pointer"
              >
                Log First Surplus Batch
              </button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#E4E6DF] bg-[#FAF9F5] text-xs font-semibold text-[#55665D]">
                    <th className="py-3 px-4">Food Item</th>
                    <th className="py-3 px-4">Category</th>
                    <th className="py-3 px-4 text-right">Quantity</th>
                    <th className="py-3 px-4">Pickup Location</th>
                    <th className="py-3 px-4">Expiry</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F0F1EC] text-sm">
                  {myListings.map((item) => (
                    <tr key={item.id} className="hover:bg-[#FAF9F5]">
                      <td className="py-3.5 px-4">
                        <p className="font-semibold text-[#14221B]">
                          {item.foodName}
                        </p>
                        <p className="text-xs text-[#65756C] line-clamp-1 max-w-xs">
                          {item.description}
                        </p>
                      </td>
                      <td className="py-3.5 px-4 text-[#44544C]">
                        {item.category}
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono tabular-nums font-medium">
                        {item.quantity} {item.unit}
                      </td>
                      <td className="py-3.5 px-4 text-xs text-[#44544C] max-w-[200px] truncate">
                        {item.pickupLocation}
                      </td>
                      <td className="py-3.5 px-4 font-mono text-xs text-[#55665D]">
                        {formatDateTime(item.expiresAt)}
                      </td>
                      <td className="py-3.5 px-4">
                        <StatusText status={item.status} />
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        {confirmDeleteId === item.id ? (
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => {
                                deleteFoodListing(item.id);
                                setConfirmDeleteId(null);
                              }}
                              className="px-2.5 py-1 bg-[#B91C1C] text-white text-xs font-medium rounded-md cursor-pointer"
                            >
                              Confirm
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              className="px-2 py-1 text-xs text-[#55665D] hover:text-[#14221B] cursor-pointer"
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => openEditModal(item)}
                              className="p-1.5 text-[#44544C] hover:text-[#155E3D] rounded-md cursor-pointer"
                              aria-label={`Edit ${item.foodName}`}
                              title="Edit details"
                            >
                              <Pencil className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(item.id)}
                              className="p-1.5 text-[#44544C] hover:text-[#B91C1C] rounded-md cursor-pointer"
                              aria-label={`Delete ${item.foodName}`}
                              title="Delete listing"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* NGO Requests View */}
      {tab === 'requests' && (
        <div className="bg-white border border-[#E4E6DF] rounded-xl divide-y divide-[#F0F1EC]">
          {myRequests.filter((r) => r.status !== 'Completed').length === 0 ? (
            <div className="p-10 text-center text-sm text-[#65756C]">
              No active NGO requests at the moment.
            </div>
          ) : (
            myRequests
              .filter((r) => r.status !== 'Completed')
              .map((req) => (
                <div
                  key={req.id}
                  className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <h4 className="font-display font-semibold text-[#14221B]">
                        {req.foodName}
                      </h4>
                      <span className="text-xs text-[#65756C]">·</span>
                      <StatusText status={req.status} />
                    </div>
                    <p className="text-sm text-[#44544C]">
                      Requested by{' '}
                      <span className="font-semibold text-[#14221B]">
                        {req.ngoOrg}
                      </span>{' '}
                      ({req.ngoName},{' '}
                      <span className="font-mono text-xs">{req.ngoPhone}</span>)
                    </p>
                    <p className="text-xs text-[#55665D]">
                      Quantity:{' '}
                      <span className="font-mono font-semibold text-[#14221B]">
                        {req.requestedQuantity} {req.unit}
                      </span>{' '}
                      · Note: {req.pickupNote}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {req.status === 'Pending' && (
                      <>
                        <button
                          type="button"
                          onClick={() => updateRequestStatus(req.id, 'Approved')}
                          className="px-3.5 py-2 bg-[#155E3D] hover:bg-[#0F492F] text-white text-xs font-semibold rounded-lg cursor-pointer"
                        >
                          Accept Request
                        </button>
                        <button
                          type="button"
                          onClick={() => updateRequestStatus(req.id, 'Rejected')}
                          className="px-3.5 py-2 bg-white border border-[#D4D8CE] hover:border-[#B91C1C] text-[#B91C1C] text-xs font-semibold rounded-lg cursor-pointer"
                        >
                          Reject
                        </button>
                      </>
                    )}
                    {req.status === 'Approved' && (
                      <button
                        type="button"
                        onClick={() => updateRequestStatus(req.id, 'Completed')}
                        className="px-3.5 py-2 bg-[#0F3D28] hover:bg-[#155E3D] text-white text-xs font-semibold rounded-lg cursor-pointer"
                      >
                        Mark Handover Completed
                      </button>
                    )}
                  </div>
                </div>
              ))
          )}
        </div>
      )}

      {/* Donation History View */}
      {tab === 'history' && (
        <div className="bg-white border border-[#E4E6DF] rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#E4E6DF] bg-[#FAF9F5] text-xs font-semibold text-[#55665D]">
                  <th className="py-3 px-4">Food Item</th>
                  <th className="py-3 px-4">NGO Recipient</th>
                  <th className="py-3 px-4 text-right">Quantity</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Updated</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F0F1EC] text-sm">
                {myRequests.map((r) => (
                  <tr key={r.id} className="hover:bg-[#FAF9F5]">
                    <td className="py-3 px-4 font-medium text-[#14221B]">
                      {r.foodName}
                    </td>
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
                {myRequests.length === 0 && (
                  <tr>
                    <td
                      colSpan={5}
                      className="py-8 text-center text-sm text-[#65756C]"
                    >
                      No completed or historical donations recorded yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Edit Food Modal */}
      {editingFood && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4">
          <div className="bg-white border border-[#E4E6DF] rounded-2xl max-w-lg w-full p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-display text-lg font-bold text-[#14221B]">
                Edit Surplus Food Details
              </h3>
              <button
                type="button"
                onClick={() => setEditingFood(null)}
                className="p-1 text-[#55665D] hover:text-[#14221B]"
                aria-label="Close modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleEditSave} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-[#34443C] mb-1">
                  Food Name
                </label>
                <input
                  type="text"
                  required
                  value={editForm.foodName}
                  onChange={(e) =>
                    setEditForm({ ...editForm, foodName: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-[#D4D8CE] rounded-lg text-sm"
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-medium text-[#34443C] mb-1">
                    Category
                  </label>
                  <select
                    value={editForm.category}
                    onChange={(e) =>
                      setEditForm({
                        ...editForm,
                        category: e.target.value as FoodCategory,
                      })
                    }
                    className="w-full px-3 py-2 border border-[#D4D8CE] rounded-lg text-sm bg-white"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#34443C] mb-1">
                    Quantity
                  </label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={editForm.quantity}
                    onChange={(e) =>
                      setEditForm({ ...editForm, quantity: e.target.value })
                    }
                    className="w-full px-3 py-2 border border-[#D4D8CE] rounded-lg text-sm font-mono"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#34443C] mb-1">
                    Unit
                  </label>
                  <select
                    value={editForm.unit}
                    onChange={(e) =>
                      setEditForm({
                        ...editForm,
                        unit: e.target.value as QuantityUnit,
                      })
                    }
                    className="w-full px-3 py-2 border border-[#D4D8CE] rounded-lg text-sm bg-white"
                  >
                    <option value="kg">kg</option>
                    <option value="meals">meals</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#34443C] mb-1">
                  Expiry Date &amp; Time
                </label>
                <input
                  type="datetime-local"
                  required
                  value={editForm.expiresAt}
                  onChange={(e) =>
                    setEditForm({ ...editForm, expiresAt: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-[#D4D8CE] rounded-lg text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#34443C] mb-1">
                  Pickup Location
                </label>
                <input
                  type="text"
                  required
                  value={editForm.pickupLocation}
                  onChange={(e) =>
                    setEditForm({ ...editForm, pickupLocation: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-[#D4D8CE] rounded-lg text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#34443C] mb-1">
                  Description
                </label>
                <textarea
                  rows={2}
                  value={editForm.description}
                  onChange={(e) =>
                    setEditForm({ ...editForm, description: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-[#D4D8CE] rounded-lg text-sm"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingFood(null)}
                  className="px-4 py-2 text-sm font-medium text-[#55665D] hover:text-[#14221B] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#155E3D] hover:bg-[#0F492F] text-white text-sm font-semibold rounded-lg cursor-pointer"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
