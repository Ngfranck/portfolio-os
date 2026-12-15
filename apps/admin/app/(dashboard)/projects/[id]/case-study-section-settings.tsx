"use client";

import { useRef, useState } from "react";
import {
  initializeProjectSectionSettings,
  saveProjectSectionSettings,
} from "./actions";
import { CASE_STUDY_SECTION_LABELS } from "./case-study-section-config";
import type { CaseStudySectionSetting } from "./case-study-section-config";

export function CaseStudySectionSettings({
  projectId,
  settings,
  schemaReady,
  initialized,
  onSettingsChange,
  onInitialized,
}: {
  projectId: string;
  settings: CaseStudySectionSetting[];
  schemaReady: boolean;
  initialized: boolean;
  onSettingsChange: (settings: CaseStudySectionSetting[]) => void;
  onInitialized: (initialized: boolean) => void;
}) {
  const rows = settings;
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ kind: "success" | "error"; text: string } | null>(null);
  const busyRef = useRef(false);

  const changeRows = (next: CaseStudySectionSetting[]) => {
    const normalized = next.map((row, sortOrder) => ({ ...row, sortOrder }));
    onSettingsChange(normalized);
  };

  const move = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= rows.length) return;
    const next = [...rows];
    [next[index], next[target]] = [next[target], next[index]];
    changeRows(next);
  };

  const save = async () => {
    if (busyRef.current || busy || !schemaReady || projectId === "new") return;
    busyRef.current = true;
    setBusy(true);
    setMessage(null);
    try {
      const result = await saveProjectSectionSettings(projectId, rows.map(({ key, visible }) => ({ key, visible })));
      if (result.success) {
        onInitialized(true);
        setMessage({ kind: "success", text: "Ordre et visibilité enregistrés." });
      } else {
        setMessage({ kind: "error", text: result.error || "Impossible d’enregistrer les sections. Réessayez." });
      }
    } catch (error) {
      console.error("Erreur réseau pendant la sauvegarde des sections :", error);
      setMessage({ kind: "error", text: "La sauvegarde des sections a échoué. Vérifiez votre connexion puis réessayez." });
    } finally {
      busyRef.current = false;
      setBusy(false);
    }
  };

  const initialize = async () => {
    if (busyRef.current || busy || !schemaReady || projectId === "new") return;
    busyRef.current = true;
    setBusy(true);
    setMessage(null);
    try {
      const result = await initializeProjectSectionSettings(projectId);
      if (result.success) {
        changeRows(result.sections.map((section, sortOrder) => ({ ...section, sortOrder })));
        onInitialized(true);
        setMessage({ kind: "success", text: "Les 13 sections sont initialisées. Vos choix existants ont été conservés." });
      } else {
        setMessage({ kind: "error", text: result.error || "Impossible d’initialiser les sections. Réessayez." });
      }
    } catch (error) {
      console.error("Erreur réseau pendant l’initialisation des sections :", error);
      setMessage({ kind: "error", text: "L’initialisation des sections a échoué. Vérifiez votre connexion puis réessayez." });
    } finally {
      busyRef.current = false;
      setBusy(false);
    }
  };

  return (
    <section className="rounded-2xl border border-[#e5e5e2] bg-white p-5 sm:p-6 lg:p-7">
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h2 className="text-lg font-semibold tracking-[-0.025em] text-[#111]">Sections Case Study</h2>
          <p className="mt-1 max-w-2xl text-sm leading-5 text-[#777]">Choisissez les sections visibles et leur ordre éditorial. Le contenu reste indépendant de ces réglages.</p>
        </div>
        {projectId !== "new" && !initialized && (
          <button type="button" disabled={busy || !schemaReady} onClick={initialize} className="min-h-10 rounded-xl border border-[#d8d8d4] px-3 text-sm font-medium text-[#111] hover:bg-[#fafaf9] disabled:opacity-50">
            Initialiser les 13 sections
          </button>
        )}
      </div>

      {!schemaReady && <p role="status" className="mb-4 rounded-xl bg-[#fafaf9] p-3 text-sm text-[#777]">Les configurations éditoriales seront disponibles après la migration du schéma Case Study. Les projets historiques restent consultables et modifiables.</p>}
      {projectId === "new" && <p className="mb-4 text-sm text-[#777]">Créez d’abord le projet pour configurer ses sections.</p>}
      <ol className="space-y-2">
        {rows.map((row, index) => (
          <li key={row.key} className="flex min-h-12 items-center gap-2 rounded-xl border border-[#ececea] bg-[#fafaf9] p-2 sm:gap-3 sm:px-3">
            <span className="w-7 shrink-0 text-center text-xs font-semibold tabular-nums text-[#999]">{String(index + 1).padStart(2, "0")}</span>
            <span className="min-w-0 flex-1 text-sm font-medium text-[#222]">{CASE_STUDY_SECTION_LABELS[row.key]}</span>
            <button type="button" aria-label={`Monter ${CASE_STUDY_SECTION_LABELS[row.key]}`} disabled={busy || index === 0} onClick={() => move(index, -1)} className="h-9 rounded-lg px-2 text-sm text-[#555] hover:bg-white disabled:opacity-30">Monter</button>
            <button type="button" aria-label={`Descendre ${CASE_STUDY_SECTION_LABELS[row.key]}`} disabled={busy || index === rows.length - 1} onClick={() => move(index, 1)} className="h-9 rounded-lg px-2 text-sm text-[#555] hover:bg-white disabled:opacity-30">Descendre</button>
            <label className="flex shrink-0 items-center gap-2 text-xs font-medium text-[#555]">
              <span className="hidden sm:inline">Visible</span>
              <input type="checkbox" checked={row.visible} disabled={busy || !schemaReady || projectId === "new"} onChange={(event) => changeRows(rows.map((item) => item.key === row.key ? { ...item, visible: event.target.checked } : item))} className="h-4 w-4 accent-[#E30613]" />
            </label>
          </li>
        ))}
      </ol>
      {rows.length > 0 && projectId !== "new" && (
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <button type="button" disabled={busy || !schemaReady} onClick={save} className="min-h-11 rounded-xl bg-[#111] px-4 text-sm font-medium text-white hover:bg-[#333] disabled:opacity-50">{busy ? "Enregistrement…" : "Enregistrer les sections"}</button>
          {message && <p role={message.kind === "error" ? "alert" : "status"} className={`text-sm ${message.kind === "error" ? "text-red-700" : "text-[#666]"}`}>{message.text}</p>}
        </div>
      )}
    </section>
  );
}
