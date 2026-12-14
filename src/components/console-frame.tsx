import Link from "next/link";
import type { ConsoleContext } from "@/server/console";
import { BellIcon, LogoMark } from "@/components/icons";
import { Sidebar } from "@/components/sidebar";
import { ConsoleNavigation } from "@/components/console-navigation";
import { SideFoot } from "@/components/side-foot";

export function ConsoleFrame({ context, children }: { context: ConsoleContext; children: React.ReactNode }) {
  const { user, realm, realms, stats, alert } = context;

  return (
    <div className="console-shell">
      <a className="skip-link" href="#main-content">Pular para o conteúdo</a>
      <ConsoleNavigation>
        <Link className="brand" href="/">
          <LogoMark />
          <span>AuthFa</span>
        </Link>
        <Sidebar />
        <SideFoot
          name={user.shortName}
          realmName={realm.displayName}
          users={stats.users}
          clients={stats.clients}
          realms={realms}
          currentRealm={realm.name}
          systemAdmin={context.systemAdmin}
        />
      </ConsoleNavigation>

      <div className="main-col">
        <header className="topbar-slim">
          <p>
            <span className="realm-symbol" aria-hidden="true">{realm.displayName.slice(0, 1).toUpperCase()}</span>
            <span className="topbar-context">Console <span aria-hidden="true">/</span> <strong>{realm.displayName}</strong></span>
          </p>
          <Link className="icon-bubble" href="/events" aria-label="Eventos">
            <BellIcon />
            {alert ? <span className="dot" /> : null}
          </Link>
        </header>
        <main id="main-content" className="main-body">
          <div className="page-content">{children}</div>
        </main>
      </div>
    </div>
  );
}
