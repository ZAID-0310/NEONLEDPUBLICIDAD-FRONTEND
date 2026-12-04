'use client';
import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { dashboardLinks } from '@/app/dashboard/dashboardLinks/dashboardLinks';
import AuthGuard from './AuthGuard';
import { useAuth } from '@/app/context/AutContext'; // Importamos el contexto

export default function RouteGuard({ children }) {
  const pathname = usePathname();
  const { user, isLoading } = useAuth();
  
  const [allowedRoleIds, setAllowedRoleIds] = useState(undefined);

  useEffect(() => {
    // 🔴 CRÍTICO: Si estamos cargando O si no tenemos usuario, NO calculamos permisos.
    // Devolvemos null para que el renderizado espere.
    if (isLoading || !user || !user.roleId) {
      return; 
    }

    const cleanPath = pathname.length > 1 ? pathname.replace(/\/$/, "") : pathname;
    
    const matchedLink = dashboardLinks.find(link => link.href === cleanPath);
    
    if (matchedLink) {
      if (matchedLink.roleIds && Array.isArray(matchedLink.roleIds)) {
        setAllowedRoleIds(matchedLink.roleIds);
      } else {
        setAllowedRoleIds(null); 
      }
    } else {
      setAllowedRoleIds([]); 
    }
  }, [pathname, user, isLoading]);

  // 🔴 CRÍTICO: Mientras no sepamos los permisos (porque el usuario no ha cargado), 
  // mostramos NADA (o un loader). Esto previene que el AuthGuard corra prematuramente.
  if (allowedRoleIds === undefined) {
    return null; 
  }

  return (
    <AuthGuard requiredRoles={allowedRoleIds}>
      {children}
    </AuthGuard>
  );
}