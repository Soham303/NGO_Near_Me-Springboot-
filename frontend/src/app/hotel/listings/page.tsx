'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useFoodRescue } from '@/lib/store';
import { AuthGuard } from '@/components/auth/AuthGuard';
import { CountdownPill } from '@/components/ui/CountdownPill';
import { ListingProgressBar } from '@/components/ui/ListingProgressBar';
import { HotelRankingsWidget } from '@/components/leaderboard/HotelRankingsWidget';
import {
  UtensilsCrossed,
  PlusCircle,
  ArrowRight,
  XCircle,
  Truck,
  Bike,
  Sparkles,
  CheckCircle2,
  PackageCheck
} from 'lucide-react';

function calcDistanceKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
  return Number((R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))).toFixed(1));
}

export default function HotelListingsPage() {
  const {
    listings,
    pickups,
    ngos,
    cancelListing,
    chooseDeliveryMode,
    markFoodPickedUp,
    markFoodDelivered,
    activeHotel,
    currentUser
  } = useFoodRescue();
  const [filterTab, setFilterTab] = useState<'all' | 'posted' | 'claimed' | 'completed'>('all');

  // Filter listings for active hotel strictly
  const hotelListings = listings.filter((l) => l.hotel_id === activeHotel.id);

  // Real-time metrics for this specific kitchen
  const activeOpenCount = hotelListings.filter((l) => l.status === 'posted').length;
  const inTransitCount = hotelListings.filter((l) => l.status === 'claimed').length;
  const hotelCompleted = pickups.filter(
    (p) =>
      (p.listing?.hotel_id === activeHotel.id || hotelListings.some((l) => l.id === p.listing_id)) &&
      p.status === 'completed' &&
      !p.voided
  );
  const totalMealsDonated = hotelCompleted.reduce(
    (sum, p) => sum + (p.portions_received || p.listing?.portions_listed || 0),
    0
  );

  const filtered = hotelListings.filter((l) => {
    if (filterTab === 'all') return true;
    return l.status === filterTab;
  });

  const handleCancel = async (id: string) => {
    if (confirm('Are you sure you want to cancel this surplus listing? This cannot be undone.')) {
      await cancelListing(id);
    }
  };

  return (
    <AuthGuard allowedRoles={['hotel', 'guest', 'admin']}>
    <div className="max-w-6xl mx-auto px-4 py-8 sm:px-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold text-primary uppercase tracking-wider">
            <span>{activeHotel.name}</span>
            <span className="text-gray-300">•</span>
            <span>{currentUser.role === 'guest' ? 'Guest Donor Dashboard' : 'Kitchen Dashboard'}</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-neutral-text mt-1">
            My Surplus Listings
          </h1>
          <p className="text-xs text-neutral-muted mt-1">
            Track real-time collection progress, volunteer ETAs, and verified portion reports.
          </p>
        </div>

        <Link
          href="/hotel/post"
          className="self-start sm:self-auto px-4 py-2.5 rounded-xl bg-primary text-white text-xs font-bold shadow-soft hover:bg-primary-hover flex items-center gap-2 transition-all"
        >
          <PlusCircle className="w-4 h-4" />
          <span>Post New Surplus</span>
        </Link>
      </div>

      {/* Real-time Statistics Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-6">
        <div className="bg-white p-4 rounded-xl border border-neutral-border shadow-xs">
          <p className="text-[11px] font-bold text-neutral-muted uppercase tracking-wider">Open Surplus Batches</p>
          <p className="text-2xl font-black text-primary mt-1">{activeOpenCount}</p>
        </div>
        <div className="bg-white p-4 rounded-xl border border-neutral-border shadow-xs">
          <p className="text-[11px] font-bold text-neutral-muted uppercase tracking-wider">Claimed / In-Transit</p>
          <p className="text-2xl font-black text-amber-600 mt-1">{inTransitCount}</p>
        </div>
        <div className="bg-white p-4 rounded-xl border border-neutral-border shadow-xs">
          <p className="text-[11px] font-bold text-neutral-muted uppercase tracking-wider">Total Portions Donated</p>
          <p className="text-2xl font-black text-neutral-text mt-1">{totalMealsDonated}</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-neutral-border pb-3 mb-6">
        {[
          { key: 'all', label: 'All Listings' },
          { key: 'posted', label: 'Open (Awaiting Claim)' },
          { key: 'claimed', label: 'Claimed & In Transit' },
          { key: 'completed', label: 'Completed' },
        ].map((tab) => (
          <button
            key={tab.key}
            onClick={() => setFilterTab(tab.key as any)}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
              filterTab === tab.key
                ? 'bg-primary-light text-primary border border-primary-border shadow-xs'
                : 'text-neutral-muted hover:text-neutral-text'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Listing Cards List */}
      <div className="space-y-4">
        {filtered.length === 0 ? (
          <div className="bg-white rounded-card border border-neutral-border p-12 text-center">
            <UtensilsCrossed className="w-12 h-12 text-neutral-muted mx-auto mb-3 opacity-40" />
            <h3 className="font-bold text-neutral-text text-base">No listings in this view</h3>
            <p className="text-xs text-neutral-muted mt-1 mb-4">
              Post surplus food in under 30 seconds to alert local charity kitchens.
            </p>
            <Link
              href="/hotel/post"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-primary text-white text-xs font-bold"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Post Surplus Now</span>
            </Link>
          </div>
        ) : (
          filtered.map((listing) => {
            const relatedPickup = pickups.find((p) => p.listing_id === listing.id);

            return (
              <div
                key={listing.id}
                className="bg-white rounded-card border border-neutral-border p-5 shadow-card hover:shadow-floating transition-all flex flex-col justify-between"
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 mb-2">
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider ${
                          listing.diet === 'veg'
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : listing.diet === 'non_veg'
                            ? 'bg-rose-50 text-rose-700 border border-rose-200'
                            : 'bg-amber-50 text-amber-700 border border-amber-200'
                        }`}
                      >
                        {listing.diet.replace('_', ' ')}
                      </span>

                      <span
                        className={`text-[10px] font-black px-2.5 py-0.5 rounded-full uppercase ${
                          listing.status === 'posted'
                            ? 'bg-blue-50 text-blue-700 border border-blue-200'
                            : listing.status === 'claimed'
                            ? 'bg-amber-50 text-amber-700 border border-amber-200'
                            : listing.status === 'completed'
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : 'bg-gray-100 text-gray-700'
                        }`}
                      >
                        {listing.status}
                      </span>

                      {listing.status === 'posted' && (
                        <CountdownPill pickupBy={listing.pickup_by} size="sm" />
                      )}
                    </div>

                    <h2 className="font-bold text-neutral-text text-base">
                      {listing.title}
                    </h2>
                    <p className="text-xs text-neutral-muted mt-1">
                      Listed: {new Date(listing.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} • {listing.portions_listed} portions
                    </p>
                  </div>

                  <div className="flex items-center gap-2 self-end sm:self-start">
                    <Link
                      href={`/hotel/listings/${listing.id}`}
                      className="px-3 py-1.5 rounded-lg bg-neutral-bg border border-neutral-border text-xs font-bold text-neutral-text hover:bg-gray-100 flex items-center gap-1 transition-all"
                    >
                      <span>Track Detail</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>

                    {listing.status === 'posted' && (
                      <button
                        onClick={() => handleCancel(listing.id)}
                        className="px-2.5 py-1.5 rounded-lg border border-red-200 text-red-600 hover:bg-red-50 text-xs font-bold flex items-center gap-1 transition-all"
                        title="Cancel this unclaimed listing"
                      >
                        <XCircle className="w-3.5 h-3.5" />
                        <span>Cancel</span>
                      </button>
                    )}
                  </div>
                </div>

                {/* Progress Loading Bar */}
                <div className="mt-4 pt-3 border-t border-neutral-border/70">
                  <ListingProgressBar listingStatus={listing.status} pickup={relatedPickup} />
                </div>

                {/* Delivery Choice Prompt when NGO has accepted and delivery mode is not chosen yet */}
                {relatedPickup && relatedPickup.status === 'claimed' && !relatedPickup.delivery_mode && (() => {
                  const targetNgo = ngos.find((n) => n.id === relatedPickup.ngo_id);
                  const distKm =
                    targetNgo && listing.lat && listing.lng
                      ? calcDistanceKm(listing.lat, listing.lng, targetNgo.lat, targetNgo.lng)
                      : calcDistanceKm(activeHotel.lat || 18.5362, activeHotel.lng || 73.894, targetNgo?.lat || 18.5365, targetNgo?.lng || 73.8935);
                  const isNearby = distKm <= 5.0;

                  return (
                    <div className="mt-4 p-4 rounded-xl bg-amber-50 border border-amber-200">
                      <div className="flex items-center justify-between flex-wrap gap-2 mb-3">
                        <div>
                          <p className="text-xs font-black text-amber-900">
                            🎉 {relatedPickup.ngo_name || 'An NGO'} has accepted your surplus request!
                          </p>
                          <p className="text-[11px] text-amber-800 mt-0.5">
                            Choose how you want this food delivered ({distKm} km away):
                          </p>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <button
                          type="button"
                          onClick={() => chooseDeliveryMode(relatedPickup.id, 'self_delivery')}
                          className="p-3 rounded-xl bg-white border-2 border-emerald-500 text-left hover:bg-emerald-50 transition-all shadow-xs"
                        >
                          <div className="flex items-center justify-between gap-2 mb-1">
                            <span className="text-xs font-black text-emerald-800 flex items-center gap-1.5">
                              <Truck className="w-4 h-4 text-emerald-600" />
                              <span>Deliver Yourself</span>
                            </span>
                            {isNearby && (
                              <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-full bg-emerald-600 text-white">
                                Recommended
                              </span>
                            )}
                          </div>
                          <p className="text-[11px] text-neutral-muted">
                            Drop off directly at {relatedPickup.ngo_name || 'the NGO'} ({distKm} km).
                          </p>
                          <p className="text-[11px] font-bold text-emerald-700 mt-1 flex items-center gap-1">
                            <Sparkles className="w-3 h-3" />
                            <span>+25 Extra Leaderboard Points</span>
                          </p>
                        </button>

                        <button
                          type="button"
                          onClick={() => chooseDeliveryMode(relatedPickup.id, 'volunteer')}
                          className="p-3 rounded-xl bg-white border border-neutral-border text-left hover:border-primary hover:bg-primary-subtle transition-all shadow-xs"
                        >
                          <div className="flex items-center gap-1.5 mb-1">
                            <Bike className="w-4 h-4 text-primary" />
                            <span className="text-xs font-black text-neutral-text">Assign a Volunteer</span>
                          </div>
                          <p className="text-[11px] text-neutral-muted">
                            Creates an open pickup request on the Volunteer dashboard for collection.
                          </p>
                        </button>
                      </div>
                    </div>
                  );
                })()}

                {/* Self-Delivery Progress Prompts */}
                {relatedPickup && relatedPickup.delivery_mode === 'self_delivery' && relatedPickup.status === 'on_the_way' && (
                  <div className="mt-4 p-3 rounded-xl bg-emerald-50 border border-emerald-200 flex flex-wrap items-center justify-between gap-3">
                    <span className="text-xs font-bold text-emerald-900">
                      Self-Delivery Active (+{relatedPickup.bonus_points || 25} pts): Ready to mark food picked up/dispatched?
                    </span>
                    <button
                      type="button"
                      onClick={() => markFoodPickedUp(relatedPickup.id)}
                      className="px-3.5 py-2 rounded-lg bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700 flex items-center gap-1.5"
                    >
                      <PackageCheck className="w-3.5 h-3.5" />
                      <span>Food Picked Up / On Way</span>
                    </button>
                  </div>
                )}

                {relatedPickup && relatedPickup.delivery_mode === 'self_delivery' && relatedPickup.status === 'collected' && (
                  <div className="mt-4 p-3 rounded-xl bg-teal-50 border border-teal-200 flex flex-wrap items-center justify-between gap-3">
                    <span className="text-xs font-bold text-teal-900">
                      Confirm once food has been handed over at {relatedPickup.ngo_name || 'the NGO'}:
                    </span>
                    <button
                      type="button"
                      onClick={() => markFoodDelivered(relatedPickup.id)}
                      className="px-3.5 py-2 rounded-lg bg-teal-600 text-white text-xs font-bold hover:bg-teal-700 flex items-center gap-1.5"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Mark Food Delivered</span>
                    </button>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* City-Wide Hotel Donation Rankings */}
      <div className="mt-12">
        <HotelRankingsWidget
          title="Pune City Hotel Donation Leaderboard"
          subtitle="Compare your kitchen's rescue metrics with other registered venues across Pune."
        />
      </div>
    </div>
    </AuthGuard>
  );
}
