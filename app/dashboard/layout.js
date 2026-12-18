"use client";
import Link from "next/link";
import AuthGuard from "./components/AuthGuard";
import SessionExpiryWatcher from "./components/SessionExpiryWatcher";
import { Suspense } from 'react';
import { usePathname } from "next/navigation";
import { useState, useEffect } from "react";
import { DisplayNameContext } from "./components/DisplayNameContext";
import { ROLE_DISPLAY_NAMES } from '@/lib/constants/roles';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "../../components/ui/dialog";
import { Button } from "../../components/ui/button";
import { useAuth } from "@/app/context/AutContext";

import { User, LogOut, Sun, Moon } from "lucide-react";
import { dashboardLinks } from "./dashboardLinks/dashboardLinks";
import Image from "next/image";

export default function RootLayout({ children }) {
  const pathname = usePathname();
  
  // 1. Obtener datos del contexto
  const { logout, user, isLoading } = useAuth();

  const getFirstTwoNames = () => {
    if (!user) return "Usuario";

    let fullName = "";

    // Prioridad A: Si es Cliente, usamos sus campos específicos
    if (user.cliente?.nombre && user.cliente?.apellido) {
      // 'nombre' en tu BD probablemente ya trae "Krizzia Martina" 
      // Pero si viene separado, lo unimos. Si viene junto, lo tomamos tal cual.
      fullName = user.cliente.nombre; 
    } 
    // Prioridad B: Si es Empleado
    else if (user.empleado?.nombre && user.empleado?.apellido) {
      fullName = user.empleado.nombre;
    } 
    // Prioridad C: Fallback al campo general 'name' de Laravel/User
    else if (user.name) {
      fullName = user.name;
    }

    // LIMPIEZA CRÍTICA: Tomar solo las 2 primeras palabras
    if (fullName) {
      const parts = fullName.trim().split(/\s+/); // Divide por espacios múltiples
      
      // Si hay 1 o más partes, toma la primera. Si hay 2 o más, toma la segunda también.
      // Ejemplo: ["Krizzia", "Martina", "Saavedra", "Navarro"] -> "Krizzia Martina"
      if (parts.length >= 2) {
        return `${parts[0]} ${parts[1]}`;
      }
      
      // Si solo hay un nombre (ej: "Juan"), devuélvelo solo.
      return parts[0];
    }

    return "Usuario";
  };

  // 2. Hooks (SIEMPRE van al principio)
  const [displayName, setDisplayName] = useState(getFirstTwoNames());
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [isSidebarOpen, setSidebarOpen] = useState(true);
  const [darkMode, setDarkMode] = useState(false);
  const [logoutDialogOpen, setLogoutDialogOpen] = useState(false);

  // 3. Efectos
  useEffect(() => {
    if (user) {
      const newName = getFirstTwoNames();
      if (newName !== displayName) {
        setDisplayName(newName);
      }
    }
  }, [user]);

  // Efecto para el tema
  useEffect(() => {
    const savedMode = localStorage.getItem("darkMode") === "true";
    setDarkMode(savedMode);
    document.documentElement.classList.toggle("dark", savedMode);
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", darkMode);
    localStorage.setItem("darkMode", darkMode.toString());
  }, [darkMode]);

  // 4. Lógica y Funciones
  const toggleDarkMode = () => setDarkMode((prev) => !prev);
  
  const handleLogout = async () => {
    setIsLoggingOut(true);
    try { await logout(); } 
    finally { setIsLoggingOut(false); }
  };

  // Variables derivadas (seguras porque ya pasamos los hooks)
  const currentRoleId = user?.roleId;
  const displayRoleName = ROLE_DISPLAY_NAMES[currentRoleId] || user?.rol?.nombre || "Usuario";

  const getSectionName = () => {
    const normalizedPathname = pathname.length > 1 ? pathname.replace(/\/$/, "") : pathname;
    const matchedLink = dashboardLinks.find(link => link.href === normalizedPathname);
    if (matchedLink) return matchedLink.title;
    if (normalizedPathname === "/dashboard/main") return "Panel Principal";
    if (normalizedPathname === "/dashboard/unauthorized") return "Acceso Denegado";
    const section = normalizedPathname.slice(normalizedPathname.indexOf("/", 1) + 1);
    return section.charAt(0).toUpperCase() + section.slice(1).replace(/-/g, " ");
  };

  const shouldShowLink = (link) => {
    if (!user || !currentRoleId) return false;
    if (!link.roleIds || !Array.isArray(link.roleIds) || link.roleIds.length === 0) return true;
    return link.roleIds.includes(currentRoleId);
  };

  

  // 5. Renderizado Principal
  return (
    <AuthGuard>
      <SessionExpiryWatcher />
      <Suspense 
        fallback={
          <div className="flex h-screen w-full items-center justify-center bg-gray-50 dark:bg-gray-900">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-purple-600"></div>
          </div>
        }
      >
    <DisplayNameContext.Provider
      value={{ displayName, updateDisplayName: setDisplayName }}
    >
      <div className="flex h-screen bg-gray-50 dark:bg-gray-900">
        {/* Sidebar */}
        <aside
          onMouseEnter={() => setSidebarOpen(true)}
          onMouseLeave={() => setSidebarOpen(false)}
          className={`${
            isSidebarOpen ? "w-64" : "w-20"
          } transition-all duration-300 fixed inset-y-0 left-0 z-50 flex flex-col bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 shadow-lg`}
        >
          {/* Logo and brand */}
          <div className="flex items-center justify-center h-16 px-4 border-b border-gray-200 dark:border-gray-700">
            <Link href="/" className="flex items-center overflow-hidden">
              <Image
                src="/dashboard/main-icon.svg"
                alt="Logo"
                className="h-8 w-8 flex-shrink-0 dark:invert"
                width={200}
                height={300}
              />
              <span
                className={`ml-2 text-lg font-semibold text-blue-primary dark:text-white whitespace-nowrap transition-all duration-300 ${
                  isSidebarOpen
                    ? "opacity-100 max-w-xs"
                    : "opacity-0 max-w-0 ml-0"
                }`}
              >
                Neon Led Publicidad
              </span>
            </Link>
          </div>

          {/* Navigation */}
          <nav className="sidebar-scroll flex-1 overflow-y-auto py-4 px-3">
            <ul className="space-y-1 whitespace-nowrap">
              {dashboardLinks.map((link) => {
                if (!shouldShowLink(link)) return null;
                const Icon = link.icon;
                return (
                  <NavLink
                    key={link.href + link.title}
                    href={link.href}
                    title={link.title}
                    icon={<Icon className="h-5 w-5" />}
                    isCollapsed={!isSidebarOpen}
                    isActive={pathname.includes(link.href)}
                  />
                );
              })}
            </ul>
          </nav>

          {/* User profile and dark mode toggle */}
          <div className="p-4 border-t border-gray-200 dark:border-gray-700">
            {isSidebarOpen ? (
              <div className="flex flex-col space-y-3">
                <div className="flex items-center space-x-3">
                  <div className="flex-shrink-0">
                    <div className="h-10 w-10 rounded-full bg-blue-primary flex items-center justify-center text-white">
                      <User className="h-5 w-5" />
                    </div>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                      {displayName}
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
                      {displayRoleName}
                    </p>
                  </div>
                </div>

                <button
                  onClick={() => setLogoutDialogOpen(true)}
                  disabled={isLoggingOut}
                  className="btn-safe flex w-full items-center justify-center gap-2 px-3 py-2 text-sm font-medium rounded-md text-white bg-blue-primary hover:bg-blue-dark transition-colors disabled:opacity-70 whitespace-nowrap"
                  type="button"
                >
                  {isLoggingOut ? (
                    <>
                      <svg
                        className="animate-spin h-4 w-4 flex-shrink-0 text-white"
                        xmlns="http://www.w3.org/2000/svg"
                        fill="none"
                        viewBox="0 0 24 24"
                      >
                        <circle
                          className="opacity-25"
                          cx="12"
                          cy="12"
                          r="10"
                          stroke="currentColor"
                          strokeWidth="4"
                        ></circle>
                        <path
                          className="opacity-75"
                          fill="currentColor"
                          d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                        ></path>
                      </svg>
                      <span>Saliendo...</span>
                    </>
                  ) : (
                    <>
                      <LogOut className="h-4 w-4 flex-shrink-0" />
                      <span>Cerrar sesión</span>
                    </>
                  )}
                </button>

                <button
                  onClick={toggleDarkMode}
                  className="btn-ghost-safe flex w-full items-center gap-3 px-2 py-1 text-sm font-medium rounded-md text-gray-700 dark:text-gray-300 whitespace-nowrap"
                  type="button"
                  role="switch"
                  aria-checked={darkMode}
                >
                  <span
                    className={`relative inline-flex h-7 w-12 flex-shrink-0 items-center rounded-full transition-colors ${
                      darkMode ? "bg-blue-primary" : "bg-gray-200"
                    }`}
                  >
                    <span
                      className={`absolute left-1 flex h-5 w-5 items-center justify-center rounded-full bg-white shadow transition-transform ${
                        darkMode ? "translate-x-5" : "translate-x-0"
                      }`}
                    >
                      {darkMode ? (
                        <Moon className="h-3 w-3 text-gray-700" />
                      ) : (
                        <Sun className="h-3 w-3 text-gray-700" />
                      )}
                    </span>
                  </span>
                  <span>Dark Mode</span>
                </button>
              </div>
            ) : (
              <div className="flex flex-col items-center space-y-4">
                <div className="h-10 w-10 rounded-full bg-blue-primary flex items-center justify-center text-white">
                  <User className="h-5 w-5" />
                </div>

                <button
                  onClick={toggleDarkMode}
                  className="btn-ghost-safe p-2 rounded-md"
                  type="button"
                >
                  {darkMode ? (
                    <Sun className="h-5 w-5" />
                  ) : (
                    <Moon className="h-5 w-5" />
                  )}
                </button>

                <button
                  onClick={() => setLogoutDialogOpen(true)}
                  disabled={isLoggingOut}
                  className="btn-safe p-2 rounded-md text-white bg-blue-primary hover:bg-blue-dark transition-colors disabled:opacity-70"
                  type="button"
                >
                  {isLoggingOut ? (
                    <svg
                      className="animate-spin h-5 w-5"
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 24 24"
                    >
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                      ></circle>
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                      ></path>
                    </svg>
                  ) : (
                    <LogOut className="h-5 w-5" />
                  )}
                </button>
              </div>
            )}
          </div>
        </aside>

            <div className={`flex flex-col flex-1 min-w-0 ${isSidebarOpen ? "ml-20 lg:ml-64" : "ml-20"} transition-all duration-300`}>
              <header className="z-10 h-16 flex items-center justify-between px-6 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 shadow-sm">
                <h1 className="text-xl font-semibold text-gray-800 dark:text-white">{getSectionName()}</h1>
              </header>
              <main className="main-scroll flex-1 overflow-y-auto overflow-x-hidden bg-gray-50 dark:bg-gray-900 p-0">
                {children}
              </main>
            </div>
          </div>
          
          {/* Modal Logout */}
          <Dialog open={logoutDialogOpen} onOpenChange={setLogoutDialogOpen}>
            <DialogContent>
              <DialogHeader className="items-center text-center">
                <div className="flex justify-center mb-3">
                  <div className="flex items-center justify-center w-14 h-14 rounded-full bg-red-100">
                    <LogOut className="w-7 h-7 text-red-600" />
                  </div>
                </div>
                <DialogTitle>¿Estás seguro de que deseas cerrar sesión?</DialogTitle>
                <DialogDescription>Tendrás que volver a iniciar sesión para acceder al panel.</DialogDescription>
              </DialogHeader>
              <DialogFooter className="flex-col gap-2 sm:flex-row sm:justify-center sm:gap-0">
                <Button variant="outline" onClick={() => setLogoutDialogOpen(false)} className="w-full sm:w-auto">Cancelar</Button>
                <Button variant="destructive" onClick={() => { setLogoutDialogOpen(false); handleLogout(); }} className="w-full sm:w-auto">Cerrar sesión</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>

        </DisplayNameContext.Provider>
      </Suspense>
    </AuthGuard>
  );
}

function NavLink({ href, title, icon, isActive, isCollapsed }) {
  return (
    <li>
      <Link
        href={href}
        className={`btn-safe flex items-center ${
          isCollapsed ? "justify-center" : "justify-start"
        } p-2 rounded-lg transition-colors ${
          isActive
            ? "bg-blue-primary text-white"
            : "text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
        }`}
      >
        <span className={`${isActive ? "text-white" : "text-blue-primary dark:text-gray-300"}`}>
          {icon}
        </span>
        {!isCollapsed && <span className="ml-3">{title}</span>}
      </Link>
    </li>
  );
}
