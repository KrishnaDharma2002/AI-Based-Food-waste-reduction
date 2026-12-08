import React, { useMemo, useState } from 'react';
import { ArrowRight, CheckCircle2, Mail, MapPin, Phone } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { PublicNavbar } from '../components/PublicNavbar';
import { BrandMark } from '../components/BrandMark';
import { GENERATED_IMAGES, HISTORICAL_MONTHLY_STATS } from '../data/seedData';
import { computeListingKg } from '../utils/formatters';

export const HomePage: React.FC = () => {
  const {
    navigate,
    foodListings,
    requests,
    users,
    currentUser,
    submitContactInquiry,
  } = useApp();

  const [contactForm, setContactForm] = useState({
    name: '',
    email: '',
    organization: '',
    message: '',
  });
  const [contactError, setContactError] = useState('');
  const [contactSent, setContactSent] = useState(false);

  const metrics = useMemo(() => {
    const historicalDonated = HISTORICAL_MONTHLY_STATS.reduce(
      (sum, m) => sum + m.donatedKg,
      0
    );
    const historicalSaved = HISTORICAL_MONTHLY_STATS.reduce(
      (sum, m) => sum + m.redistributedKg,
      0
    );
    const liveDonated = foodListings.reduce(
      (sum, f) => sum + computeListingKg(f),
      0
    );
    const liveCompleted = foodListings
      .filter((f) => f.status === 'Completed')
      .reduce((sum, f) => sum + computeListingKg(f), 0);

    const totalDonatedKg = Math.round(historicalDonated + liveDonated);
    const totalSavedKg = Math.round(historicalSaved + liveCompleted);
    const totalDonationsCount = foodListings.length + 148;
    const partnerOrgs = users.filter((u) => u.role !== 'ADMIN').length + 24;
    const activeRequestsCount = requests.filter(
      (r) => r.status === 'Pending' || r.status === 'Approved'
    ).length;

    return {
      totalDonatedKg,
      totalSavedKg,
      totalDonationsCount,
      partnerOrgs,
      activeRequestsCount,
      estimatedMealsServed: Math.round(totalSavedKg / 0.42),
    };
  }, [foodListings, requests, users]);

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setContactError('');
    if (!contactForm.name.trim() || !contactForm.email.trim() || !contactForm.message.trim()) {
      setContactError('Please fill in your name, email address, and message.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contactForm.email.trim())) {
      setContactError('Please enter a valid email address.');
      return;
    }
    submitContactInquiry(contactForm);
    setContactSent(true);
    setContactForm({ name: '', email: '', organization: '', message: '' });
  };

  return (
    <div className="min-h-screen bg-[#FAF9F5] text-[#14221B] flex flex-col">
      <PublicNavbar />

      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-12 lg:pt-14 lg:pb-16 w-full">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-center">
            <p className="text-xs font-medium text-[#155E3D] tracking-wide">
              SIH26234 · Object-Oriented Modelling Mini Project
            </p>
            <h1 className="mt-3 font-display text-3xl sm:text-4xl lg:text-[2.85rem] font-bold tracking-tight text-[#14221B] leading-[1.12] [text-wrap:balance]">
              AI-Based Smart Food Waste Management &amp; Redistribution System
            </h1>
            <p className="mt-5 text-base sm:text-[17px] text-[#44544C] leading-relaxed max-w-xl">
              Connecting college canteens, institutional kitchens, hotels, and
              verified NGOs to identify surplus food before expiry, predict daily
              meal demand, and eliminate preventable food waste.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              {currentUser ? (
                <button
                  type="button"
                  onClick={() =>
                    navigate(
                      currentUser.role === 'ADMIN'
                        ? 'admin-dashboard'
                        : currentUser.role === 'DONOR'
                          ? 'donor-dashboard'
                          : 'ngo-dashboard'
                    )
                  }
                  className="inline-flex items-center gap-2 px-6 py-3 bg-[#155E3D] hover:bg-[#0F492F] text-white text-sm font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>Open {currentUser.role} Dashboard</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => navigate('login')}
                    className="inline-flex items-center gap-2 px-6 py-3 bg-[#155E3D] hover:bg-[#0F492F] text-white text-sm font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <span>Login to Workspace</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate('register')}
                    className="inline-flex items-center justify-center px-6 py-3 bg-white hover:bg-[#F3F5F0] text-[#14221B] border border-[#D4D8CE] text-sm font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Register Organization
                  </button>
                </>
              )}
            </div>

            <div className="mt-8 pt-6 border-t border-[#E4E6DF] flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-[#55665D]">
              <span>Role-Based Access: Admin · Donor · NGO</span>
              <span aria-hidden="true">/</span>
              <span>Rule-Based Demand Forecasting</span>
              <span aria-hidden="true">/</span>
              <span>Real-Time Surplus Tracking</span>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="h-full min-h-[280px] sm:min-h-[360px] rounded-2xl overflow-hidden border border-[#E4E6DF] bg-[#EAF0EA] relative">
              <img
                src={GENERATED_IMAGES.hero}
                alt="Institutional kitchen staff preparing fresh food trays for redistribution"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>

        {/* Full-Width 4-Column Live Impact Strip */}
        <div
          id="impact"
          className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
        >
          <div className="bg-white border border-[#E4E6DF] rounded-xl p-5">
            <p className="text-xs font-medium text-[#55665D]">
              Total Food Donated
            </p>
            <p className="mt-2 font-mono tabular-nums text-3xl font-bold text-[#14221B]">
              {metrics.totalDonatedKg.toLocaleString('en-IN')}{' '}
              <span className="text-sm font-normal text-[#55665D]">kg</span>
            </p>
            <p className="mt-1.5 text-xs text-[#65756C]">
              Across {metrics.totalDonationsCount} verified kitchen batches
            </p>
          </div>

          <div className="bg-white border border-[#E4E6DF] rounded-xl p-5">
            <p className="text-xs font-medium text-[#55665D]">
              Surplus Food Saved
            </p>
            <p className="mt-2 font-mono tabular-nums text-3xl font-bold text-[#155E3D]">
              {metrics.totalSavedKg.toLocaleString('en-IN')}{' '}
              <span className="text-sm font-normal text-[#55665D]">kg</span>
            </p>
            <p className="mt-1.5 text-xs text-[#65756C]">
              Diverted cleanly from landfill disposal
            </p>
          </div>

          <div className="bg-white border border-[#E4E6DF] rounded-xl p-5">
            <p className="text-xs font-medium text-[#55665D]">
              Meals Redistributed
            </p>
            <p className="mt-2 font-mono tabular-nums text-3xl font-bold text-[#14221B]">
              {metrics.estimatedMealsServed.toLocaleString('en-IN')}
            </p>
            <p className="mt-1.5 text-xs text-[#65756C]">
              Equivalent nutritious servings delivered
            </p>
          </div>

          <div className="bg-white border border-[#E4E6DF] rounded-xl p-5">
            <p className="text-xs font-medium text-[#55665D]">
              Institutional Partners
            </p>
            <p className="mt-2 font-mono tabular-nums text-3xl font-bold text-[#14221B]">
              {metrics.partnerOrgs}
            </p>
            <p className="mt-1.5 text-xs text-[#65756C]">
              Hostel messes, hotels, and NGOs connected
            </p>
          </div>
        </div>
      </section>

      {/* About the Project Section */}
      <section
        id="about"
        className="bg-white border-y border-[#E4E6DF] py-16 lg:py-20"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-6 grid grid-cols-2 gap-4">
              <div className="rounded-xl overflow-hidden border border-[#E4E6DF] bg-[#EAF0EA] aspect-[4/3]">
                <img
                  src={GENERATED_IMAGES.meals}
                  alt="Neatly packed rice, vegetables, and fresh fruits in stainless steel trays"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="rounded-xl overflow-hidden border border-[#E4E6DF] bg-[#EAF0EA] aspect-[4/3]">
                <img
                  src={GENERATED_IMAGES.ngo}
                  alt="NGO volunteers loading insulated food boxes into a distribution vehicle"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>

            <div className="lg:col-span-6">
              <p className="text-xs font-medium text-[#155E3D]">
                About SIH26234 Problem Statement
              </p>
              <h2 className="mt-2 font-display text-2xl sm:text-3xl font-bold text-[#14221B] tracking-tight [text-wrap:balance]">
                Sustainable Redistribution Ecosystem for Institutional Kitchens
              </h2>
              <p className="mt-4 text-[15px] text-[#44544C] leading-relaxed">
                Every day, large quantities of hygienic, freshly prepared food
                go unserved in college hostel messes, corporate cafeterias,
                hotels, and food processing units—often due to unpredictable
                attendance and lack of rapid local coordination.
              </p>
              <p className="mt-3 text-[15px] text-[#44544C] leading-relaxed">
                Designed around Object-Oriented Modelling principles,
                AnnapurnaGrid establishes a structured digital bridge between
                Food Donors, NGOs, and System Administrators: surplus batches
                are logged with expiry windows, matched to nearby NGOs, and
                mitigated upfront using rule-based demand forecasting.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Our Objectives Section */}
      <section id="objectives" className="py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-medium text-[#155E3D]">Core Mission</p>
            <h2 className="mt-2 font-display text-2xl sm:text-3xl font-bold text-[#14221B] tracking-tight">
              Our Project Objectives
            </h2>
            <p className="mt-3 text-[15px] text-[#44544C]">
              Four operational pillars guiding surplus capture, rapid NGO
              dispatch, and preventive kitchen planning.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white border border-[#E4E6DF] rounded-xl p-6">
              <p className="font-mono text-xs font-semibold text-[#155E3D]">
                01. Surplus Identification &amp; Freshness Tracking
              </p>
              <h3 className="mt-2 font-display text-lg font-semibold text-[#14221B]">
                Structured Institutional Surplus Logging
              </h3>
              <p className="mt-2 text-sm text-[#44544C] leading-relaxed">
                Enable hostel messes, canteens, and hotels to record leftover
                rice, meals, produce, and snacks with exact preparation
                timestamps, expiry windows, and dispatch locations.
              </p>
            </div>

            <div className="bg-white border border-[#E4E6DF] rounded-xl p-6">
              <p className="font-mono text-xs font-semibold text-[#155E3D]">
                02. Verified Donor-to-NGO Matching
              </p>
              <h3 className="mt-2 font-display text-lg font-semibold text-[#14221B]">
                Rapid Request &amp; Approval Workflow
              </h3>
              <p className="mt-2 text-sm text-[#44544C] leading-relaxed">
                Allow registered NGOs to search surplus food by category,
                request specific quantities, and receive live donor approvals
                for timely pickup before quality degrades.
              </p>
            </div>

            <div className="bg-white border border-[#E4E6DF] rounded-xl p-6">
              <p className="font-mono text-xs font-semibold text-[#155E3D]">
                03. Preventive Demand Forecasting
              </p>
              <h3 className="mt-2 font-display text-lg font-semibold text-[#14221B]">
                Rule-Based Preparation Optimization
              </h3>
              <p className="mt-2 text-sm text-[#44544C] leading-relaxed">
                Forecast daily kitchen demand from headcount, day-of-week
                patterns, holiday flags, and prior consumption so kitchens
                prepare accurate batches and cut over-production early.
              </p>
            </div>

            <div className="bg-white border border-[#E4E6DF] rounded-xl p-6">
              <p className="font-mono text-xs font-semibold text-[#155E3D]">
                04. Transparent Governance &amp; Audit Reports
              </p>
              <h3 className="mt-2 font-display text-lg font-semibold text-[#14221B]">
                Centralized Verification &amp; Impact Analytics
              </h3>
              <p className="mt-2 text-sm text-[#44544C] leading-relaxed">
                Provide administrators with account verification controls,
                monthly redistribution charts, category breakdowns, and
                downloadable CSV audit reports for institutional review.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section
        id="contact"
        className="bg-white border-t border-[#E4E6DF] py-16 lg:py-20"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
            <div className="lg:col-span-5">
              <p className="text-xs font-medium text-[#155E3D]">Get in Touch</p>
              <h2 className="mt-2 font-display text-2xl sm:text-3xl font-bold text-[#14221B] tracking-tight">
                Institutional Onboarding &amp; Project Desk
              </h2>
              <p className="mt-3 text-sm text-[#44544C] leading-relaxed">
                Interested in connecting a college canteen, hotel kitchen, or
                registered NGO to the redistribution network? Send an inquiry or
                reach our project coordinators directly.
              </p>

              <div className="mt-8 space-y-4 text-sm text-[#44544C]">
                <div className="flex items-start gap-3">
                  <MapPin className="w-4 h-4 text-[#155E3D] shrink-0 mt-0.5" />
                  <span>
                    Department of Computer Engineering, OOM Project Lab, Academic
                    Block A
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <Mail className="w-4 h-4 text-[#155E3D] shrink-0" />
                  <span className="font-mono text-xs sm:text-sm">
                    nodal-desk@sihfoodgrid.edu.in
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <Phone className="w-4 h-4 text-[#155E3D] shrink-0" />
                  <span className="font-mono text-xs sm:text-sm">
                    +91 98204 11200
                  </span>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7">
              <div className="bg-[#FAF9F5] border border-[#E4E6DF] rounded-xl p-6 sm:p-8">
                {contactSent ? (
                  <div className="py-6 text-center space-y-3">
                    <CheckCircle2 className="w-10 h-10 text-[#155E3D] mx-auto" />
                    <h3 className="font-display text-lg font-semibold text-[#14221B]">
                      Inquiry Submitted
                    </h3>
                    <p className="text-sm text-[#44544C] max-w-md mx-auto">
                      Thank you for reaching out. Your institutional request has
                      been recorded in local demonstration storage.
                    </p>
                    <button
                      type="button"
                      onClick={() => setContactSent(false)}
                      className="mt-2 px-4 py-2 text-sm font-medium text-[#155E3D] hover:underline cursor-pointer"
                    >
                      Send another message
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleContactSubmit} className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label
                          htmlFor="contact-name"
                          className="block text-xs font-medium text-[#34443C] mb-1.5"
                        >
                          Full Name
                        </label>
                        <input
                          id="contact-name"
                          type="text"
                          value={contactForm.name}
                          onChange={(e) =>
                            setContactForm({ ...contactForm, name: e.target.value })
                          }
                          placeholder="e.g. Aarav Joshi"
                          className="w-full px-3.5 py-2.5 bg-white border border-[#D4D8CE] rounded-lg text-sm text-[#14221B] focus:outline-none focus:border-[#155E3D]"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="contact-email"
                          className="block text-xs font-medium text-[#34443C] mb-1.5"
                        >
                          Email Address
                        </label>
                        <input
                          id="contact-email"
                          type="email"
                          value={contactForm.email}
                          onChange={(e) =>
                            setContactForm({
                              ...contactForm,
                              email: e.target.value,
                            })
                          }
                          placeholder="name@institution.edu.in"
                          className="w-full px-3.5 py-2.5 bg-white border border-[#D4D8CE] rounded-lg text-sm text-[#14221B] focus:outline-none focus:border-[#155E3D]"
                        />
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="contact-org"
                        className="block text-xs font-medium text-[#34443C] mb-1.5"
                      >
                        Organization / Canteen / NGO Name
                      </label>
                      <input
                        id="contact-org"
                        type="text"
                        value={contactForm.organization}
                        onChange={(e) =>
                          setContactForm({
                            ...contactForm,
                            organization: e.target.value,
                          })
                        }
                        placeholder="e.g. Hostel Mess Committee or NGO Trust"
                        className="w-full px-3.5 py-2.5 bg-white border border-[#D4D8CE] rounded-lg text-sm text-[#14221B] focus:outline-none focus:border-[#155E3D]"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="contact-msg"
                        className="block text-xs font-medium text-[#34443C] mb-1.5"
                      >
                        Message
                      </label>
                      <textarea
                        id="contact-msg"
                        rows={3}
                        value={contactForm.message}
                        onChange={(e) =>
                          setContactForm({
                            ...contactForm,
                            message: e.target.value,
                          })
                        }
                        placeholder="Describe your kitchen capacity or NGO distribution zone..."
                        className="w-full px-3.5 py-2.5 bg-white border border-[#D4D8CE] rounded-lg text-sm text-[#14221B] focus:outline-none focus:border-[#155E3D]"
                      />
                    </div>

                    {contactError && (
                      <p className="text-xs font-medium text-[#B91C1C]">
                        {contactError}
                      </p>
                    )}

                    <button
                      type="submit"
                      className="px-5 py-2.5 bg-[#155E3D] hover:bg-[#0F492F] text-white text-sm font-semibold rounded-lg transition-colors cursor-pointer"
                    >
                      Submit Inquiry
                    </button>
                  </form>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Quiet Footer */}
      <footer className="bg-[#FAF9F5] border-t border-[#E4E6DF] py-8 mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#55665D]">
          <div className="flex items-center gap-2">
            <BrandMark className="w-5 h-5" />
            <span className="font-medium text-[#14221B]">AnnapurnaGrid</span>
            <span aria-hidden="true">·</span>
            <span>SIH26234 Smart Food Waste Management System</span>
          </div>
          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={() => navigate('login')}
              className="hover:text-[#155E3D] cursor-pointer"
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => navigate('register')}
              className="hover:text-[#155E3D] cursor-pointer"
            >
              Register
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
};
