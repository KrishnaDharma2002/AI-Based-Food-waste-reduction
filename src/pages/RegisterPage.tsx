import React, { useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { PublicNavbar } from '../components/PublicNavbar';
import { UserRole } from '../types';

export const RegisterPage: React.FC = () => {
  const { register, navigate } = useApp();

  const [form, setForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    organizationName: '',
    address: '',
    password: '',
    role: 'DONOR' as UserRole,
  });
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (
      !form.fullName.trim() ||
      !form.email.trim() ||
      !form.phone.trim() ||
      !form.organizationName.trim() ||
      !form.address.trim() ||
      !form.password.trim()
    ) {
      setError('Please complete all required registration fields.');
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }

    if (!/^\d{10}$/.test(form.phone.replace(/\D/g, ''))) {
      setError('Please enter a valid 10-digit contact phone number.');
      return;
    }

    if (form.password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }

    const res = register(form);
    if (!res.ok && res.error) {
      setError(res.error);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF9F5] flex flex-col">
      <PublicNavbar />

      <main className="flex-1 flex items-center justify-center px-4 py-10">
        <div className="w-full max-w-2xl bg-white border border-[#E4E6DF] rounded-2xl p-6 sm:p-8">
          <button
            type="button"
            onClick={() => navigate('home')}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#55665D] hover:text-[#155E3D] cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Home</span>
          </button>

          <h1 className="mt-4 font-display text-2xl font-bold text-[#14221B] tracking-tight">
            Register Organization Account
          </h1>
          <p className="mt-1.5 text-sm text-[#55665D]">
            Onboard your college canteen, hotel kitchen, NGO, or admin desk.
          </p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <span className="block text-xs font-medium text-[#34443C] mb-2">
                User Role
              </span>
              <div className="grid grid-cols-3 gap-2 p-1 bg-[#F2F4EE] rounded-lg">
                {(['DONOR', 'NGO', 'ADMIN'] as UserRole[]).map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setForm({ ...form, role: r })}
                    className={`py-2 px-3 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                      form.role === r
                        ? 'bg-white text-[#155E3D] shadow-sm'
                        : 'text-[#55665D] hover:text-[#14221B]'
                    }`}
                  >
                    {r === 'DONOR' ? 'Food Donor' : r === 'NGO' ? 'NGO' : 'Admin'}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="reg-name"
                  className="block text-xs font-medium text-[#34443C] mb-1.5"
                >
                  Full Name
                </label>
                <input
                  id="reg-name"
                  type="text"
                  value={form.fullName}
                  onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                  placeholder="e.g. Priya Deshpande"
                  className="w-full px-3.5 py-2.5 bg-white border border-[#D4D8CE] rounded-lg text-sm text-[#14221B] focus:outline-none focus:border-[#155E3D]"
                />
              </div>

              <div>
                <label
                  htmlFor="reg-phone"
                  className="block text-xs font-medium text-[#34443C] mb-1.5"
                >
                  Phone Number (10 digits)
                </label>
                <input
                  id="reg-phone"
                  type="tel"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  placeholder="9876543210"
                  className="w-full px-3.5 py-2.5 bg-white border border-[#D4D8CE] rounded-lg text-sm text-[#14221B] focus:outline-none focus:border-[#155E3D]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="reg-email"
                  className="block text-xs font-medium text-[#34443C] mb-1.5"
                >
                  Email Address
                </label>
                <input
                  id="reg-email"
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="coordinator@organization.org"
                  className="w-full px-3.5 py-2.5 bg-white border border-[#D4D8CE] rounded-lg text-sm text-[#14221B] focus:outline-none focus:border-[#155E3D]"
                />
              </div>

              <div>
                <label
                  htmlFor="reg-password"
                  className="block text-xs font-medium text-[#34443C] mb-1.5"
                >
                  Password (min. 6 chars)
                </label>
                <input
                  id="reg-password"
                  type="password"
                  value={form.password}
                  onChange={(e) =>
                    setForm({ ...form, password: e.target.value })
                  }
                  placeholder="Create password"
                  className="w-full px-3.5 py-2.5 bg-white border border-[#D4D8CE] rounded-lg text-sm text-[#14221B] focus:outline-none focus:border-[#155E3D]"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="reg-org"
                className="block text-xs font-medium text-[#34443C] mb-1.5"
              >
                Organization Name
              </label>
              <input
                id="reg-org"
                type="text"
                value={form.organizationName}
                onChange={(e) =>
                  setForm({ ...form, organizationName: e.target.value })
                }
                placeholder="e.g. Engineering Hostel Canteen or Hope Care NGO"
                className="w-full px-3.5 py-2.5 bg-white border border-[#D4D8CE] rounded-lg text-sm text-[#14221B] focus:outline-none focus:border-[#155E3D]"
              />
            </div>

            <div>
              <label
                htmlFor="reg-address"
                className="block text-xs font-medium text-[#34443C] mb-1.5"
              >
                Address / Pickup Dispatch Zone
              </label>
              <textarea
                id="reg-address"
                rows={2}
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
                placeholder="Full street address, campus block, or city sector"
                className="w-full px-3.5 py-2.5 bg-white border border-[#D4D8CE] rounded-lg text-sm text-[#14221B] focus:outline-none focus:border-[#155E3D]"
              />
            </div>

            {error && (
              <p className="text-xs font-medium text-[#B91C1C] bg-[#FEF2F2] border border-[#FECACA] rounded-lg px-3 py-2">
                {error}
              </p>
            )}

            <button
              type="submit"
              className="w-full py-2.5 px-4 bg-[#155E3D] hover:bg-[#0F492F] text-white text-sm font-semibold rounded-lg transition-colors cursor-pointer"
            >
              Register &amp; Open Dashboard
            </button>
          </form>

          <p className="mt-5 text-sm text-[#55665D] text-center">
            Already registered?{' '}
            <button
              type="button"
              onClick={() => navigate('login')}
              className="font-semibold text-[#155E3D] hover:underline cursor-pointer"
            >
              Sign in here
            </button>
          </p>
        </div>
      </main>
    </div>
  );
};
