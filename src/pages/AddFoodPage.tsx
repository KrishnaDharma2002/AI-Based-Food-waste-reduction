import React, { useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { FoodCategory, QuantityUnit } from '../types';

const CATEGORIES: FoodCategory[] = [
  'Rice',
  'Meals',
  'Vegetables',
  'Fruits',
  'Snacks',
  'Others',
];

function getDefaultLocalDateTime(offsetHours = 0): string {
  const d = new Date(Date.now() + offsetHours * 3600 * 1000);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export const AddFoodPage: React.FC = () => {
  const { currentUser, addFoodListing, navigate } = useApp();

  const [form, setForm] = useState({
    foodName: '',
    category: 'Meals' as FoodCategory,
    quantity: '',
    unit: 'kg' as QuantityUnit,
    preparedAt: getDefaultLocalDateTime(0),
    expiresAt: getDefaultLocalDateTime(6),
    pickupLocation: currentUser?.address || '',
    description: '',
  });
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const qty = Number(form.quantity);
    if (!form.foodName.trim()) {
      setError('Please enter a food name.');
      return;
    }
    if (!qty || qty <= 0) {
      setError('Quantity must be a positive number.');
      return;
    }
    if (!form.preparedAt || !form.expiresAt) {
      setError('Please specify both preparation and expiry date/time.');
      return;
    }
    if (new Date(form.expiresAt) <= new Date(form.preparedAt)) {
      setError('Expiry date and time must be after the preparation time.');
      return;
    }
    if (!form.pickupLocation.trim()) {
      setError('Please enter the pickup location.');
      return;
    }
    if (!form.description.trim()) {
      setError('Please provide a brief packaging and freshness description.');
      return;
    }

    addFoodListing({
      foodName: form.foodName,
      category: form.category,
      quantity: qty,
      unit: form.unit,
      preparedAt: form.preparedAt,
      expiresAt: form.expiresAt,
      pickupLocation: form.pickupLocation,
      description: form.description,
    });

    if (currentUser?.role === 'ADMIN') {
      navigate('ngo-dashboard');
    } else {
      navigate('donor-dashboard');
    }
  };

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <button
          type="button"
          onClick={() =>
            navigate(
              currentUser?.role === 'ADMIN'
                ? 'admin-dashboard'
                : 'donor-dashboard'
            )
          }
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#55665D] hover:text-[#155E3D] cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Dashboard</span>
        </button>

        <h2 className="mt-3 font-display text-2xl font-bold text-[#14221B] tracking-tight">
          Add Surplus Food Batch
        </h2>
        <p className="mt-1 text-sm text-[#55665D]">
          Submit hygienic surplus food details so verified NGOs can request
          timely collection.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="bg-white border border-[#E4E6DF] rounded-xl p-6 sm:p-8 space-y-5"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <label
              htmlFor="food-name"
              className="block text-xs font-medium text-[#34443C] mb-1.5"
            >
              Food Name
            </label>
            <input
              id="food-name"
              type="text"
              value={form.foodName}
              onChange={(e) => setForm({ ...form, foodName: e.target.value })}
              placeholder="e.g. Steamed Basmati Rice & Dal Tadka Trays"
              className="w-full px-3.5 py-2.5 bg-white border border-[#D4D8CE] rounded-lg text-sm text-[#14221B] focus:outline-none focus:border-[#155E3D]"
            />
          </div>

          <div>
            <label
              htmlFor="food-category"
              className="block text-xs font-medium text-[#34443C] mb-1.5"
            >
              Food Category
            </label>
            <select
              id="food-category"
              value={form.category}
              onChange={(e) =>
                setForm({ ...form, category: e.target.value as FoodCategory })
              }
              className="w-full px-3.5 py-2.5 bg-white border border-[#D4D8CE] rounded-lg text-sm text-[#14221B] focus:outline-none focus:border-[#155E3D]"
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="food-qty"
                className="block text-xs font-medium text-[#34443C] mb-1.5"
              >
                Quantity
              </label>
              <input
                id="food-qty"
                type="number"
                min="1"
                step="any"
                value={form.quantity}
                onChange={(e) => setForm({ ...form, quantity: e.target.value })}
                placeholder="e.g. 25"
                className="w-full px-3.5 py-2.5 bg-white border border-[#D4D8CE] rounded-lg text-sm font-mono text-[#14221B] focus:outline-none focus:border-[#155E3D]"
              />
            </div>

            <div>
              <label
                htmlFor="food-unit"
                className="block text-xs font-medium text-[#34443C] mb-1.5"
              >
                Unit
              </label>
              <select
                id="food-unit"
                value={form.unit}
                onChange={(e) =>
                  setForm({ ...form, unit: e.target.value as QuantityUnit })
                }
                className="w-full px-3.5 py-2.5 bg-white border border-[#D4D8CE] rounded-lg text-sm text-[#14221B] focus:outline-none focus:border-[#155E3D]"
              >
                <option value="kg">Kilograms (kg)</option>
                <option value="meals">Number of Meals</option>
              </select>
            </div>
          </div>

          <div>
            <label
              htmlFor="food-prepared"
              className="block text-xs font-medium text-[#34443C] mb-1.5"
            >
              Food Preparation Date &amp; Time
            </label>
            <input
              id="food-prepared"
              type="datetime-local"
              value={form.preparedAt}
              onChange={(e) => setForm({ ...form, preparedAt: e.target.value })}
              className="w-full px-3.5 py-2.5 bg-white border border-[#D4D8CE] rounded-lg text-sm font-mono text-[#14221B] focus:outline-none focus:border-[#155E3D]"
            />
          </div>

          <div>
            <label
              htmlFor="food-expiry"
              className="block text-xs font-medium text-[#34443C] mb-1.5"
            >
              Expiry Date &amp; Time
            </label>
            <input
              id="food-expiry"
              type="datetime-local"
              value={form.expiresAt}
              onChange={(e) => setForm({ ...form, expiresAt: e.target.value })}
              className="w-full px-3.5 py-2.5 bg-white border border-[#D4D8CE] rounded-lg text-sm font-mono text-[#14221B] focus:outline-none focus:border-[#155E3D]"
            />
          </div>

          <div className="sm:col-span-2">
            <label
              htmlFor="food-location"
              className="block text-xs font-medium text-[#34443C] mb-1.5"
            >
              Pickup Location
            </label>
            <input
              id="food-location"
              type="text"
              value={form.pickupLocation}
              onChange={(e) =>
                setForm({ ...form, pickupLocation: e.target.value })
              }
              placeholder="e.g. Hostel Block B Canteen — Rear Dispatch Gate"
              className="w-full px-3.5 py-2.5 bg-white border border-[#D4D8CE] rounded-lg text-sm text-[#14221B] focus:outline-none focus:border-[#155E3D]"
            />
          </div>

          <div className="sm:col-span-2">
            <label
              htmlFor="food-desc"
              className="block text-xs font-medium text-[#34443C] mb-1.5"
            >
              Food Description &amp; Storage Notes
            </label>
            <textarea
              id="food-desc"
              rows={3}
              value={form.description}
              onChange={(e) =>
                setForm({ ...form, description: e.target.value })
              }
              placeholder="Mention storage temperature, container type (e.g. stainless steel trays), allergen info..."
              className="w-full px-3.5 py-2.5 bg-white border border-[#D4D8CE] rounded-lg text-sm text-[#14221B] focus:outline-none focus:border-[#155E3D]"
            />
          </div>
        </div>

        {error && (
          <p className="text-xs font-medium text-[#B91C1C] bg-[#FEF2F2] border border-[#FECACA] rounded-lg px-3 py-2">
            {error}
          </p>
        )}

        <div className="flex items-center justify-end gap-3 pt-2 border-t border-[#F0F1EC]">
          <button
            type="button"
            onClick={() =>
              navigate(
                currentUser?.role === 'ADMIN'
                  ? 'admin-dashboard'
                  : 'donor-dashboard'
              )
            }
            className="px-4 py-2.5 text-sm font-medium text-[#55665D] hover:text-[#14221B] cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="px-6 py-2.5 bg-[#155E3D] hover:bg-[#0F492F] text-white text-sm font-semibold rounded-lg transition-colors cursor-pointer"
          >
            Publish Surplus Food
          </button>
        </div>
      </form>
    </div>
  );
};
