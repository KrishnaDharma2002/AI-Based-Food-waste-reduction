import React, { useState } from 'react';
import {
  LayoutDashboard,
  PlusCircle,
  ClipboardList,
  TrendingUp,
  BarChart3,
  Users,
  UtensilsCrossed,
  LogOut,
  Home,
  Menu,
  X,
  RotateCcw,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { AppPage } from '../types';
import { BrandMark } from './BrandMark';

interface NavItem {
  page: AppPage;
  label: string;
  icon: React.ReactNode;
}

const PAGE_TITLES: Record<AppPage, string> = {
  home: 'Home',
  login: 'Sign In',
  register: 'Register',
  'admin-dashboard': 'Admin Overview',
  'admin-users': 'Users & Organizations',
  'donor-dashboard': 'Donor Dashboard',
  'add-food': 'Add Surplus Food',
  'ngo-dashboard': 'Available Surplus Food',
  requests: 'Donation Requests',
  prediction: 'Demand Prediction',
  reports: 'Analytics & Reports',
};

export const WorkspaceLayout: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const { currentUser, currentPage, navigate, logout, resetDemoData } =
    useApp();
  const [mobileOpen, setMobileOpen] = useState(false);

  if (!currentUser) return <>{children}</>;

  const navItems: NavItem[] = (() => {
    if (currentUser.role === 'ADMIN') {
      return [
        {
          page: 'admin-dashboard',
          label: 'Admin Dashboard',
          icon: <LayoutDashboard className="w-4 h-4 shrink-0" />,
        },
        {
          page: 'admin-users',
          label: 'Manage Users',
          icon: <Users className="w-4 h-4 shrink-0" />,
        },
        {
          page: 'ngo-dashboard',
          label: 'Surplus Food Pool',
          icon: <UtensilsCrossed className="w-4 h-4 shrink-0" />,
        },
        {
          page: 'add-food',
          label: 'Add Surplus Food',
          icon: <PlusCircle className="w-4 h-4 shrink-0" />,
        },
        {
          page: 'requests',
          label: 'Donation Requests',
          icon: <ClipboardList className="w-4 h-4 shrink-0" />,
        },
        {
          page: 'prediction',
          label: 'Demand Prediction',
          icon: <TrendingUp className="w-4 h-4 shrink-0" />,
        },
        {
          page: 'reports',
          label: 'Reports & Export',
          icon: <BarChart3 className="w-4 h-4 shrink-0" />,
        },
      ];
    }

    if (currentUser.role === 'DONOR') {
      return [
        {
          page: 'donor-dashboard',
          label: 'Donor Dashboard',
          icon: <LayoutDashboard className="w-4 h-4 shrink-0" />,
        },
        {
          page: 'add-food',
          label: 'Add Surplus Food',
          icon: <PlusCircle className="w-4 h-4 shrink-0" />,
        },
        {
          page: 'requests',
          label: 'NGO Requests',
          icon: <ClipboardList className="w-4 h-4 shrink-0" />,
        },
        {
          page: 'prediction',
          label: 'Demand Prediction',
          icon: <TrendingUp className="w-4 h-4 shrink-0" />,
        },
        {
          page: 'reports',
          label: 'Reports & History',
          icon: <BarChart3 className="w-4 h-4 shrink-0" />,
        },
      ];
    }

    return [
      {
        page: 'ngo-dashboard',
        label: 'NGO Dashboard',
        icon: <LayoutDashboard className="w-4 h-4 shrink-0" />,
      },
      {
        page: 'requests',
        label: 'My Food Requests',
        icon: <ClipboardList className="w-4 h-4 shrink-0" />,
      },
      {
        page: 'prediction',
        label: 'Demand Prediction',
        icon: <TrendingUp className="w-4 h-4 shrink-0" />,
      },
      {
        page: 'reports',
        label: 'Redistribution Reports',
        icon: <BarChart3 className="w-4 h-4 shrink-0" />,
      },
    ];
  })();

  const primaryAction = (() => {
    if (currentUser.role === 'NGO') {
      return {
        label: 'Track Requests',
        onClick: () => navigate('requests'),
      };
    }
    return {
      label: 'Add Surplus Food',
      onClick: () => navigate('add-food'),
    };
  })();

  const handleNav = (page: AppPage) => {
    navigate(page);
    setMobileOpen(false);
  };

  const sidebarContent = (
    <div className="flex flex-col h-full bg-white border-r border-[#E4E6DF]">
      <div className="h-16 px-5 flex items-center justify-between border-b border-[#E4E6DF]">
        <button
          type="button"
          onClick={() => handleNav('home')}
          className="flex items-center gap-2.5 text-left focus-visible:outline-2 focus-visible:outline-[#155E3D] rounded-md"
        >
          <BrandMark className="w-7 h-7 shrink-0" />
          <span className="font-display font-bold text-base tracking-tight text-[#14221B] whitespace-nowrap">
            AnnapurnaGrid
          </span>
        </button>
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          className="lg:hidden p-2 text-[#55665D] hover:text-[#14221B] rounded-lg"
          aria-label="Close navigation menu"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="px-4 py-4 border-b border-[#F0F1EC]">
        <p className="text-xs font-medium text-[#55665D]">Signed in as</p>
        <p className="mt-0.5 text-sm font-semibold text-[#14221B] truncate">
          {currentUser.fullName}
        </p>
        <p className="text-xs text-[#55665D] truncate">
          {currentUser.role} · {currentUser.organizationName}
        </p>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto" aria-label="Workspace navigation">
        {navItems.map((item) => {
          const active = currentPage === item.page;
          return (
            <button
              key={item.page}
              type="button"
              onClick={() => handleNav(item.page)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
                active
                  ? 'bg-[#ECF5EF] text-[#155E3D]'
                  : 'text-[#44544C] hover:bg-[#F5F7F3] hover:text-[#14221B]'
              }`}
            >
              {item.icon}
              <span className="truncate">{item.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="p-3 border-t border-[#E4E6DF] space-y-1">
        <button
          type="button"
          onClick={() => handleNav('home')}
          className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium text-[#44544C] hover:bg-[#F5F7F3] hover:text-[#14221B] transition-colors whitespace-nowrap"
        >
          <Home className="w-4 h-4 shrink-0" />
          <span>Public Home</span>
        </button>
        <button
          type="button"
          onClick={resetDemoData}
          className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium text-[#44544C] hover:bg-[#F5F7F3] hover:text-[#14221B] transition-colors whitespace-nowrap"
        >
          <RotateCcw className="w-4 h-4 shrink-0" />
          <span>Reset Demo Data</span>
        </button>
        <button
          type="button"
          onClick={logout}
          className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium text-[#B91C1C] hover:bg-[#FEF2F2] transition-colors whitespace-nowrap"
        >
          <LogOut className="w-4 h-4 shrink-0" />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#FAF9F5] flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen">
        {sidebarContent}
      </aside>

      {/* Mobile Slide-Over Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/40"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative w-72 max-w-[82vw] h-full z-10">
            {sidebarContent}
          </div>
        </div>
      )}

      {/* Main Content Shell */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="h-16 bg-white border-b border-[#E4E6DF] px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4 sticky top-0 z-30">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 -ml-2 text-[#44544C] hover:text-[#14221B] rounded-lg"
              aria-label="Open navigation menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 text-sm min-w-0">
              <span className="text-[#65756C] hidden sm:inline whitespace-nowrap">
                {currentUser.role} Workspace
              </span>
              <span className="text-[#C3C9C1] hidden sm:inline">/</span>
              <h1 className="font-display font-semibold text-[#14221B] truncate">
                {PAGE_TITLES[currentPage]}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={primaryAction.onClick}
              className="px-4 py-2 bg-[#155E3D] hover:bg-[#0F492F] text-white text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {primaryAction.label}
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1280px] w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
};
