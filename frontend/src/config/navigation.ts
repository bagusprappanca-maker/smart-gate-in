import {
  LayoutDashboard,
  Ticket,
  ScanLine,
  Webhook,
  Camera,
} from "lucide-react";

export const navigationItems = [
  {
    title: "Dashboard",
    href: "/dashboard",
    icon: LayoutDashboard,
  },
  {
    title: "Ticket Management",
    href: "/tickets",
    icon: Ticket,
  },
  {
    title: "Gate Scanner",
    href: "/scanner",
    icon: ScanLine,
  },
  {
    title: "Integration Logs",
    href: "/integrations",
    icon: Webhook,
  },
  {
    title: "CCTV Monitoring",
    href: "/captures",
    icon: Camera,
  },
];