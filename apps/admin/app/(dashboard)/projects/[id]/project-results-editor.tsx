"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Add01Icon, ArrowDown01Icon, ArrowUp01Icon, Delete02Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  createProjectResult,
  deleteProjectResult,
  getProjectResults,
  reorderProjectResults,
  updateProjectResult,
} from "./actions";

type ResultItem = {
  id: string | null;
  localId: string;
  content: string;
  sortOrder: number;
};

const textareaClass = "mt-2 min-h-24 w-full resize-y rounded-xl border border-[#d8d8d4] bg-white px-3 py-2 text-sm leading-6 text-[#111] outline-none focus:border-[#777]";

function newItem(sortOrder: number): ResultItem {
  return { id: null, localId: `result-${crypto.randomUUID()}`, content: "", sortOrder };
}

export function ProjectResultsEditor({ projectId }: { projectId: string }) {
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [items, setItems] = useState<ResultItem[]>([]);
  const [busyKey, setBusyKey] = useState<string | null>(null);
  const [message, setMessage] = useState<{ kind: "success" | "error"; text: string } | null>(null);
  const busyRef = useRef(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const result = await getProjectResults(projectId);
      if (!result.success) {
        setLoadError(true);
        setMessage({ kind: "error", text: result.error });
        return;
      }
      setItems(result.results.map((item) => ({ ...item, localId: item.id })));
      setLoadError(false);
      setMessage(null);
    } catch (error) {
      console.error("Erreur de chargement des résultats :", error);
      setLoadError(true);
      setMessage({ kind: "error", text: "Le chargement des résultats a échoué. Réessayez." });
    } finally {
      setLoading(false);
    }
  }, [projectId]);

  useEffect(() => {
    const timer = window.setTimeout(() => { void load(); }, 0);
    return () => window.clearTimeout(timer);
  }, [load]);

  const patch = (localId: string, value: string) => {
    setItems((current) => current.map((item) => item.localId === localId ? { ...item, content: value } : item));
  };

  const save = async (item: ResultItem) => {
    if (busyRef.current) return;
    if (!item.content.trim()) {
      setMessage({ kind: "error", text: "Renseignez le contenu du résultat avant d'enregistrer." });
      return;
    }
    busyRef.current = true;
    setBusyKey(item.localId);
    setMessage(null);
    try {
      if (item.id) {
        const result = await updateProjectResult(projectId, item.id, { content: item.content });
        if (!result.success) { setMessage({ kind: "error", text: result.error }); return; }
      } else {
        const result = await createProjectResult(projectId, { content: item.content });
        if (!result.success) { setMessage({ kind: "error", text: result.error }); return; }
        setItems((current) => current.map((entry) => entry.localId === item.localId ? { ...entry, id: result.result.id, localId: result.result.id, sortOrder: result.result.sortOrder } : entry));
      }
      setMessage({ kind: "success", text: "Résultat enregistré." });
    } catch (error) {
      console.error("Erreur d'enregistrement d'un résultat :", error);
      setMessage({ kind: "error", text: "L'enregistrement a échoué. Vos modifications sont conservées ; réessayez." });
    } finally {
      busyRef.current = false;
      setBusyKey(null);
    }
  };

  const remove = async (item: ResultItem) => {
    if (busyRef.current || !window.confirm("Supprimer ce résultat ?")) return;
    if (!item.id) {
      setItems((current) => current.filter((entry) => entry.localId !== item.localId).map((entry, sortOrder) => ({ ...entry, sortOrder })));
      setMessage({ kind: "success", text: "Brouillon retiré." });
      return;
    }
    busyRef.current = true;
    setBusyKey(item.localId);
    setMessage(null);
    try {
      const result = await deleteProjectResult(projectId, item.id);
      if (!result.success) { setMessage({ kind: "error", text: result.error }); return; }
      setItems((current) => current.filter((entry) => entry.id !== item.id).map((entry, sortOrder) => ({ ...entry, sortOrder })));
      setMessage({ kind: "success", text: "Résultat supprimé." });
    } catch (error) {
      console.error("Erreur de suppression d'un résultat :", error);
      setMessage({ kind: "error", text: "La suppression a échoué. Réessayez." });
    } finally {
      busyRef.current = false;
      setBusyKey(null);
    }
  };

  const move = async (index: number, direction: -1 | 1) => {
    if (busyRef.current) return;
    if (items.some((item) => !item.id)) {
      setMessage({ kind: "error", text: "Enregistrez ou retirez les brouillons avant de réordonner les résultats." });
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
      const result = await reorderProjectResults(projectId, ordered.map((item) => item.id as string));
      if (!result.success) { setItems(previous); setMessage({ kind: "error", text: result.error }); }
      else setMessage({ kind: "success", text: "Ordre des résultats mis à jour." });
    } catch (error) {
      console.error("Erreur de réorganisation des résultats :", error);
      setItems(previous);
      setMessage({ kind: "error", text: "Le réordonnancement a échoué ; l'ordre précédent a été restauré." });
    } finally {
      busyRef.current = false;
      setBusyKey(null);
    }
  };

  return (
    <section className="rounded-2xl border border-[#e5e5e2] bg-white p-5 sm:p-6 lg:p-7" aria-labelledby="project-results-heading">
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="mb-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#999]">Case Study</p>
          <h2 id="project-results-heading" className="text-lg font-semibold tracking-[-0.025em] text-[#111]">Résultats</h2>
          <p className="mt-1 max-w-2xl text-sm leading-5 text-[#999]">Mettez en avant les résultats, impacts ou enseignements importants du projet.</p>
        </div>
        <button type="button" onClick={() => setItems((current) => [...current, newItem(current.length)])} disabled={loading || loadError || busyKey !== null} className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border border-[#e5e5e2] bg-white px-3.5 text-sm font-medium text-[#111] hover:bg-[#fafaf9] disabled:opacity-50">
          <HugeiconsIcon icon={Add01Icon} size={16} strokeWidth={1.8} /> Ajouter un résultat
        </button>
      </div>

      {message && <div className={`mb-5 rounded-xl border px-4 py-3 text-sm ${message.kind === "error" ? "border-red-200 bg-red-50 text-red-700" : "border-[#d8e7db] bg-[#f2f8f3] text-[#315f3e]"}`} role={message.kind === "error" ? "alert" : "status"}><p>{message.text}</p>{loadError && <button type="button" onClick={() => void load()} disabled={loading} className="mt-2 font-medium underline disabled:opacity-50">{loading ? "Chargement..." : "Réessayer le chargement"}</button>}</div>}

      {loading ? <p className="py-8 text-center text-sm text-[#777]" role="status">Chargement des résultats...</p> : loadError ? null : items.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#d8d8d4] bg-[#fafaf9] px-6 py-9 text-center">
          <p className="text-sm font-medium text-[#111]">Aucun résultat pour le moment</p>
          <p className="mt-1 text-xs leading-5 text-[#777]">Ajoutez un résultat pour résumer l&apos;impact du projet.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {items.map((item, index) => {
            const busy = busyKey === item.localId || busyKey === "order";
            return (
              <article key={item.localId} className="rounded-2xl border border-[#e5e5e2] bg-[#fafaf9] p-4 sm:p-5">
                <div className="mb-4 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-xs font-semibold uppercase tracking-[0.1em] text-[#999]">Résultat {String(index + 1).padStart(2, "0")}</p>
                    <p className="mt-1 text-xs text-[#888]">{item.id ? "Enregistré" : "Brouillon non enregistré"}</p>
                  </div>
                  <div className="flex shrink-0 items-center gap-1">
                    <button type="button" aria-label="Déplacer le résultat vers le haut" disabled={index === 0 || busyKey !== null || items.some((entry) => !entry.id)} onClick={() => void move(index, -1)} className="flex h-9 w-9 items-center justify-center rounded-lg text-[#777] hover:bg-white disabled:opacity-30"><HugeiconsIcon icon={ArrowUp01Icon} size={16} /></button>
                    <button type="button" aria-label="Déplacer le résultat vers le bas" disabled={index === items.length - 1 || busyKey !== null || items.some((entry) => !entry.id)} onClick={() => void move(index, 1)} className="flex h-9 w-9 items-center justify-center rounded-lg text-[#777] hover:bg-white disabled:opacity-30"><HugeiconsIcon icon={ArrowDown01Icon} size={16} /></button>
                    <button type="button" aria-label={`Supprimer le résultat ${index + 1}`} onClick={() => void remove(item)} disabled={busyKey !== null} className="flex h-9 w-9 items-center justify-center rounded-lg text-[#999] hover:bg-red-50 hover:text-red-600 disabled:opacity-50"><HugeiconsIcon icon={Delete02Icon} size={16} /></button>
                  </div>
                </div>
                <label className="block text-sm font-medium text-[#222]">Description du résultat
                  <textarea value={item.content} onChange={(event) => patch(item.localId, event.target.value)} className={textareaClass} disabled={busyKey !== null} placeholder="Ex. Amélioration de l'expérience utilisateur grâce à une navigation simplifiée..." />
                </label>
                <div className="mt-4 flex justify-end">
                  <button type="button" onClick={() => void save(item)} disabled={busyKey !== null} className="min-h-10 rounded-xl bg-[#111] px-4 text-sm font-medium text-white hover:bg-[#333] disabled:opacity-50">{busy ? "Enregistrement..." : item.id ? "Enregistrer le résultat" : "Créer le résultat"}</button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
