'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { Role } from '@/types';

interface ProtectedRouteProps {
  children: React.ReactNode;
  requiredRole?: Role;
  allowedRoles?: Role[];
}

export default function ProtectedRoute({ children, requiredRole, allowedRoles }: ProtectedRouteProps) {
  const { user, isLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading && !user) {
      router.push('/login');
      return;
    }

    if (!isLoading && user) {
      // Check if user has required role
      if (requiredRole && user.role !== requiredRole) {
        router.push('/unauthorized');
        return;
      }

      // Check if user has one of the allowed roles
      if (allowedRoles && !allowedRoles.includes(user.role)) {
        router.push('/unauthorized');
        return;
      }

      // Role-based redirects after successful login
      if (user.role === 'ENTREPRISE') {
        // Entreprise users should only access their own data
        // Redirect to a specific dashboard for entreprises
        if (window.location.pathname === '/') {
          router.push('/entreprise/dashboard');
        }
      } else if (user.role === 'AGENT_FISCAL') {
        // Agent fiscal users should focus on reports and validations
        // They can access most pages but with limited permissions
        if (window.location.pathname === '/') {
          router.push('/agent/dashboard');
        }
      }
      // ADMIN_FISCAL can access everything, no redirect needed
    }
  }, [user, isLoading, requiredRole, allowedRoles, router]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  if (requiredRole && user.role !== requiredRole) {
    return null;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return null;
  }

  return <>{children}</>;
}
