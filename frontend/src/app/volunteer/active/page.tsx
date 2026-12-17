'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useFoodRescue } from '@/lib/store';
import { AuthGuard } from '@/components/auth/AuthGuard';
import { ListingProgressBar } from '@/components/ui/ListingProgressBar';
import {
  Bike,
  CheckCircle2,
  Building2,
  PackageCheck,
  HeartHandshake,
  UtensilsCrossed,
  Clock
} from 'lucide-react';

export default function VolunteerActiveTripPage() {
  const {
    pickups,
    volunteerAcceptPickup,
    markFoodPickedUp,
    markFoodDelivered,
    activeVolunteer
  } = useFoodRescue();

  const [busyId, setBusyId] = useState<string | null>(null);

  // 1. Open requests waiting for a volunteer to accept (Hotel chose 'volunteer' and not yet accepted)
  const openRequests = pickups.filter(
    (p) => p.status === 'claimed' && p.delivery_mode === 'volunteer' && !p.volunteer_accepted
  );

  // 2. Active accepted pickups for volunteer (on_the_way -> picked up? -> collected -> delivered?)
  const acceptedPickups = pickups.filter(
    (p) =>
      p.volunteer_accepted &&
      (p.status === 'on_the_way' || p.status === 'collected')
  );

  // 3. Recently completed
  const completedPickups = pickups.filter(
    (p) => p.volunteer_accepted && p.status === 'completed'
  );

  const handleAccept = async (pickupId: string) => {
    setBusyId(pickupId);
    try {
      await volunteerAcceptPickup(pickupId, activeVolunteer.id);
    } finally {
      setBusyId(null);
    }
  };

  const handlePickedUp = async (pickupId: string) => {
    setBusyId(pickupId);
    try {
      await markFoodPickedUp(pickupId);
    } finally {
      setBusyId(null);
    }
  };

  const handleDelivered = async (pickupId: string) => {
    setBusyId(pickupId);
    try {
      await markFoodDelivered(pickupId);
    } finally {
      setBusyId(null);
    }
  };

  return (
    <AuthGuard allowedRoles={['volunteer', 'ngo', 'admin']}>
    <div className="max-w-4xl mx-auto px-4 py-8 sm:px-6 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold text-primary uppercase tracking-wider">
            <Bike className="w-4 h-4" />
            <span>Volunteer Collector: {activeVolunteer.name}</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-neutral-text mt-1">
            Pickup Requests & Delivery Prompts
          </h1>
          <p className="text-xs text-neutral-muted mt-1">
            Accept open pickup requests from hotels/donors and confirm pickup & delivery steps.
          </p>
        </div>

        <Link
          href="/ngo/map"
          className="self-start sm:self-auto px-4 py-2 rounded-xl bg-white border border-neutral-border text-xs font-bold text-neutral-text hover:bg-neutral-bg transition-all"
        >
          View Hotels & NGOs Map
        </Link>
      </div>

      {/* SECTION 1: Open Volunteer Requests */}
      <section>
        <h2 className="text-base font-black text-neutral-text mb-3 flex items-center gap-2">
          <Clock className="w-4 h-4 text-amber-600" />
          <span>Open Pickup Requests ({openRequests.length})</span>
        </h2>

        {openRequests.length === 0 ? (
          <div className="bg-white rounded-card border border-neutral-border p-8 text-center">
            <Bike className="w-10 h-10 text-neutral-muted mx-auto mb-2 opacity-40" />
            <p className="font-bold text-sm text-neutral-text">No open volunteer requests right now</p>
            <p className="text-xs text-neutral-muted mt-1">
              When a hotel or guest donor chooses &ldquo;Assign a Volunteer&rdquo; after an NGO accepts, the request will appear here.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {openRequests.map((pickup) => (
              <div
                key={pickup.id}
                className="bg-white rounded-card border-2 border-amber-300 p-5 shadow-card"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <span className="inline-block text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 mb-2">
                      Open Request • Needs Volunteer
                    </span>
                    <h3 className="text-lg font-black text-neutral-text">
                      {pickup.listing?.title || 'Surplus Food Pickup'}
                    </h3>
                    <p className="text-xs text-neutral-muted mt-1 flex flex-wrap items-center gap-1.5">
                      <Building2 className="w-3.5 h-3.5" />
                      <span>From: <strong>{pickup.listing?.hotel_name || 'Donor'}</strong></span>
                      <span>•</span>
                      <HeartHandshake className="w-3.5 h-3.5 text-primary" />
                      <span>To: <strong>{pickup.ngo_name || 'NGO'}</strong></span>
                      <span>•</span>
                      <UtensilsCrossed className="w-3.5 h-3.5" />
                      <span>{pickup.listing?.portions_listed || 0} portions</span>
                    </p>
                    {pickup.listing?.hotel_address && (
                      <p className="text-[11px] text-neutral-muted mt-1">
                        Pickup Address: {pickup.listing.hotel_address}
                      </p>
                    )}
                  </div>

                  <button
                    type="button"
                    disabled={busyId === pickup.id}
                    onClick={() => handleAccept(pickup.id)}
                    className="px-5 py-3 rounded-xl bg-primary text-white font-black text-sm shadow-card hover:bg-primary-hover transition-all shrink-0 disabled:opacity-50"
                  >
                    {busyId === pickup.id ? 'Accepting...' : 'Accept Request'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* SECTION 2: Active Accepted Pickups (Prompt Flow) */}
      <section>
        <h2 className="text-base font-black text-neutral-text mb-3 flex items-center gap-2">
          <PackageCheck className="w-4 h-4 text-primary" />
          <span>My Active Pickups ({acceptedPickups.length})</span>
        </h2>

        {acceptedPickups.length === 0 ? (
          <div className="bg-white rounded-card border border-neutral-border p-8 text-center">
            <p className="text-xs text-neutral-muted">
              No active pickups in progress. Accept an open request above to begin.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {acceptedPickups.map((pickup) => (
              <div
                key={pickup.id}
                className="bg-white rounded-card border border-neutral-border p-6 shadow-card space-y-4"
              >
                <div>
                  <h3 className="text-lg font-black text-neutral-text">
                    {pickup.listing?.title || 'Surplus Food Pickup'}
                  </h3>
                  <p className="text-xs text-neutral-muted mt-1">
                    Pickup from <strong>{pickup.listing?.hotel_name || 'Donor'}</strong> &rarr; Deliver to{' '}
                    <strong>{pickup.ngo_name || 'NGO'}</strong> ({pickup.listing?.portions_listed || 0} portions)
                  </p>
                </div>

                {/* Live Progress Loading Bar */}
                <ListingProgressBar listingStatus={pickup.listing?.status || 'claimed'} pickup={pickup} />

                {/* Step-by-step Prompt */}
                {pickup.status === 'on_the_way' && (
                  <div className="p-4 rounded-xl bg-primary-subtle border border-primary-border flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <p className="text-sm font-black text-neutral-text">
                        Prompt 1: Was the food picked up?
                      </p>
                      <p className="text-xs text-neutral-muted mt-0.5">
                        Confirm once you have collected the food from the donor location.
                      </p>
                    </div>
                    <button
                      type="button"
                      disabled={busyId === pickup.id}
                      onClick={() => handlePickedUp(pickup.id)}
                      className="px-5 py-2.5 rounded-xl bg-primary text-white font-black text-xs shadow-soft hover:bg-primary-hover flex items-center gap-1.5 shrink-0 disabled:opacity-50"
                    >
                      <PackageCheck className="w-4 h-4" />
                      <span>{busyId === pickup.id ? 'Updating...' : 'Yes, Food Picked Up'}</span>
                    </button>
                  </div>
                )}

                {pickup.status === 'collected' && (
                  <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-300 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <p className="text-sm font-black text-emerald-950">
                        Prompt 2: Was the food delivered?
                      </p>
                      <p className="text-xs text-emerald-800 mt-0.5">
                        Confirm once the food has been handed over to {pickup.ngo_name || 'the NGO'}.
                      </p>
                    </div>
                    <button
                      type="button"
                      disabled={busyId === pickup.id}
                      onClick={() => handleDelivered(pickup.id)}
                      className="px-5 py-2.5 rounded-xl bg-emerald-600 text-white font-black text-xs shadow-soft hover:bg-emerald-700 flex items-center gap-1.5 shrink-0 disabled:opacity-50"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      <span>{busyId === pickup.id ? 'Completing...' : 'Yes, Food Delivered'}</span>
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </section>

      {/* SECTION 3: Completed History */}
      {completedPickups.length > 0 && (
        <section>
          <h2 className="text-base font-black text-neutral-text mb-3">
            Completed Deliveries ({completedPickups.length})
          </h2>
          <div className="space-y-3">
            {completedPickups.map((pickup) => (
              <div
                key={pickup.id}
                className="bg-white rounded-card border border-neutral-border p-4 flex items-center justify-between gap-3"
              >
                <div>
                  <p className="font-bold text-sm text-neutral-text">
                    {pickup.listing?.title || 'Surplus Food'}
                  </p>
                  <p className="text-xs text-neutral-muted">
                    {pickup.listing?.hotel_name} &rarr; {pickup.ngo_name} ({pickup.portions_received || pickup.listing?.portions_listed} portions)
                  </p>
                </div>
                <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                  Delivered ✓
                </span>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
    </AuthGuard>
  );
}
