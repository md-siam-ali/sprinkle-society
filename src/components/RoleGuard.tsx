import React from 'react';
import { Navigate } from 'react-router-dom';
import { UserRole } from '../types';
import { useStore } from '../context/StoreContext';

interface RoleGuardProps {
  allowedRole: UserRole;
  children: React.ReactNode;
}

export const RoleGuard: React.FC<RoleGuardProps> = ({ allowedRole, children }) => {
  const { currentUser } = useStore();

  if (!currentUser) {
    return <Navigate to="/login" replace />;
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
