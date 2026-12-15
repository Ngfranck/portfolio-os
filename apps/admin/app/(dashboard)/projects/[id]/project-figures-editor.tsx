"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Add01Icon, ArrowDown01Icon, ArrowUp01Icon, Delete02Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  createProjectFigure,
  deleteProjectFigure,
  getProjectFigures,
  reorderProjectFigures,
  saveProjectFigures,
  updateProjectFigure,
} from "./actions";

type FigureItem = {
  id: string | null;
  localId: string;
  value: string;
  unit: string;
  label: string;
  sortOrder: number;
};

const inputClass = "mt-2 min-h-10 w-full rounded-xl border border-[#d8d8d4] bg-white px-3 py-2 text-sm text-[#111] outline-none focus:border-[#777]";

function newItem(sortOrder: number): FigureItem {
  return { id: null, localId: `figure-${crypto.randomUUID()}`, value: "", unit: "", label: "", sortOrder };
}

export function ProjectFiguresEditor({ projectId }: { projectId: string }) {
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [figuresId, setFiguresId] = useState<string | null>(null);
  const [heading, setHeading] = useState("");
  const [items, setItems] = useState<FigureItem[]>([]);
  const [busyKey, setBusyKey] = useState<string | null>(null);
  const [message, setMessage] = useState<{ kind: "success" | "error"; text: string } | null>(null);
  const busyRef = useRef(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const result = await getProjectFigures(projectId);
      if (!result.success) {
        setLoadError(true);
        setMessage({ kind: "error", text: result.error });
        return;
      }
      const figures = result.figures;
      setFiguresId(figures?.id ?? null);
      setHeading(figures?.heading ?? "");
      setItems((figures?.items ?? []).map((item) => ({ ...item, localId: item.id, unit: item.unit ?? "" })));
      setLoadError(false);
      setMessage(null);
    } catch (error) {
      console.error("Erreur de chargement Figures :", error);
      setLoadError(true);
      setMessage({ kind: "error", text: "Le chargement de Figures a échoué. Réessayez." });
    } finally {
      setLoading(false);
    }
  }, [projectId]);

  useEffect(() => {
    const timer = window.setTimeout(() => { void load(); }, 0);
    return () => window.clearTimeout(timer);
  }, [load]);

  const saveFigures = async () => {
    if (busyRef.current) return;
    if (!heading.trim()) {
      setMessage({ kind: "error", text: "Renseignez le titre de la section Figures." });
      return;
    }
    busyRef.current = true;
    setBusyKey("figures");
    setMessage(null);
    try {
      const result = await saveProjectFigures(projectId, { heading });
      if (!result.success) {
        setMessage({ kind: "error", text: result.error });
        return;
      }
      setFiguresId(result.id);
      setMessage({ kind: "success", text: result.created ? "Section Figures créée." : "Section Figures enregistrée." });
    } catch (error) {
      console.error("Erreur d'enregistrement Figures :", error);
      setMessage({ kind: "error", text: "L'enregistrement a échoué. Vos modifications sont conservées ; réessayez." });
    } finally {
      busyRef.current = false;
      setBusyKey(null);
    }
  };

  const patchItem = (localId: string, field: "value" | "unit" | "label", value: string) => {
    setItems((current) => current.map((item) => item.localId === localId ? { ...item, [field]: value } : item));
  };

  const saveItem = async (item: FigureItem) => {
    if (busyRef.current) return;
    if (!item.value.trim() || !item.label.trim()) {
      setMessage({ kind: "error", text: "Renseignez la valeur et le libellé de l'indicateur." });
      return;
    }
    busyRef.current = true;
    setBusyKey(item.localId);
    setMessage(null);
    const payload = { value: item.value, unit: item.unit.trim() || null, label: item.label };
    try {
      if (item.id) {
        const result = await updateProjectFigure(projectId, item.id, payload);
        if (!result.success) { setMessage({ kind: "error", text: result.error }); return; }
      } else {
        const result = await createProjectFigure(projectId, payload);
        if (!result.success) { setMessage({ kind: "error", text: result.error }); return; }
        setItems((current) => current.map((entry) => entry.localId === item.localId ? { ...entry, id: result.item.id, localId: result.item.id, sortOrder: result.item.sortOrder, unit: result.item.unit ?? "" } : entry));
      }
      setMessage({ kind: "success", text: "Indicateur enregistré." });
    } catch (error) {
      console.error("Erreur d'enregistrement d'un indicateur :", error);
      setMessage({ kind: "error", text: "L'enregistrement de l'indicateur a échoué. Vos modifications sont conservées ; réessayez." });
    } finally {
      busyRef.current = false;
      setBusyKey(null);
    }
  };

  const removeItem = async (item: FigureItem) => {
    if (busyRef.current || !window.confirm("Supprimer cet indicateur ?")) return;
    if (!item.id) {
      setItems((current) => current.filter((entry) => entry.localId !== item.localId).map((entry, sortOrder) => ({ ...entry, sortOrder })));
      return;
    }
    busyRef.current = true;
    setBusyKey(item.localId);
    setMessage(null);
    try {
      const result = await deleteProjectFigure(projectId, item.id);
      if (!result.success) { setMessage({ kind: "error", text: result.error }); return; }
      setItems((current) => current.filter((entry) => entry.id !== item.id).map((entry, sortOrder) => ({ ...entry, sortOrder })));
      setMessage({ kind: "success", text: "Indicateur supprimé." });
    } catch (error) {
      console.error("Erreur de suppression d'un indicateur :", error);
      setMessage({ kind: "error", text: "La suppression a échoué. Réessayez." });
    } finally {
      busyRef.current = false;
      setBusyKey(null);
    }
  };

  const moveItem = async (index: number, direction: -1 | 1) => {
    if (busyRef.current) return;
    if (items.some((item) => !item.id)) {
      setMessage({ kind: "error", text: "Enregistrez ou retirez les brouillons avant de réordonner les indicateurs." });
      return;
    }
    const target = index + direction;
    if (target < 0 || target >= items.length) return;
    const previous = items;
    const next = [...items];
    [next[index], next[target]] = [next[target], next[index]];
    const ordered = next.map((item, sortOrder) => ({ ...item, sortOrder }));
    setItems(ordered);
    busyRef.current = true;
    setBusyKey("order");
    setMessage(null);
    try {
      const result = await reorderProjectFigures(projectId, ordered.map((item) => item.id as string));
      if (!result.success) { setItems(previous); setMessage({ kind: "error", text: result.error }); }
      else setMessage({ kind: "success", text: "Ordre des indicateurs mis à jour." });
    } catch (error) {
      console.error("Erreur de réorganisation des indicateurs :", error);
      setItems(previous);
      setMessage({ kind: "error", text: "Le réordonnancement a échoué ; l'ordre précédent a été restauré." });
    } finally {
      busyRef.current = false;
      setBusyKey(null);
    }
  };

  return (
    <section className="rounded-2xl border border-[#e5e5e2] bg-white p-5 sm:p-6 lg:p-7" aria-labelledby="project-figures-heading">
      <div className="mb-6">
        <p className="mb-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#999]">Case Study</p>
        <h2 id="project-figures-heading" className="text-lg font-semibold tracking-[-0.025em] text-[#111]">Figures</h2>
        <p className="mt-1 max-w-2xl text-sm leading-5 text-[#999]">Présentez les indicateurs clés du projet (valeur, unité et libellé).</p>
      </div>

      {message && <div className={`mb-5 rounded-xl border px-4 py-3 text-sm ${message.kind === "error" ? "border-red-200 bg-red-50 text-red-700" : "border-[#d8e7db] bg-[#f2f8f3] text-[#315f3e]"}`} role={message.kind === "error" ? "alert" : "status"}><p>{message.text}</p>{loadError && <button type="button" onClick={() => void load()} disabled={loading} className="mt-2 font-medium underline disabled:opacity-50">{loading ? "Chargement..." : "Réessayer le chargement"}</button>}</div>}

      {loading ? <p className="py-8 text-center text-sm text-[#777]" role="status">Chargement de Figures...</p> : loadError ? null : (
        <div className="space-y-6">
          <section className="rounded-2xl border border-[#e5e5e2] bg-[#fafaf9] p-4 sm:p-5" aria-labelledby="figures-general-heading">
            <div className="mb-4">
              <h3 id="figures-general-heading" className="text-sm font-semibold text-[#111]">Informations générales</h3>
              <p className="mt-1 text-xs leading-5 text-[#888]">La visibilité et la position de la section restent pilotées par les réglages Case Study.</p>
            </div>
            {!figuresId && <p className="mb-4 rounded-xl border border-dashed border-[#d8d8d4] bg-white px-4 py-3 text-sm text-[#666]">Aucune donnée Figures n&apos;est enregistrée pour ce projet.</p>}
            <label className="block text-sm font-medium text-[#222]">Titre de la section
              <input value={heading} onChange={(event) => setHeading(event.target.value)} className={inputClass} disabled={busyKey !== null} placeholder="Ex. En chiffres" />
            </label>
            <div className="mt-4 flex justify-end">
              <button type="button" onClick={() => void saveFigures()} disabled={busyKey !== null || loadError} className="min-h-10 rounded-xl bg-[#111] px-4 text-sm font-medium text-white hover:bg-[#333] disabled:opacity-50">{busyKey === "figures" ? "Enregistrement..." : figuresId ? "Enregistrer Figures" : "Créer Figures"}</button>
            </div>
          </section>

          <section className="rounded-2xl border border-[#e5e5e2] p-4 sm:p-5" aria-labelledby="figures-items-heading">
            <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <h3 id="figures-items-heading" className="text-sm font-semibold text-[#111]">Indicateurs</h3>
                <p className="mt-1 text-xs leading-5 text-[#888]">Ajoutez des chiffres ou repères mesurables liés au projet.</p>
              </div>
              <button type="button" onClick={() => setItems((current) => [...current, newItem(current.length)])} disabled={!figuresId || busyKey !== null} className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border border-[#e5e5e2] px-3.5 text-sm font-medium text-[#222] disabled:opacity-50"><HugeiconsIcon icon={Add01Icon} size={16} />Ajouter un indicateur</button>
            </div>
            {!figuresId ? <p className="rounded-xl bg-[#fafaf9] px-4 py-3 text-xs text-[#777]">Créez d&apos;abord les informations générales de Figures.</p> : items.length === 0 ? <p className="rounded-xl border border-dashed border-[#d8d8d4] px-4 py-6 text-center text-sm text-[#777]">Aucun indicateur. Ajoutez un chiffre ou un repère clé.</p> : (
              <div className="space-y-3">
                {items.map((item, index) => {
                  const busy = busyKey === item.localId || busyKey === "order";
                  return (
                    <article key={item.localId} className="rounded-xl border border-[#e5e5e2] bg-[#fafaf9] p-4">
                      <div className="mb-4 flex items-center justify-between gap-3">
                        <div className="min-w-0">
                          <p className="text-xs font-semibold uppercase tracking-[0.1em] text-[#999]">Indicateur {String(index + 1).padStart(2, "0")}</p>
                          <p className="mt-1 truncate text-sm font-medium text-[#333]">{item.label || "Sans libellé"}{item.id ? "" : " · Brouillon"}</p>
                        </div>
                        <div className="flex shrink-0 items-center gap-1">
                          <button type="button" aria-label="Déplacer l'indicateur vers le haut" disabled={index === 0 || busyKey !== null || items.some((entry) => !entry.id)} onClick={() => void moveItem(index, -1)} className="flex h-9 w-9 items-center justify-center rounded-lg text-[#777] hover:bg-white disabled:opacity-30"><HugeiconsIcon icon={ArrowUp01Icon} size={16} /></button>
                          <button type="button" aria-label="Déplacer l'indicateur vers le bas" disabled={index === items.length - 1 || busyKey !== null || items.some((entry) => !entry.id)} onClick={() => void moveItem(index, 1)} className="flex h-9 w-9 items-center justify-center rounded-lg text-[#777] hover:bg-white disabled:opacity-30"><HugeiconsIcon icon={ArrowDown01Icon} size={16} /></button>
                          <button type="button" aria-label={`Supprimer l'indicateur ${index + 1}`} onClick={() => void removeItem(item)} disabled={busyKey !== null} className="flex h-9 w-9 items-center justify-center rounded-lg text-[#999] hover:bg-red-50 hover:text-red-600 disabled:opacity-50"><HugeiconsIcon icon={Delete02Icon} size={16} /></button>
                        </div>
                      </div>
                      <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_minmax(0,2fr)]">
                        <label className="block text-sm font-medium text-[#222]">Valeur
                          <input value={item.value} onChange={(event) => patchItem(item.localId, "value", event.target.value)} className={inputClass} disabled={busyKey !== null} placeholder="Ex. 12" />
                        </label>
                        <label className="block text-sm font-medium text-[#222]">Unité (facultatif)
                          <input value={item.unit} onChange={(event) => patchItem(item.localId, "unit", event.target.value)} className={inputClass} disabled={busyKey !== null} placeholder="Ex. %" />
                        </label>
                        <label className="block text-sm font-medium text-[#222]">Libellé
                          <input value={item.label} onChange={(event) => patchItem(item.localId, "label", event.target.value)} className={inputClass} disabled={busyKey !== null} placeholder="Ex. taux de conversion" />
                        </label>
                      </div>
                      <div className="mt-4 flex justify-end">
                        <button type="button" onClick={() => void saveItem(item)} disabled={busyKey !== null} className="min-h-10 rounded-xl bg-[#111] px-4 text-sm font-medium text-white hover:bg-[#333] disabled:opacity-50">{busy ? "Enregistrement..." : item.id ? "Enregistrer l'indicateur" : "Créer l'indicateur"}</button>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      )}
    </section>
  );
}
