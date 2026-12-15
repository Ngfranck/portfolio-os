"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { deleteProjectCta, getProjectCta, saveProjectCta } from "./actions";

const inputClass = "mt-2 min-h-10 w-full rounded-xl border border-[#d8d8d4] bg-white px-3 py-2 text-sm text-[#111] outline-none focus:border-[#777]";
const textareaClass = `${inputClass} min-h-28 resize-y leading-6`;

type CtaForm = {
  eyebrow: string;
  title: string;
  titleAccent: string;
  description: string;
  primaryLabel: string;
  primaryHref: string;
  secondaryLabel: string;
  secondaryHref: string;
};

const empty: CtaForm = {
  eyebrow: "",
  title: "",
  titleAccent: "",
  description: "",
  primaryLabel: "",
  primaryHref: "",
  secondaryLabel: "",
  secondaryHref: "",
};

export function ProjectCtaEditor({ projectId }: { projectId: string }) {
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [ctaId, setCtaId] = useState<string | null>(null);
  const [form, setForm] = useState<CtaForm>(empty);
  const [busyKey, setBusyKey] = useState<string | null>(null);
  const [message, setMessage] = useState<{ kind: "success" | "error"; text: string } | null>(null);
  const busyRef = useRef(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const result = await getProjectCta(projectId);
      if (!result.success) {
        setLoadError(true);
        setMessage({ kind: "error", text: result.error });
        return;
      }
      const cta = result.cta;
      setCtaId(cta?.id ?? null);
      setForm(cta ? {
        eyebrow: cta.eyebrow ?? "",
        title: cta.title ?? "",
        titleAccent: cta.titleAccent ?? "",
        description: cta.description ?? "",
        primaryLabel: cta.primaryLabel ?? "",
        primaryHref: cta.primaryHref ?? "",
        secondaryLabel: cta.secondaryLabel ?? "",
        secondaryHref: cta.secondaryHref ?? "",
      } : empty);
      setLoadError(false);
      setMessage(null);
    } catch (error) {
      console.error("Erreur de chargement du CTA :", error);
      setLoadError(true);
      setMessage({ kind: "error", text: "Le chargement du CTA a échoué. Réessayez." });
    } finally {
      setLoading(false);
    }
  }, [projectId]);

  useEffect(() => {
    const timer = window.setTimeout(() => { void load(); }, 0);
    return () => window.clearTimeout(timer);
  }, [load]);

  const setField = (key: keyof CtaForm, value: string) => setForm((current) => ({ ...current, [key]: value }));

  const save = async () => {
    if (busyRef.current) return;
    const required: Array<keyof CtaForm> = ["eyebrow", "title", "titleAccent", "description", "primaryLabel", "secondaryLabel"];
    if (required.some((key) => !form[key].trim())) {
      setMessage({ kind: "error", text: "Renseignez tous les champs obligatoires du CTA." });
      return;
    }
    busyRef.current = true;
    setBusyKey("save");
    setMessage(null);
    try {
      const result = await saveProjectCta(projectId, {
        eyebrow: form.eyebrow,
        title: form.title,
        titleAccent: form.titleAccent,
        description: form.description,
        primaryLabel: form.primaryLabel,
        primaryHref: form.primaryHref.trim() || null,
        secondaryLabel: form.secondaryLabel,
        secondaryHref: form.secondaryHref.trim() || null,
      });
      if (!result.success) { setMessage({ kind: "error", text: result.error }); return; }
      setCtaId(result.id);
      setMessage({ kind: "success", text: result.created ? "CTA créé." : "CTA enregistré." });
    } catch (error) {
      console.error("Erreur d'enregistrement du CTA :", error);
      setMessage({ kind: "error", text: "L'enregistrement a échoué. Vos modifications sont conservées ; réessayez." });
    } finally {
      busyRef.current = false;
      setBusyKey(null);
    }
  };

  const remove = async () => {
    if (busyRef.current || !ctaId) return;
    if (!window.confirm("Supprimer les informations CTA de ce projet ?")) return;
    busyRef.current = true;
    setBusyKey("delete");
    setMessage(null);
    try {
      const result = await deleteProjectCta(projectId);
      if (!result.success) { setMessage({ kind: "error", text: result.error }); return; }
      setCtaId(null);
      setForm(empty);
      setMessage({ kind: "success", text: "CTA supprimé." });
    } catch (error) {
      console.error("Erreur de suppression du CTA :", error);
      setMessage({ kind: "error", text: "La suppression a échoué. Réessayez." });
    } finally {
      busyRef.current = false;
      setBusyKey(null);
    }
  };

  return (
    <section className="rounded-2xl border border-[#e5e5e2] bg-white p-5 sm:p-6 lg:p-7" aria-labelledby="project-cta-heading">
      <div className="mb-6">
        <p className="mb-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#999]">Case Study</p>
        <h2 id="project-cta-heading" className="text-lg font-semibold tracking-[-0.025em] text-[#111]">CTA</h2>
        <p className="mt-1 max-w-2xl text-sm leading-5 text-[#999]">Configurez l&apos;appel à l&apos;action affiché en fin de case study.</p>
      </div>

      {message && <div className={`mb-5 rounded-xl border px-4 py-3 text-sm ${message.kind === "error" ? "border-red-200 bg-red-50 text-red-700" : "border-[#d8e7db] bg-[#f2f8f3] text-[#315f3e]"}`} role={message.kind === "error" ? "alert" : "status"}><p>{message.text}</p>{loadError && <button type="button" onClick={() => void load()} disabled={loading} className="mt-2 font-medium underline disabled:opacity-50">{loading ? "Chargement..." : "Réessayer le chargement"}</button>}</div>}

      {loading ? <p className="py-8 text-center text-sm text-[#777]" role="status">Chargement du CTA...</p> : loadError ? null : (
        <div className="space-y-5">
          {!ctaId && <p className="rounded-xl border border-dashed border-[#d8d8d4] bg-[#fafaf9] px-4 py-3 text-sm text-[#666]">Aucun CTA enregistré pour ce projet.</p>}
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block text-sm font-medium text-[#222]">Eyebrow
              <input value={form.eyebrow} onChange={(e) => setField("eyebrow", e.target.value)} className={inputClass} disabled={busyKey !== null} />
            </label>
            <label className="block text-sm font-medium text-[#222]">Titre
              <input value={form.title} onChange={(e) => setField("title", e.target.value)} className={inputClass} disabled={busyKey !== null} />
            </label>
            <label className="block text-sm font-medium text-[#222]">Accent du titre
              <input value={form.titleAccent} onChange={(e) => setField("titleAccent", e.target.value)} className={inputClass} disabled={busyKey !== null} />
            </label>
            <div className="hidden sm:block" />
            <label className="block text-sm font-medium text-[#222] sm:col-span-2">Description
              <textarea value={form.description} onChange={(e) => setField("description", e.target.value)} className={textareaClass} disabled={busyKey !== null} />
            </label>
            <label className="block text-sm font-medium text-[#222]">Libellé bouton principal
              <input value={form.primaryLabel} onChange={(e) => setField("primaryLabel", e.target.value)} className={inputClass} disabled={busyKey !== null} />
            </label>
            <label className="block text-sm font-medium text-[#222]">Lien bouton principal (facultatif)
              <input value={form.primaryHref} onChange={(e) => setField("primaryHref", e.target.value)} className={inputClass} disabled={busyKey !== null} placeholder="https://... ou /chemin" />
            </label>
            <label className="block text-sm font-medium text-[#222]">Libellé bouton secondaire
              <input value={form.secondaryLabel} onChange={(e) => setField("secondaryLabel", e.target.value)} className={inputClass} disabled={busyKey !== null} />
            </label>
            <label className="block text-sm font-medium text-[#222]">Lien bouton secondaire (facultatif)
              <input value={form.secondaryHref} onChange={(e) => setField("secondaryHref", e.target.value)} className={inputClass} disabled={busyKey !== null} placeholder="https://... ou /chemin" />
            </label>
          </div>
          <p className="text-xs leading-5 text-[#888]">La visibilité et la position de la section CTA restent pilotées par les réglages Case Study.</p>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              {ctaId && <button type="button" onClick={() => void remove()} disabled={busyKey !== null} className="min-h-10 rounded-xl border border-red-200 px-4 text-sm font-medium text-red-700 hover:bg-red-50 disabled:opacity-50">{busyKey === "delete" ? "Suppression..." : "Supprimer le CTA"}</button>}
            </div>
            <button type="button" onClick={() => void save()} disabled={busyKey !== null} className="min-h-10 rounded-xl bg-[#111] px-4 text-sm font-medium text-white hover:bg-[#333] disabled:opacity-50">{busyKey === "save" ? "Enregistrement..." : ctaId ? "Enregistrer le CTA" : "Créer le CTA"}</button>
          </div>
        </div>
      )}
    </section>
  );
}
