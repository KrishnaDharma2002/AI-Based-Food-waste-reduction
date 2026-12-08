import React, { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { BrandMark } from './BrandMark';

export const PublicNavbar: React.FC = () => {
  const { currentUser, currentPage, navigate } = useApp();
  const [mobileMenu, setMobileMenu] = useState(false);

  const primaryDestination = (() => {
    if (!currentUser) return { label: 'Sign In', action: () => navigate('login') };
    if (currentUser.role === 'ADMIN')
      return { label: 'Dashboard', action: () => navigate('admin-dashboard') };
    if (currentUser.role === 'DONOR')
      return { label: 'Dashboard', action: () => navigate('donor-dashboard') };
    return { label: 'Dashboard', action: () => navigate('ngo-dashboard') };
  })();

  const scrollToSection = (id: string) => {
    setMobileMenu(false);
    if (currentPage !== 'home') {
      navigate('home');
      setTimeout(() => {
        document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
      }, 60);
      return;
    }
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <header className="sticky top-0 z-40 bg-[#FAF9F5]/95 backdrop-blur-sm border-b border-[#E4E6DF]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <button
          type="button"
          onClick={() => navigate('home')}
          className="flex items-center gap-2.5 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#155E3D] rounded-md"
        >
          <BrandMark className="w-7 h-7 shrink-0" />
          <span className="font-display text-lg font-bold tracking-tight text-[#14221B]">
            AnnapurnaGrid
          </span>
        </button>

        {/* Zone 2: 4 concise single-line nav links */}
        <nav
          className="hidden md:flex items-center gap-7 text-sm font-medium text-[#44544C]"
          aria-label="Primary navigation"
        >
          <button
            type="button"
            onClick={() => scrollToSection('about')}
            className="hover:text-[#155E3D] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            About
          </button>
          <button
            type="button"
            onClick={() => scrollToSection('objectives')}
            className="hover:text-[#155E3D] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Objectives
          </button>
          <button
            type="button"
            onClick={() => scrollToSection('impact')}
            className="hover:text-[#155E3D] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Impact
          </button>
          <button
            type="button"
            onClick={() => scrollToSection('contact')}
            className="hover:text-[#155E3D] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Contact
          </button>
        </nav>

        {/* Zone 3: 1 Primary CTA */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={primaryDestination.action}
            className="hidden sm:inline-flex items-center justify-center px-4 py-2 bg-[#155E3D] hover:bg-[#0F492F] text-white text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {primaryDestination.label}
          </button>
          <button
            type="button"
            onClick={() => setMobileMenu((v) => !v)}
            className="md:hidden p-2 text-[#44544C] hover:text-[#14221B] rounded-lg"
            aria-label="Toggle navigation menu"
          >
            {mobileMenu ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown */}
      {mobileMenu && (
        <div className="md:hidden bg-white border-b border-[#E4E6DF] px-4 py-4 space-y-2">
          <button
            type="button"
            onClick={() => scrollToSection('about')}
            className="block w-full text-left px-3 py-2 text-sm font-medium text-[#44544C] hover:bg-[#F5F7F3] rounded-lg"
          >
            About
          </button>
          <button
            type="button"
            onClick={() => scrollToSection('objectives')}
            className="block w-full text-left px-3 py-2 text-sm font-medium text-[#44544C] hover:bg-[#F5F7F3] rounded-lg"
          >
            Objectives
          </button>
          <button
            type="button"
            onClick={() => scrollToSection('impact')}
            className="block w-full text-left px-3 py-2 text-sm font-medium text-[#44544C] hover:bg-[#F5F7F3] rounded-lg"
          >
            Impact
          </button>
          <button
            type="button"
            onClick={() => scrollToSection('contact')}
            className="block w-full text-left px-3 py-2 text-sm font-medium text-[#44544C] hover:bg-[#F5F7F3] rounded-lg"
          >
            Contact
          </button>
          <div className="pt-2 border-t border-[#E4E6DF] flex gap-2">
            <button
              type="button"
              onClick={() => {
                setMobileMenu(false);
                primaryDestination.action();
              }}
              className="flex-1 px-4 py-2.5 bg-[#155E3D] text-white text-sm font-medium rounded-lg text-center"
            >
              {primaryDestination.label}
            </button>
            {!currentUser && (
              <button
                type="button"
                onClick={() => {
                  setMobileMenu(false);
                  navigate('register');
                }}
                className="flex-1 px-4 py-2.5 bg-white border border-[#D4D8CE] text-[#14221B] text-sm font-medium rounded-lg text-center"
              >
                Register
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
