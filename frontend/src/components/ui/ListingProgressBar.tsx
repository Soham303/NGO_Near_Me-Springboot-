'use client';

import React from 'react';
import { ListingStatus, Pickup } from '@/types';
import { CheckCircle2, Clock, HeartHandshake, Bike, PackageCheck, Truck } from 'lucide-react';

interface ListingProgressBarProps {
  listingStatus: ListingStatus;
  pickup?: Pickup;
}

export function ListingProgressBar({ listingStatus, pickup }: ListingProgressBarProps) {
  let percent = 20;
  let stageLabel = 'Posted — Awaiting NGO Acceptance';
  let barColor = 'bg-blue-600';
  let Icon = Clock;

  if (listingStatus === 'cancelled' || listingStatus === 'expired') {
    percent = 100;
    stageLabel = listingStatus === 'cancelled' ? 'Cancelled' : 'Expired';
    barColor = 'bg-gray-400';
  } else if (!pickup) {
    percent = 20;
    stageLabel = 'Posted — Awaiting NGO Acceptance';
    barColor = 'bg-blue-600';
    Icon = Clock;
  } else if (pickup.status === 'completed' || listingStatus === 'completed') {
    percent = 100;
    stageLabel = 'Food Delivered & Completed';
    barColor = 'bg-emerald-600';
    Icon = CheckCircle2;
  } else if (pickup.status === 'collected') {
    percent = 85;
    stageLabel = 'Food Picked Up — Out for Delivery to NGO';
    barColor = 'bg-teal-600';
    Icon = PackageCheck;
  } else if (pickup.status === 'on_the_way') {
    percent = 65;
    stageLabel =
      pickup.delivery_mode === 'self_delivery'
        ? 'Self-Delivery In Progress (+25 Bonus Pts)'
        : `Volunteer Accepted (${pickup.volunteer_name || 'Assigned'}) — Picking Up`;
    barColor = 'bg-primary';
    Icon = Truck;
  } else if (pickup.delivery_mode === 'volunteer' && !pickup.volunteer_accepted) {
    percent = 50;
    stageLabel = 'Open Request Sent to Volunteers — Waiting for Acceptance';
    barColor = 'bg-amber-500';
    Icon = Bike;
  } else if (pickup.status === 'claimed') {
    percent = 40;
    stageLabel = `Accepted by ${pickup.ngo_name || 'NGO'} — Choose Delivery Method`;
    barColor = 'bg-amber-500';
    Icon = HeartHandshake;
  }

  return (
    <div className="w-full">
      <div className="flex items-center justify-between text-xs mb-1.5 gap-2">
        <span className="font-bold text-neutral-text flex items-center gap-1.5">
          <Icon className="w-3.5 h-3.5 text-primary shrink-0" />
          <span>{stageLabel}</span>
        </span>
        <span className="font-black text-primary text-[11px] shrink-0">{percent}%</span>
      </div>

      <div className="w-full h-2.5 bg-neutral-bg border border-neutral-border rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-500 ${barColor}`}
          style={{ width: `${percent}%` }}
        />
      </div>

      <div className="flex justify-between text-[10px] text-neutral-muted font-medium mt-1">
        <span>Posted</span>
        <span>NGO Accepted</span>
        <span>Dispatched</span>
        <span>Picked Up</span>
        <span>Delivered</span>
      </div>
    </div>
  );
}
