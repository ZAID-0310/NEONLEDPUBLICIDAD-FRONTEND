'use client';

import AuthGuard from './AuthGuard';
import { ROLE_IDS } from '@/lib/constants/roles';

export default function AdminGuard({ children }) {
  return (
    <AuthGuard requiredRoles={[ROLE_IDS.ADMIN]}>
      {children}
    </AuthGuard>
  );
}