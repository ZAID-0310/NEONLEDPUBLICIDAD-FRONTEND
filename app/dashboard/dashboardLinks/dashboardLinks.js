import {
  Home,
  Users,
  UserRoundPen,
  BookText,
  Mail,
  AlertCircle,
  MessageSquare,
  FileText,
  Settings,
  User,
  Star,
  Package,
  LayoutDashboard,
} from "lucide-react";
import { ROLE_IDS } from '@/lib/constants/roles';

export const dashboardLinks = [
  {
    href: "/dashboard/main",
    title: "Panel Principal",
    icon: Home,
    roleIds: [ROLE_IDS.ADMIN, ROLE_IDS.MARKETING, ROLE_IDS.VENTAS, ROLE_IDS.CLIENTE],
  },

  {
  href: "/dashboard/user-client/main", 
  title: "Mi Panel",
  icon: LayoutDashboard,
  roleIds: [ROLE_IDS.CLIENTE],
  },
  
  {
    href: "/dashboard/empleados",
    title: "Empleados",
    icon: Users,
    roleIds: [ROLE_IDS.ADMIN],
  },
  {
    href: "/dashboard/clientes",
    title: "Clientes",
    icon: UserRoundPen,
    roleIds: [ROLE_IDS.ADMIN, ROLE_IDS.MARKETING, ROLE_IDS.VENTAS],
  },
  {
    href: "/dashboard/productos",
    title: "Productos",
    icon: Package,
    roleIds: [ROLE_IDS.ADMIN],
  },
  {
    href: "/dashboard/propuestas",
    title: "Propuestas",
    icon: BookText,
    roleIds: [ROLE_IDS.ADMIN, ROLE_IDS.MARKETING, ROLE_IDS.VENTAS],
  },
  {
    href: "/dashboard/contactos",
    title: "Mensajes de Contacto",
    icon: Mail,
    roleIds: [ROLE_IDS.ADMIN, ROLE_IDS.MARKETING],
  },
  {
    href: "/dashboard/modales",
    title: "Modales",
    icon: AlertCircle,
    roleIds: [ROLE_IDS.ADMIN, ROLE_IDS.MARKETING],
  },
  {
    href: "/dashboard/reclamaciones",
    title: "Reclamaciones",
    icon: MessageSquare,
    roleIds: [ROLE_IDS.ADMIN, ROLE_IDS.MARKETING, ROLE_IDS.VENTAS],
  },
  {
    href: "/dashboard/blogs",
    title: "Blogs",
    icon: FileText,
    roleIds: [ROLE_IDS.ADMIN, ROLE_IDS.MARKETING],
  },
  {
    href: "/dashboard/testimonios",
    title: "Testimonios",
    icon: Star,
    roleIds: [ROLE_IDS.ADMIN, ROLE_IDS.MARKETING],
  },
  {
    href: "/dashboard/metrics",
    title: "Métricas",
    icon: FileText,
    roleIds: [ROLE_IDS.ADMIN, ROLE_IDS.MARKETING],
  },
  {
    href: "/dashboard/role-permission",
    title: "Roles y Permisos",
    icon: Settings,
    roleIds: [ROLE_IDS.ADMIN],
  },
  {
    href: "/dashboard/whatsapp",
    title: "WhatsApp",
    icon: MessageSquare,
    roleIds: [ROLE_IDS.ADMIN, ROLE_IDS.MARKETING, ROLE_IDS.VENTAS],
  },
  {
    href: "/dashboard/user-client/propuesta",
    title: "Mis Propuestas",
    icon: BookText,
    roleIds: [ROLE_IDS.CLIENTE],
  },
];
