'use client';

import React, { useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useFoodRescue } from '@/lib/store';
import { UserRole } from '@/types';
import { Lock, Loader2, LogIn } from 'lucide-react';

interface AuthGuardProps {
  children: React.ReactNode;
  allowedRoles?: UserRole[];
}

export function AuthGuard({ children, allowedRoles }: AuthGuardProps) {
  const router = useRouter();
  const { isAuthenticated, isLoadingAuth, currentUser } = useFoodRescue();

  const hasRoleAccess =
    !allowedRoles || allowedRoles.length === 0 || allowedRoles.includes(currentUser.role);
  const isAuthorized = isAuthenticated && hasRoleAccess;

  useEffect(() => {
    if (!isLoadingAuth && !isAuthorized) {
      router.replace('/auth');
    }
  }, [isLoadingAuth, isAuthorized, router]);

  if (isLoadingAuth) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-3 text-neutral-muted">
        <Loader2 className="w-7 h-7 animate-spin text-primary" />
        <p className="text-xs font-bold">Checking authentication session...</p>
      </div>
    );
  }

  if (!isAuthorized) {
    return (
      <div className="max-w-md mx-auto px-4 py-16 text-center">
        <div className="bg-white rounded-card border border-neutral-border p-8 shadow-card">
          <div className="w-12 h-12 rounded-full bg-primary-light text-primary flex items-center justify-center mx-auto mb-4">
            <Lock className="w-6 h-6" />
          </div>
          <h2 className="text-lg font-black text-neutral-text">
            {!isAuthenticated ? 'Sign In Required' : 'Role Access Restricted'}
          </h2>
          <p className="text-xs text-neutral-muted mt-2 mb-6 leading-relaxed">
            {!isAuthenticated
              ? 'Please sign in to access this page and perform food rescue actions.'
              : `Your current role (${currentUser.role.toUpperCase()}) does not have access to this section. Please sign in with the appropriate account.`}
          </p>
          <Link
            href="/auth"
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-primary text-white text-xs font-bold hover:bg-primary-hover shadow-soft transition-all"
          >
            <LogIn className="w-4 h-4" />
            <span>Go to Sign In</span>
          </Link>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
