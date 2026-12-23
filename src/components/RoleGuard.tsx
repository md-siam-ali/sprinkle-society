import React, { useEffect } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { UserRole } from '../types';
import { useStore } from '../context/StoreContext';

interface RoleGuardProps {
  allowedRole: UserRole;
  children: React.ReactNode;
}

export const RoleGuard: React.FC<RoleGuardProps> = ({ allowedRole, children }) => {
  const { currentUser, showToast } = useStore();
  const location = useLocation();

  const isUnauthorizedRole = Boolean(currentUser && currentUser.role !== allowedRole);

  useEffect(() => {
    if (isUnauthorizedRole) {
      showToast('Access restricted: you do not have permission to view that portal.', 'error');
    }
  }, [isUnauthorizedRole, showToast]);

  if (!currentUser) {
    const redirectTarget = encodeURIComponent(location.pathname + location.search);
    return <Navigate to={`/login?redirect=${redirectTarget}&portal=${allowedRole}`} replace />;
  }

  if (currentUser.role !== allowedRole) {
    const homeForRole =
      currentUser.role === 'admin'
        ? '/admin'
        : currentUser.role === 'seller'
          ? '/seller'
          : '/account';
    return <Navigate to={homeForRole} replace />;
  }

  return <>{children}</>;
};
