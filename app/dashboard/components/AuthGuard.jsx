'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/app/context/AutContext'; 

export default function AuthGuard({ children, requiredRoles = null }) {
  const router = useRouter();
  const { user, isAuthenticated, isLoading } = useAuth();
  const [canRender, setCanRender] = useState(false);

  useEffect(() => {
    let isMounted = true;

    const checkAccess = async () => {
      if (isLoading) return;

       if (!isAuthenticated || !user) {
        if (isMounted) router.replace('/login');
        return;
      }

     
      if (requiredRoles) {
        const allowedIds = Array.isArray(requiredRoles) 
          ? requiredRoles 
          : [requiredRoles];

          const currentUserRoleId = user?.roleId;

          if (!currentUserRoleId) {
           if (isMounted) router.replace('/dashboard/unauthorized');
           return;
        }

        const hasRequiredRole = allowedIds.includes(currentUserRoleId);

        if (!hasRequiredRole) {
          if (isMounted) {
            router.replace('/dashboard/unauthorized');
          }
          return;
        }
      }

      if (isMounted) setCanRender(true);
    };

    checkAccess();

    return () => { isMounted = false; };
  }, [isLoading, isAuthenticated, user, requiredRoles, router]);

  if (isLoading || !canRender) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-gray-50 dark:bg-gray-900">
        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-purple-600"></div>
      </div>
    );
  }

  return <>{children}</>;
}