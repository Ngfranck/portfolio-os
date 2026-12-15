"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { getGalleryImageUrl } from "@/lib/gallery-image-url";
import { Add01Icon, ArrowDown01Icon, ArrowUp01Icon, Delete02Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  createProjectDecision,
  deleteProjectDecision,
  getProjectDecisions,
  reorderProjectDecisions,
  setProjectDecisionMedia,
  updateProjectDecision,
} from "./actions";

export type DecisionMediaChoice = {
  id: string;
  url: string;
  alt: string | null;
  title: string | null;
  width: number | null;
  height: number | null;
};

type Decision = {
  id: string | null;
  localId: string;
  number: string;
  label: string;
  heading: string;
  subheading: string;
  body: string;
  quoteText: string;
  translation: string;
  proof: string;
  sortOrder: number;
  media: Array<DecisionMediaChoice & { associationId: string; sortOrder: number }>;
};

type Props = {
  projectId: string;
  onRequestMediaSelection: (decisionId: string, mediaIds: string[]) => void;
  mediaSelectionDecisionId: string | null;
  onMediaSelectionCancel: () => void;
  mediaRefreshKey: number;
};

const inputClass = "min-h-10 w-full rounded-xl border border-[#d8d8d4] bg-white px-3 py-2 text-sm text-[#111] outline-none focus:border-[#777]";
const textareaClass = `${inputClass} min-h-28 resize-y leading-6`;

function blankDecision(sortOrder: number): Decision {
  return {
    id: null,
    localId: `draft-${crypto.randomUUID()}`,
    number: "",
    label: "",
    heading: "",
    subheading: "",
    body: "",
    quoteText: "",
    translation: "",
    proof: "",
    sortOrder,
    media: [],
  };
}

