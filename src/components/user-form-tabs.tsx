"use client";

import { useState } from "react";

export function UserFormTabs({
  registration,
  fields,
}: {
  registration: React.ReactNode;
  fields: React.ReactNode;
}) {
  const [tab, setTab] = useState<"registration" | "fields">("registration");

  return (
    <div className="user-form">
      <div className="user-tabs" role="tablist" aria-label="Cadastro do usuário">
        <button
          type="button"
          role="tab"
          id="user-tab-registration"
          aria-selected={tab === "registration"}
          aria-controls="user-panel-registration"
          className={tab === "registration" ? "active" : undefined}
          onClick={() => setTab("registration")}
        >
          Cadastro
        </button>
        <button
          type="button"
          role="tab"
          id="user-tab-fields"
          aria-selected={tab === "fields"}
          aria-controls="user-panel-fields"
          className={tab === "fields" ? "active" : undefined}
          onClick={() => setTab("fields")}
        >
          Campos
        </button>
      </div>
      <div
        className="user-panel"
        role="tabpanel"
        id="user-panel-registration"
        aria-labelledby="user-tab-registration"
        hidden={tab !== "registration"}
      >
        {registration}
      </div>
      <div className="user-panel" role="tabpanel" id="user-panel-fields" aria-labelledby="user-tab-fields" hidden={tab !== "fields"}>
        {fields}
      </div>
    </div>
  );
}
