'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useFoodRescue } from '@/lib/store';
import { AuthGuard } from '@/components/auth/AuthGuard';
import { supabase, isSupabaseConfigured } from '@/lib/supabase/client';
import {
  User,
  Building2,
  HeartHandshake,
  Bike,
  Mail,
  Phone,
  ShieldCheck,
  Save,
  CheckCircle2,
  MapPin,
  LogOut,
  ArrowRight,
  Award
} from 'lucide-react';

export default function ProfilePage() {
  const router = useRouter();
  const {
    currentUser,
    setCurrentUser,
    activeHotel,
    activeNGO,
    activeVolunteer,
    scores,
    signOut
  } = useFoodRescue();

  const [fullName, setFullName] = useState(currentUser.full_name || '');
  const [phone, setPhone] = useState(currentUser.phone || '');
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    setFullName(currentUser.full_name || '');
    setPhone(currentUser.phone || '');
  }, [currentUser.full_name, currentUser.phone]);

  const hotelScore = activeHotel
    ? scores.find((s) => s.hotel_id === activeHotel.id)
    : undefined;

  const dashboardHref =
    currentUser.role === 'hotel' || currentUser.role === 'guest'
      ? '/hotel/listings'
      : currentUser.role === 'ngo'
      ? '/ngo/feed'
      : currentUser.role === 'volunteer'
      ? '/volunteer'
      : currentUser.role === 'admin'
      ? '/admin'
      : '/';

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSavedMsg(null);
    setErrorMsg(null);

    try {
      const trimmedName = fullName.trim() || currentUser.full_name;
      const trimmedPhone = phone.trim();

      if (isSupabaseConfigured() && currentUser.id) {
        const { error } = await supabase
          .from('profiles')
          .update({
            full_name: trimmedName,
            phone: trimmedPhone || null
          })
          .eq('id', currentUser.id);

        if (error) {
          throw error;
        }
      }

      setCurrentUser({
        ...currentUser,
        full_name: trimmedName,
        phone: trimmedPhone || undefined
      });
      setSavedMsg('Profile updated successfully.');
    } catch (err: any) {
      setErrorMsg(err?.message || 'Could not update profile.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <AuthGuard>
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <span className="text-[11px] font-black uppercase tracking-wider text-primary bg-primary-light px-2.5 py-1 rounded-full">
              Account Settings
            </span>
            <h1 className="text-2xl sm:text-3xl font-black text-neutral-text mt-2">
              Your Profile
            </h1>
            <p className="text-sm text-neutral-muted mt-0.5">
              Manage your contact details and view your organization credentials.
            </p>
          </div>
          <Link
            href={dashboardHref}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-neutral-bg hover:bg-neutral-border/50 text-xs font-bold text-neutral-text transition-all self-start sm:self-auto"
          >
            <span>Go to Dashboard</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="space-y-6">
          {/* Personal / Account Details Form */}
          <form
            onSubmit={handleSave}
            className="bg-white rounded-card border border-neutral-border p-6 shadow-card space-y-5"
          >
            <div className="flex items-center gap-3 pb-4 border-b border-neutral-border/60">
              <div className="w-12 h-12 rounded-2xl bg-primary-light text-primary flex items-center justify-center font-black text-lg border border-primary/20">
                {(currentUser.full_name || 'U').charAt(0).toUpperCase()}
              </div>
              <div className="min-w-0 flex-1">
                <h2 className="text-base font-black text-neutral-text truncate">
                  {activeHotel?.name || activeNGO?.name || currentUser.full_name}
                </h2>
                <div className="flex items-center gap-2 mt-0.5">
                  <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded bg-primary-light text-primary">
                    {currentUser.role}
                  </span>
                  <span className="text-xs text-neutral-muted truncate">
                    {currentUser.email}
                  </span>
                </div>
              </div>
            </div>

            {savedMsg && (
              <div className="flex items-center gap-2 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-bold">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>{savedMsg}</span>
              </div>
            )}

            {errorMsg && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold">
                {errorMsg}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-neutral-text mb-1.5">
                  Contact Person / Full Name
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-neutral-muted absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    required
                    className="w-full pl-9 pr-3 py-2.5 text-sm rounded-xl border border-neutral-border bg-white focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
                    placeholder="Your name"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-neutral-text mb-1.5">
                  Phone Number
                </label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-neutral-muted absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full pl-9 pr-3 py-2.5 text-sm rounded-xl border border-neutral-border bg-white focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
                    placeholder="+91 98XXXXXXXX"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-neutral-text mb-1.5">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-neutral-muted absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    value={currentUser.email}
                    disabled
                    className="w-full pl-9 pr-3 py-2.5 text-sm rounded-xl border border-neutral-border bg-neutral-bg text-neutral-muted cursor-not-allowed"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-neutral-text mb-1.5">
                  Account Role
                </label>
                <div className="relative">
                  <ShieldCheck className="w-4 h-4 text-neutral-muted absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={currentUser.role.toUpperCase()}
                    disabled
                    className="w-full pl-9 pr-3 py-2.5 text-sm rounded-xl border border-neutral-border bg-neutral-bg text-neutral-muted font-bold cursor-not-allowed"
                  />
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between pt-2">
              <button
                type="button"
                onClick={async () => {
                  await signOut();
                  router.push('/');
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold text-rose-600 hover:bg-rose-50 border border-rose-200 transition-all"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Sign Out</span>
              </button>

              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary hover:bg-primary-hover text-white text-xs font-bold shadow-sm transition-all disabled:opacity-60"
              >
                <Save className="w-3.5 h-3.5" />
                <span>{saving ? 'Saving...' : 'Save Changes'}</span>
              </button>
            </div>
          </form>

          {/* Role-Specific Organization / Volunteer Card */}
          {(currentUser.role === 'hotel' || currentUser.role === 'guest') && activeHotel && (
            <div className="bg-white rounded-card border border-neutral-border p-6 shadow-card">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center">
                    <Building2 className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-black text-neutral-text">
                      {activeHotel.name}
                    </h3>
                    <p className="text-[11px] text-neutral-muted capitalize">
                      {activeHotel.venue_type.replace('_', ' ')} • {activeHotel.status}
                    </p>
                  </div>
                </div>
                {hotelScore && (
                  <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-800 text-xs font-black">
                    <Award className="w-3.5 h-3.5" />
                    <span>{Math.round(hotelScore.composite)}/100 ({hotelScore.tier})</span>
                  </div>
                )}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                <div className="p-3 rounded-xl bg-neutral-bg">
                  <p className="text-[10px] font-bold uppercase text-neutral-muted">Address</p>
                  <p className="font-semibold text-neutral-text mt-1 flex items-start gap-1">
                    <MapPin className="w-3.5 h-3.5 text-primary shrink-0 mt-0.5" />
                    <span>{activeHotel.address}</span>
                  </p>
                </div>
                <div className="p-3 rounded-xl bg-neutral-bg">
                  <p className="text-[10px] font-bold uppercase text-neutral-muted">Banquet Capacity</p>
                  <p className="font-black text-neutral-text mt-1">
                    {activeHotel.banquet_capacity} guests
                  </p>
                </div>
                <div className="p-3 rounded-xl bg-neutral-bg">
                  <p className="text-[10px] font-bold uppercase text-neutral-muted">Meals Rescued</p>
                  <p className="font-black text-emerald-700 mt-1">
                    {hotelScore?.portions_rescued ?? 0} portions
                  </p>
                </div>
              </div>
            </div>
          )}

          {currentUser.role === 'ngo' && activeNGO && (
            <div className="bg-white rounded-card border border-neutral-border p-6 shadow-card">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-orange-50 text-orange-600 flex items-center justify-center">
                    <HeartHandshake className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-black text-neutral-text">
                      {activeNGO.name}
                    </h3>
                    <p className="text-[11px] text-neutral-muted">
                      Reg: {activeNGO.registration_no || 'Verified Partner'} • {activeNGO.status}
                    </p>
                  </div>
                </div>
                <div className="px-3 py-1 rounded-full bg-orange-50 border border-orange-200 text-orange-700 text-xs font-black">
                  Trust:{' '}
                  {activeNGO.trust_score <= 1
                    ? Math.round(activeNGO.trust_score * 100)
                    : Math.round(activeNGO.trust_score)}
                  %
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                <div className="p-3 rounded-xl bg-neutral-bg">
                  <p className="text-[10px] font-bold uppercase text-neutral-muted">Address</p>
                  <p className="font-semibold text-neutral-text mt-1 flex items-start gap-1">
                    <MapPin className="w-3.5 h-3.5 text-orange-600 shrink-0 mt-0.5" />
                    <span>{activeNGO.address}</span>
                  </p>
                </div>
                <div className="p-3 rounded-xl bg-neutral-bg">
                  <p className="text-[10px] font-bold uppercase text-neutral-muted">Daily Capacity</p>
                  <p className="font-black text-neutral-text mt-1">
                    {activeNGO.capacity_portions} portions/day
                  </p>
                </div>
                <div className="p-3 rounded-xl bg-neutral-bg">
                  <p className="text-[10px] font-bold uppercase text-neutral-muted">Service Radius</p>
                  <p className="font-black text-neutral-text mt-1">
                    {activeNGO.service_radius_km} km
                  </p>
                </div>
              </div>
            </div>
          )}

          {currentUser.role === 'volunteer' && activeVolunteer && (
            <div className="bg-white rounded-card border border-neutral-border p-6 shadow-card">
              <div className="flex items-center gap-2.5 mb-4">
                <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                  <Bike className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-black text-neutral-text">
                    Volunteer Dispatch Profile
                  </h3>
                  <p className="text-[11px] text-neutral-muted">
                    {activeVolunteer.active ? 'Active & Ready for Dispatch' : 'Inactive'}
                  </p>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="p-3 rounded-xl bg-neutral-bg">
                  <p className="text-[10px] font-bold uppercase text-neutral-muted">Vehicle</p>
                  <p className="font-black text-neutral-text mt-1">
                    {activeVolunteer.vehicle || 'Two-Wheeler / Van'}
                  </p>
                </div>
                <div className="p-3 rounded-xl bg-neutral-bg">
                  <p className="text-[10px] font-bold uppercase text-neutral-muted">Contact Phone</p>
                  <p className="font-black text-neutral-text mt-1">
                    {activeVolunteer.phone}
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </AuthGuard>
  );
}
