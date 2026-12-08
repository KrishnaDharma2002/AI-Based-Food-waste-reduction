import React, { useState } from 'react';
import { ArrowLeft, ShieldCheck, Store, HeartHandshake } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { PublicNavbar } from '../components/PublicNavbar';
import { UserRole } from '../types';

export const LoginPage: React.FC = () => {
  const { login, demoLogin, navigate } = useApp();

  const [role, setRole] = useState<UserRole>('DONOR');
  const [email, setEmail] = useState('donor@vitcanteen.edu.in');
  const [password, setPassword] = useState('password123');
  const [error, setError] = useState('');

  const handleRoleChange = (selectedRole: UserRole) => {
    setRole(selectedRole);
    setError('');
    if (selectedRole === 'ADMIN') {
      setEmail('admin@sihfoodgrid.edu.in');
      setPassword('password123');
    } else if (selectedRole === 'DONOR') {
      setEmail('donor@vitcanteen.edu.in');
      setPassword('password123');
    } else {
      setEmail('ngo@sevaahar.org');
      setPassword('password123');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!email.trim() || !password.trim()) {
      setError('Please enter both email address and password.');
      return;
    }
    const res = login(email, password, role);
    if (!res.ok && res.error) {
      setError(res.error);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF9F5] flex flex-col">
      <PublicNavbar />

      <main className="flex-1 flex items-center justify-center px-4 py-10 sm:py-14">
        <div className="w-full max-w-4xl grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Left: Login Form */}
          <div className="lg:col-span-7 bg-white border border-[#E4E6DF] rounded-2xl p-6 sm:p-8">
            <button
              type="button"
              onClick={() => navigate('home')}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#55665D] hover:text-[#155E3D] cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Home</span>
            </button>

            <h1 className="mt-4 font-display text-2xl font-bold text-[#14221B] tracking-tight">
              Sign In to Workspace
            </h1>
            <p className="mt-1.5 text-sm text-[#55665D]">
              Select your role and enter credentials to open your dashboard.
            </p>

            {/* Role Selection */}
            <div className="mt-6">
              <span className="block text-xs font-medium text-[#34443C] mb-2">
                Select User Role
              </span>
              <div className="grid grid-cols-3 gap-2 p-1 bg-[#F2F4EE] rounded-lg">
                {(['ADMIN', 'DONOR', 'NGO'] as UserRole[]).map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => handleRoleChange(r)}
                    className={`py-2 px-3 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                      role === r
                        ? 'bg-white text-[#155E3D] shadow-sm'
                        : 'text-[#55665D] hover:text-[#14221B]'
                    }`}
                  >
                    {r === 'DONOR' ? 'Food Donor' : r === 'ADMIN' ? 'Admin' : 'NGO'}
                  </button>
                ))}
              </div>
            </div>

            <form onSubmit={handleSubmit} className="mt-5 space-y-4">
              <div>
                <label
                  htmlFor="login-email"
                  className="block text-xs font-medium text-[#34443C] mb-1.5"
                >
                  Email Address
                </label>
                <input
                  id="login-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@organization.org"
                  className="w-full px-3.5 py-2.5 bg-white border border-[#D4D8CE] rounded-lg text-sm text-[#14221B] focus:outline-none focus:border-[#155E3D]"
                />
              </div>

              <div>
                <label
                  htmlFor="login-password"
                  className="block text-xs font-medium text-[#34443C] mb-1.5"
                >
                  Password
                </label>
                <input
                  id="login-password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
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
                Login as {role === 'DONOR' ? 'Food Donor' : role}
              </button>
            </form>

            <p className="mt-6 text-sm text-[#55665D] text-center">
              New organization or canteen?{' '}
              <button
                type="button"
                onClick={() => navigate('register')}
                className="font-semibold text-[#155E3D] hover:underline cursor-pointer"
              >
                Register here
              </button>
            </p>
          </div>

          {/* Right: One-Click Faculty Demo Access */}
          <div className="lg:col-span-5 bg-white border border-[#E4E6DF] rounded-2xl p-6 sm:p-8 flex flex-col justify-between">
            <div>
              <p className="text-xs font-medium text-[#155E3D]">
                Instant Faculty Evaluation Access
              </p>
              <h2 className="mt-1.5 font-display text-lg font-bold text-[#14221B]">
                One-Click Demo Login
              </h2>
              <p className="mt-2 text-xs text-[#55665D] leading-relaxed">
                Launch any pre-seeded stakeholder dashboard immediately with
                realistic canteen, hotel, and NGO redistribution data.
              </p>

              <div className="mt-5 space-y-3">
                <button
                  type="button"
                  onClick={() => demoLogin('ADMIN')}
                  className="w-full text-left p-3.5 border border-[#E4E6DF] hover:border-[#155E3D] hover:bg-[#F5FAF7] rounded-xl transition-colors flex items-start gap-3 cursor-pointer"
                >
                  <ShieldCheck className="w-5 h-5 text-[#155E3D] shrink-0 mt-0.5" />
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#14221B]">
                      Demo Admin Dashboard
                    </p>
                    <p className="text-xs text-[#55665D] truncate font-mono">
                      admin@sihfoodgrid.edu.in
                    </p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => demoLogin('DONOR')}
                  className="w-full text-left p-3.5 border border-[#E4E6DF] hover:border-[#155E3D] hover:bg-[#F5FAF7] rounded-xl transition-colors flex items-start gap-3 cursor-pointer"
                >
                  <Store className="w-5 h-5 text-[#155E3D] shrink-0 mt-0.5" />
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#14221B]">
                      Demo Food Donor Dashboard
                    </p>
                    <p className="text-xs text-[#55665D] truncate font-mono">
                      donor@vitcanteen.edu.in
                    </p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => demoLogin('NGO')}
                  className="w-full text-left p-3.5 border border-[#E4E6DF] hover:border-[#155E3D] hover:bg-[#F5FAF7] rounded-xl transition-colors flex items-start gap-3 cursor-pointer"
                >
                  <HeartHandshake className="w-5 h-5 text-[#155E3D] shrink-0 mt-0.5" />
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#14221B]">
                      Demo NGO Dashboard
                    </p>
                    <p className="text-xs text-[#55665D] truncate font-mono">
                      ngo@sevaahar.org
                    </p>
                  </div>
                </button>
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-[#F0F1EC] text-xs text-[#65756C]">
              Default demo password for all seeded accounts:{' '}
              <span className="font-mono font-medium text-[#14221B]">
                password123
              </span>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};