export function ProjectDecisionsEditor({
  projectId,
  onRequestMediaSelection,
  mediaSelectionDecisionId,
  onMediaSelectionCancel,
  mediaRefreshKey,
}: Props) {
  const [decisions, setDecisions] = useState<Decision[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [message, setMessage] = useState<{ kind: "success" | "error"; text: string } | null>(null);
  const busyRef = useRef(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const result = await getProjectDecisions(projectId);
      if (!result.success) {
        setLoadError(true);
        setMessage({ kind: "error", text: result.error });
        return;
      }
      setDecisions(result.decisions.map((decision) => ({
        ...decision,
        localId: decision.id,
        number: decision.number ?? "",
        label: decision.label ?? "",
        subheading: decision.subheading ?? "",
        quoteText: decision.quoteText ?? "",
        translation: decision.translation ?? "",
        proof: decision.proof ?? "",
        media: decision.media.map((item) => ({ ...item, id: item.mediaId, associationId: item.id })),
      })));
      setLoadError(false);
      setMessage(null);
    } catch (error) {
      console.error("Erreur de chargement des décisions :", error);
      setLoadError(true);
      setMessage({ kind: "error", text: "Le chargement des décisions a échoué. Actualisez ou réessayez." });
    } finally {
      setLoading(false);
    }
  }, [projectId]);

  useEffect(() => {
    const timer = window.setTimeout(() => { void load(); }, 0);
    return () => window.clearTimeout(timer);
  }, [load, mediaRefreshKey]);

  const patchDecision = (localId: string, field: keyof Omit<Decision, "id" | "localId" | "sortOrder" | "media">, value: string) => {
    setDecisions((current) => current.map((decision) => decision.localId === localId ? { ...decision, [field]: value } : decision));
  };

  const saveDecision = async (decision: Decision) => {
    if (busyRef.current) return;
    if (!decision.heading.trim() || !decision.body.trim()) {
      setMessage({ kind: "error", text: "Renseignez au minimum le titre et l’explication avant d’enregistrer." });
      return;
    }
    busyRef.current = true;
    setBusyId(decision.localId);
    setMessage(null);
    const content = {
      number: decision.number.trim() || null,
      label: decision.label.trim() || null,
      heading: decision.heading,
      subheading: decision.subheading.trim() || null,
      body: decision.body,
      quoteText: decision.quoteText.trim() || null,
      translation: decision.translation.trim() || null,
      proof: decision.proof.trim() || null,
    };
    try {
      if (decision.id) {
        const result = await updateProjectDecision(projectId, decision.id, content);
        if (!result.success) {
          setMessage({ kind: "error", text: result.error });
          return;
        }
      } else {
        const result = await createProjectDecision(projectId, content);
        if (!result.success) {
          setMessage({ kind: "error", text: result.error });
          return;
        }
        setDecisions((current) => current.map((item) => item.localId === decision.localId ? { ...item, id: result.id, localId: result.id } : item));
      }
      setMessage({ kind: "success", text: "Décision enregistrée." });
    } catch (error) {
      console.error("Erreur d’enregistrement d’une décision :", error);
      setMessage({ kind: "error", text: "L’enregistrement a échoué. Vos modifications restent dans le formulaire ; réessayez." });
    } finally {
      busyRef.current = false;
      setBusyId(null);
    }
  };

  const removeDecision = async (decision: Decision) => {
    if (busyRef.current) return;
    if (!window.confirm("Supprimer cette décision ? Ses associations seront retirées, les médias resteront dans le référentiel.")) return;
    if (!decision.id) {
      setDecisions((current) => current.filter((item) => item.localId !== decision.localId).map((item, index) => ({ ...item, sortOrder: index })));
      setMessage({ kind: "success", text: "Brouillon retiré." });
      return;
    }
    busyRef.current = true;
    setBusyId(decision.localId);
    setMessage(null);
    try {
      const result = await deleteProjectDecision(projectId, decision.id);
      if (!result.success) {
        setMessage({ kind: "error", text: result.error });
        return;
      }
      setDecisions((current) => current.filter((item) => item.id !== decision.id).map((item, index) => ({ ...item, sortOrder: index })));
      setMessage({ kind: "success", text: "Décision supprimée. Les médias associés sont conservés." });
    } catch (error) {
      console.error("Erreur de suppression d’une décision :", error);
      setMessage({ kind: "error", text: "La suppression a échoué. Réessayez." });
    } finally {
      busyRef.current = false;
      setBusyId(null);
    }
  };

  const moveDecision = async (index: number, direction: -1 | 1) => {
    if (busyRef.current) return;
    if (decisions.some((decision) => !decision.id)) {
      setMessage({ kind: "error", text: "Enregistrez ou retirez les brouillons avant de modifier l’ordre." });
      return;
    }
    const target = index + direction;
    if (target < 0 || target >= decisions.length) return;
    const previous = decisions;
    const next = [...decisions];
    [next[index], next[target]] = [next[target], next[index]];
    const normalized = next.map((decision, sortOrder) => ({ ...decision, sortOrder }));
    setDecisions(normalized);
    busyRef.current = true;
    setBusyId("order");
    setMessage(null);
    try {
      const result = await reorderProjectDecisions(projectId, normalized.map((decision) => decision.id as string));
      if (!result.success) {
        setDecisions(previous);
        setMessage({ kind: "error", text: result.error });
      } else {
        setMessage({ kind: "success", text: "Ordre des décisions mis à jour." });
      }
    } catch (error) {
      console.error("Erreur de réorganisation des décisions :", error);
      setDecisions(previous);
      setMessage({ kind: "error", text: "La réorganisation a échoué ; l’ordre précédent a été restauré." });
    } finally {
      busyRef.current = false;
      setBusyId(null);
    }
  };

  const removeMedia = async (decision: Decision, mediaId: string) => {
    if (busyRef.current || !decision.id) return;
    const nextIds = decision.media.filter((media) => media.id !== mediaId).map((media) => media.id);
    busyRef.current = true;
    setBusyId(decision.localId);
    setMessage(null);
    try {
      const result = await setProjectDecisionMedia(projectId, decision.id, nextIds);
      if (!result.success) {
        setMessage({ kind: "error", text: result.error });
        return;
      }
      setDecisions((current) => current.map((item) => item.id === decision.id ? { ...item, media: item.media.filter((media) => media.id !== mediaId).map((media, sortOrder) => ({ ...media, sortOrder })) } : item));
      setMessage({ kind: "success", text: "Association retirée. Le média reste dans le référentiel." });
    } catch (error) {
      console.error("Erreur de retrait d’un média de décision :", error);
      setMessage({ kind: "error", text: "Le retrait a échoué. Réessayez." });
    } finally {
      busyRef.current = false;
      setBusyId(null);
    }
  };

  return (
    <section className="rounded-2xl border border-[#e5e5e2] bg-white p-5 sm:p-6 lg:p-7" aria-labelledby="project-decisions-heading">
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="mb-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#999]">Case Study</p>
          <h2 id="project-decisions-heading" className="text-lg font-semibold tracking-[-0.025em] text-[#111]">Décisions de conception</h2>
          <p className="mt-1 max-w-2xl text-sm leading-5 text-[#999]">Présentez les choix clés du projet, leur intention et les éléments qui les illustrent.</p>
        </div>
        <button type="button" onClick={() => setDecisions((current) => [...current, blankDecision(current.length)])} disabled={loading || loadError || busyId !== null} className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border border-[#e5e5e2] bg-white px-3.5 text-sm font-medium text-[#111] hover:bg-[#fafaf9] disabled:opacity-50">
          <HugeiconsIcon icon={Add01Icon} size={16} strokeWidth={1.8} /> Ajouter une décision
        </button>
      </div>

      {message && <div className={`mb-5 rounded-xl border px-4 py-3 text-sm ${message.kind === "error" ? "border-red-200 bg-red-50 text-red-700" : "border-[#d8e7db] bg-[#f2f8f3] text-[#315f3e]"}`} role={message.kind === "error" ? "alert" : "status"}><p>{message.text}</p>{loadError && <button type="button" onClick={() => void load()} disabled={loading} className="mt-2 font-medium underline disabled:opacity-50">{loading ? "Chargement…" : "Réessayer le chargement"}</button>}</div>}

      {loading ? <p className="py-8 text-center text-sm text-[#777]" role="status">Chargement des décisions…</p> : decisions.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#d8d8d4] bg-[#fafaf9] px-6 py-9 text-center">
          <p className="text-sm font-medium text-[#111]">Aucune décision pour le moment</p>
          <p className="mt-1 text-xs leading-5 text-[#777]">Ajoutez une décision pour expliquer un choix important du projet.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {decisions.map((decision, index) => {
            const busy = busyId === decision.localId || busyId === "order";
            const field = (key: keyof Omit<Decision, "id" | "localId" | "sortOrder" | "media">, label: string, multiline = false) => (
              <label className="block text-sm font-medium text-[#222]" key={key}>
                {label}
                {multiline ? <textarea value={decision[key]} onChange={(event) => patchDecision(decision.localId, key, event.target.value)} className={`${textareaClass} mt-2`} disabled={busy} /> : <input value={decision[key]} onChange={(event) => patchDecision(decision.localId, key, event.target.value)} className={`${inputClass} mt-2`} disabled={busy} />}
              </label>
            );
            return (
              <article key={decision.localId} className="rounded-2xl border border-[#e5e5e2] bg-[#fafaf9] p-4 sm:p-5">
                <div className="mb-5 flex items-center justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#111] text-xs font-semibold text-white">{String(index + 1).padStart(2, "0")}</span>
                    <div className="min-w-0"><p className="truncate text-sm font-semibold text-[#111]">{decision.heading || "Nouvelle décision"}</p><p className="text-xs text-[#888]">{decision.id ? "Enregistrée" : "Brouillon non enregistré"}</p></div>
                  </div>
                  <div className="flex shrink-0 items-center gap-1">
                    <button type="button" aria-label="Déplacer la décision vers le haut" disabled={index === 0 || loading || busyId !== null} onClick={() => void moveDecision(index, -1)} className="flex h-9 w-9 items-center justify-center rounded-lg text-[#777] hover:bg-white disabled:opacity-30"><HugeiconsIcon icon={ArrowUp01Icon} size={16} /></button>
                    <button type="button" aria-label="Déplacer la décision vers le bas" disabled={index === decisions.length - 1 || loading || busyId !== null} onClick={() => void moveDecision(index, 1)} className="flex h-9 w-9 items-center justify-center rounded-lg text-[#777] hover:bg-white disabled:opacity-30"><HugeiconsIcon icon={ArrowDown01Icon} size={16} /></button>
                    <button type="button" aria-label={`Supprimer la décision ${index + 1}`} disabled={loading || busyId !== null} onClick={() => void removeDecision(decision)} className="flex h-9 w-9 items-center justify-center rounded-lg text-[#999] hover:bg-red-50 hover:text-red-600 disabled:opacity-50"><HugeiconsIcon icon={Delete02Icon} size={17} /></button>
                  </div>
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  {field("number", "Numéro (facultatif)")}
                  {field("label", "Catégorie / label (facultatif)")}
                  {field("heading", "Titre")}
                  {field("subheading", "Sous-titre (facultatif)")}
                  {field("body", "Explication", true)}
                  {field("quoteText", "Citation (facultatif)", true)}
                  {field("translation", "Traduction (facultatif)", true)}
                  {field("proof", "Preuve / élément démontré (facultatif)", true)}
                </div>
                <div className="mt-5 rounded-xl border border-[#e5e5e2] bg-white p-4">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div><p className="text-sm font-semibold text-[#222]">Visuels associés</p><p className="mt-1 text-xs leading-5 text-[#888]">Les visuels doivent déjà appartenir au référentiel média de ce projet.</p></div>
                    {decision.id ? <button type="button" disabled={busyId !== null} onClick={() => onRequestMediaSelection(decision.id as string, decision.media.map((media) => media.id))} className="min-h-10 rounded-xl border border-[#d8d8d4] px-3 text-sm font-medium text-[#222] hover:bg-[#fafaf9] disabled:opacity-50">Choisir dans le référentiel média</button> : <span className="text-xs text-[#888]">Enregistrez la décision pour associer des visuels.</span>}
                  </div>
                  {mediaSelectionDecisionId === decision.id && <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-lg bg-[#fafaf9] px-3 py-2"><p className="text-xs text-[#555]">Choisissez un média dans le gestionnaire « Médias Case Study » du projet.</p><button type="button" onClick={onMediaSelectionCancel} className="text-xs font-medium text-[#555] underline">Annuler</button></div>}
                  {decision.media.length ? (
                    <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                      {decision.media.map((media) => (
                        <div key={media.associationId} className="overflow-hidden rounded-xl border border-[#e5e5e2]">
                          <div className="aspect-[4/3] bg-[#efefec]">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src={getGalleryImageUrl(media.url)} alt={media.alt || media.title || "Visuel de décision"} className="h-full w-full object-cover" loading="lazy" />
                          </div>
                          <div className="flex items-start justify-between gap-2 p-2">
                            <p className="min-w-0 truncate text-xs text-[#555]">{media.title || media.url}</p>
                            <button type="button" aria-label="Retirer ce visuel de la décision" disabled={busyId !== null} onClick={() => void removeMedia(decision, media.id)} className="shrink-0 text-xs font-medium text-[#a33] underline disabled:opacity-50">Retirer</button>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : <p className="mt-3 text-xs text-[#999]">Aucun visuel associé.</p>}
                </div>
                <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                  <p className="text-xs text-[#888]">Les champs optionnels restent vides s’ils ne s’appliquent pas à ce projet.</p>
                  <button type="button" disabled={loading || busyId !== null} onClick={() => void saveDecision(decision)} className="min-h-10 rounded-xl bg-[#111] px-4 text-sm font-medium text-white hover:bg-[#333] disabled:opacity-50">{busy ? "Enregistrement…" : decision.id ? "Enregistrer la décision" : "Créer la décision"}</button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
