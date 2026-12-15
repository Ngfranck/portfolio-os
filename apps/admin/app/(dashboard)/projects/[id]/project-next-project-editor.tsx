"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { clearProjectManualNextProject, getProjectNextProjectSettings, setProjectManualNextProject } from "./actions";

type Candidate = { id: string; title: string; slug: string; status: string };

type Settings = {
  manualNextProjectId: string | null;
  manualNextProject: Candidate | null;
  candidates: Candidate[];
};

const selectClass = "mt-2 min-h-10 w-full rounded-xl border border-[#d8d8d4] bg-white px-3 py-2 text-sm text-[#111] outline-none focus:border-[#777]";

function statusLabel(status: string) {
  if (status === "PUBLISHED") return "Publié";
  if (status === "DRAFT") return "Brouillon";
  if (status === "ARCHIVED") return "Archivé";
  return status;
}

export function ProjectNextProjectEditor({ projectId }: { projectId: string }) {
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [settings, setSettings] = useState<Settings | null>(null);
  const [selectedId, setSelectedId] = useState("");
  const [busyKey, setBusyKey] = useState<string | null>(null);
  const [message, setMessage] = useState<{ kind: "success" | "error"; text: string } | null>(null);
  const busyRef = useRef(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const result = await getProjectNextProjectSettings(projectId);
      if (!result.success) {
        setLoadError(true);
        setMessage({ kind: "error", text: result.error });
        return;
      }
      setSettings({
        manualNextProjectId: result.manualNextProjectId ?? null,
        manualNextProject: result.manualNextProject ?? null,
        candidates: result.candidates,
      });
      setSelectedId(result.manualNextProjectId ?? "");
      setLoadError(false);
      setMessage(null);
    } catch (error) {
      console.error("Erreur de chargement du projet suivant :", error);
      setLoadError(true);
      setMessage({ kind: "error", text: "Le chargement de la configuration a échoué. Réessayez." });
    } finally {
      setLoading(false);
    }
  }, [projectId]);

  useEffect(() => {
    const timer = window.setTimeout(() => { void load(); }, 0);
    return () => window.clearTimeout(timer);
  }, [load]);

  const saveManual = async () => {
    if (busyRef.current) return;
    if (!selectedId) {
      setMessage({ kind: "error", text: "Sélectionnez un projet avant d'enregistrer." });
      return;
    }
    if (settings?.manualNextProjectId === selectedId) {
      setMessage({ kind: "success", text: "Ce projet est déjà défini comme projet suivant." });
      return;
    }
    busyRef.current = true;
    setBusyKey("save");
    setMessage(null);
    try {
      const result = await setProjectManualNextProject(projectId, selectedId);
      if (!result.success) { setMessage({ kind: "error", text: result.error }); return; }
      await load();
      setMessage({ kind: "success", text: "Projet suivant manuel enregistré." });
    } catch (error) {
      console.error("Erreur d'enregistrement du projet suivant :", error);
      setMessage({ kind: "error", text: "L'enregistrement a échoué. Réessayez." });
    } finally {
      busyRef.current = false;
      setBusyKey(null);
    }
  };

  const resetAuto = async () => {
    if (busyRef.current) return;
    if (!window.confirm("Revenir au mode automatique pour le projet suivant ?")) return;
    busyRef.current = true;
    setBusyKey("reset");
    setMessage(null);
    try {
      const result = await clearProjectManualNextProject(projectId);
      if (!result.success) { setMessage({ kind: "error", text: result.error }); return; }
      await load();
      setMessage({ kind: "success", text: "Mode automatique rétabli." });
    } catch (error) {
      console.error("Erreur de réinitialisation du projet suivant :", error);
      setMessage({ kind: "error", text: "La réinitialisation a échoué. Réessayez." });
    } finally {
      busyRef.current = false;
      setBusyKey(null);
    }
  };

  const manual = settings?.manualNextProject ?? null;
  const mode = manual ? "Manuel" : "Automatique";

  return (
    <section className="rounded-2xl border border-[#e5e5e2] bg-white p-5 sm:p-6 lg:p-7" aria-labelledby="project-next-project-heading">
      <div className="mb-6">
        <p className="mb-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#999]">Case Study</p>
        <h2 id="project-next-project-heading" className="text-lg font-semibold tracking-[-0.025em] text-[#111]">Projet suivant</h2>
        <p className="mt-1 max-w-2xl text-sm leading-5 text-[#999]">Définissez manuellement le projet suivant ou revenez au mode automatique.</p>
      </div>

      {message && <div className={`mb-5 rounded-xl border px-4 py-3 text-sm ${message.kind === "error" ? "border-red-200 bg-red-50 text-red-700" : "border-[#d8e7db] bg-[#f2f8f3] text-[#315f3e]"}`} role={message.kind === "error" ? "alert" : "status"}><p>{message.text}</p>{loadError && <button type="button" onClick={() => void load()} disabled={loading} className="mt-2 font-medium underline disabled:opacity-50">{loading ? "Chargement..." : "Réessayer le chargement"}</button>}</div>}

      {loading ? <p className="py-8 text-center text-sm text-[#777]" role="status">Chargement de la configuration...</p> : loadError ? null : (
        <div className="space-y-5">
          <div className="rounded-xl border border-[#e5e5e2] bg-[#fafaf9] p-4">
            <p className="text-xs font-semibold uppercase tracking-[0.1em] text-[#999]">Mode actuel</p>
            <p className="mt-2 text-sm font-medium text-[#111]">{mode}</p>
            <p className="mt-1 text-sm text-[#666]">
              {manual
                ? <>Projet sélectionné : <span className="font-medium text-[#111]">{manual.title}</span> <span className="text-[#888]">({manual.slug} · {statusLabel(manual.status)})</span></>
                : "Aucun projet manuel sélectionné. Le comportement automatique actuel du site s'applique (aucun service de sélection automatique DB dédié détecté côté public)."}
            </p>
          </div>

          <label className="block text-sm font-medium text-[#222]">Projet suivant manuel
            <select value={selectedId} onChange={(e) => setSelectedId(e.target.value)} className={selectClass} disabled={busyKey !== null || (settings?.candidates.length ?? 0) === 0}>
              <option value="">— Sélectionner un projet —</option>
              {(settings?.candidates ?? []).map((candidate) => (
                <option key={candidate.id} value={candidate.id}>
                  {candidate.title} ({candidate.slug} · {statusLabel(candidate.status)})
                </option>
              ))}
            </select>
          </label>

          {(settings?.candidates.length ?? 0) === 0 && (
            <p className="rounded-xl border border-dashed border-[#d8d8d4] px-4 py-3 text-sm text-[#666]">Aucun autre projet disponible pour la sélection.</p>
          )}

          <p className="text-xs leading-5 text-[#888]">Le projet courant est exclu. La visibilité et la position de la section restent pilotées par les réglages Case Study.</p>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              {settings?.manualNextProjectId && (
                <button type="button" onClick={() => void resetAuto()} disabled={busyKey !== null} className="min-h-10 rounded-xl border border-[#d8d8d4] px-4 text-sm font-medium text-[#222] hover:bg-[#fafaf9] disabled:opacity-50">
                  {busyKey === "reset" ? "Réinitialisation..." : "Revenir au mode automatique"}
                </button>
              )}
            </div>
            <button type="button" onClick={() => void saveManual()} disabled={busyKey !== null || !selectedId} className="min-h-10 rounded-xl bg-[#111] px-4 text-sm font-medium text-white hover:bg-[#333] disabled:opacity-50">
              {busyKey === "save" ? "Enregistrement..." : "Définir le projet suivant"}
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
