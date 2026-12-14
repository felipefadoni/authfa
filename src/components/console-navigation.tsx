"use client";

import { useCallback, useEffect, useState } from "react";
import { MenuIcon } from "@/components/icons";

export function ConsoleNavigation({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const [closing, setClosing] = useState(false);
  const closeMenu = useCallback(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setOpen(false);
    } else {
      setClosing(true);
    }
  }, []);

  useEffect(() => {
    if (!closing) return;
    const timeout = window.setTimeout(() => {
      setOpen(false);
      setClosing(false);
    }, 150);
    return () => window.clearTimeout(timeout);
  }, [closing]);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape" && open) closeMenu();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, closeMenu]);

  useEffect(() => {
    if (!open) return;

    const mobile = window.matchMedia("(max-width: 760px)");
    const previousOverflow = document.body.style.overflow;
    function syncScrollLock() {
      document.body.style.overflow = mobile.matches ? "hidden" : previousOverflow;
      if (!mobile.matches) {
        setOpen(false);
        setClosing(false);
      }
    }
    syncScrollLock();
    mobile.addEventListener("change", syncScrollLock);
    return () => {
      document.body.style.overflow = previousOverflow;
      mobile.removeEventListener("change", syncScrollLock);
    };
  }, [open]);

  return (
    <div className="navigation-shell">
      <div className="mobile-bar">
        <span>AuthFa <span>Console</span></span>
        <button
          className="mobile-toggle"
          type="button"
          aria-expanded={open}
          aria-controls="console-navigation"
          onClick={() => {
            if (open) closeMenu();
            else {
              setClosing(false);
              setOpen(true);
            }
          }}
        >
          <MenuIcon />
          {open ? "Fechar" : "Menu"}
        </button>
      </div>
      {open ? (
        <button
          className={`navigation-backdrop${closing ? " is-closing" : ""}`}
          type="button"
          aria-label="Fechar menu"
          tabIndex={-1}
          onClick={closeMenu}
        />
      ) : null}
      <aside
        id="console-navigation"
        className={`side${open ? " is-open" : ""}${closing ? " is-closing" : ""}`}
        onClick={(event) => {
          if (open && event.target instanceof Element && event.target.closest("a")) closeMenu();
        }}
      >
        <div className="mobile-drawer-header">
          <strong>Menu</strong>
          <button className="mobile-toggle" type="button" onClick={closeMenu} aria-label="Fechar menu">
            <span aria-hidden="true">×</span>
            Fechar
          </button>
        </div>
        {children}
      </aside>
    </div>
  );
}
