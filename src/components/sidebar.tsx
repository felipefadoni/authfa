"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { NavIcon } from "@/components/icons";

const items = [
  { href: "/", label: "Visão geral", icon: "home" },
  { href: "/users", label: "Usuários", icon: "users" },
  { href: "/clients", label: "Clientes", icon: "clients" },
  { href: "/roles", label: "Papéis", icon: "roles" },
  { href: "/groups", label: "Grupos", icon: "groups" },
  { href: "/attributes", label: "Campos", icon: "attributes" },
  { href: "/sessions", label: "Sessões", icon: "sessions" },
  { href: "/events", label: "Eventos", icon: "events" },
  { href: "/integrate", label: "Como integrar", icon: "integrate" },
  { href: "/api-docs", label: "API Docs", icon: "api" },
] as const;

function active(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function Sidebar() {
  const pathname = usePathname();

  return (
    <nav className="nav" aria-label="Console">
      {[
        { label: "Workspace", entries: items.slice(0, 1) },
        { label: "Identidade", entries: items.slice(1, 6) },
        { label: "Monitoramento", entries: items.slice(6, 8) },
        { label: "Desenvolvimento", entries: items.slice(8) },
      ].map((group) => (
        <div className="nav-group" key={group.label}>
          <p className="nav-label">{group.label}</p>
          {group.entries.map((item) => (
            <Link key={item.href} href={item.href} className={active(pathname, item.href) ? "active" : undefined} aria-current={active(pathname, item.href) ? "page" : undefined}>
              <NavIcon name={item.icon} />
              {item.label}
            </Link>
          ))}
        </div>
      ))}
    </nav>
  );
}
