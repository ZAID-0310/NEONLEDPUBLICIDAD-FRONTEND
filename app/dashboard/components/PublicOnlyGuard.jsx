'use client';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/app/context/AutContext';

export default function PublicOnlyGuard({ children, redirectTo }) {
  const router = useRouter();
  const { isAuthenticated, isLoading, user } = useAuth(); // Se usa el rol al redirigir una sesión existente.
  const authenticatedRedirect =
    redirectTo ||
    (user?.rol?.toLowerCase() === 'cliente'
      ? '/dashboard/user-client/main' // Si ya inició sesión como cliente, llevarlo a su panel.
      : '/dashboard/main'); // Mantiene el destino habitual para otros roles.

  useEffect(() => {
    if (isLoading) return;
    if (isAuthenticated) {
      router.replace(authenticatedRedirect); // Respeta el panel correspondiente al usuario autenticado.
    }
  }, [isLoading, isAuthenticated, router, authenticatedRedirect]);

  if (isLoading) {
    return (
      <div className="flex h-screen w-full items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-t-2 border-b-2 border-purple-500"></div>
      </div>
    );
  }

  if (isAuthenticated) return null;
  return <>{children}</>;
}