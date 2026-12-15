"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Add01Icon, ArrowDown01Icon, ArrowUp01Icon, Delete02Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  createProjectStructurePage,
  deleteProjectStructurePage,
  getProjectStructure,
  reorderProjectStructurePages,
  saveProjectStructure,
  updateProjectStructurePage,
} from "./actions";

type StructurePage = {
  id: string | null;
  localId: string;
  title: string;
  description: string;
  sortOrder: number;
};

const inputClass = "mt-2 min-h-10 w-full rounded-xl border border-[#d8d8d4] bg-white px-3 py-2 text-sm text-[#111] outline-none focus:border-[#777]";
const textareaClass = `${inputClass} min-h-28 resize-y leading-6`;

function newPage(sortOrder: number): StructurePage {
  return { id: null, localId: `structure-page-${crypto.randomUUID()}`, title: "", description: "", sortOrder };
}

export function ProjectStructureEditor({ projectId }: { projectId: string }) {
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [structureId, setStructureId] = useState<string | null>(null);
  const [heading, setHeading] = useState("");
  const [body, setBody] = useState("");
  const [pages, setPages] = useState<StructurePage[]>([]);
  const [busyKey, setBusyKey] = useState<string | null>(null);
  const [message, setMessage] = useState<{ kind: "success" | "error"; text: string } | null>(null);
  const busyRef = useRef(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const result = await getProjectStructure(projectId);
      if (!result.success) {
        setLoadError(true);
        setMessage({ kind: "error", text: result.error });
        return;
      }
      const structure = result.structure;
      setStructureId(structure?.id ?? null);
      setHeading(structure?.heading ?? "");
      setBody(structure?.body ?? "");
      setPages((structure?.pages ?? []).map((page) => ({ ...page, localId: page.id })));
      setLoadError(false);
      setMessage(null);
    } catch (error) {
      console.error("Erreur de chargement Structure :", error);
      setLoadError(true);
      setMessage({ kind: "error", text: "Le chargement de Structure a échoué. Réessayez." });
    } finally {
      setLoading(false);
    }
  }, [projectId]);

  useEffect(() => {
    const timer = window.setTimeout(() => { void load(); }, 0);
    return () => window.clearTimeout(timer);
  }, [load]);

  const saveStructure = async () => {
    if (busyRef.current) return;
    if (!heading.trim() || !body.trim()) {
      setMessage({ kind: "error", text: "Renseignez le titre et la description de la section Structure." });
      return;
    }
    busyRef.current = true;
    setBusyKey("structure");
    setMessage(null);
    try {
      const result = await saveProjectStructure(projectId, { heading, body });
      if (!result.success) { setMessage({ kind: "error", text: result.error }); return; }
      setStructureId(result.id);
      setMessage({ kind: "success", text: result.created ? "Section Structure créée." : "Section Structure enregistrée." });
    } catch (error) {
      console.error("Erreur d'enregistrement Structure :", error);
      setMessage({ kind: "error", text: "L'enregistrement a échoué. Vos modifications sont conservées ; réessayez." });
    } finally {
      busyRef.current = false;
      setBusyKey(null);
    }
  };

  const patchPage = (localId: string, field: "title" | "description", value: string) => {
    setPages((current) => current.map((page) => page.localId === localId ? { ...page, [field]: value } : page));
  };

  const savePage = async (page: StructurePage) => {
    if (busyRef.current) return;
    if (!page.title.trim() || !page.description.trim()) {
      setMessage({ kind: "error", text: "Renseignez le titre et la description de la page." });
      return;
    }
    busyRef.current = true;
    setBusyKey(page.localId);
    setMessage(null);
    try {
      if (page.id) {
        const result = await updateProjectStructurePage(projectId, page.id, { title: page.title, description: page.description });
        if (!result.success) { setMessage({ kind: "error", text: result.error }); return; }
      } else {
        const result = await createProjectStructurePage(projectId, { title: page.title, description: page.description });
        if (!result.success) { setMessage({ kind: "error", text: result.error }); return; }
        setPages((current) => current.map((item) => item.localId === page.localId ? { ...item, ...result.page, localId: result.page.id } : item));
      }
      setMessage({ kind: "success", text: "Page enregistrée." });
    } catch (error) {
      console.error("Erreur d'enregistrement d'une page Structure :", error);
      setMessage({ kind: "error", text: "L'enregistrement de la page a échoué. Vos modifications sont conservées ; réessayez." });
    } finally {
      busyRef.current = false;
      setBusyKey(null);
    }
  };

  const removePage = async (page: StructurePage) => {
    if (busyRef.current || !window.confirm("Supprimer cette page de la structure ?")) return;
    if (!page.id) {
      setPages((current) => current.filter((item) => item.localId !== page.localId).map((item, sortOrder) => ({ ...item, sortOrder })));
      return;
    }
    busyRef.current = true;
    setBusyKey(page.localId);
    setMessage(null);
    try {
      const result = await deleteProjectStructurePage(projectId, page.id);
      if (!result.success) { setMessage({ kind: "error", text: result.error }); return; }
      setPages((current) => current.filter((item) => item.id !== page.id).map((item, sortOrder) => ({ ...item, sortOrder })));
      setMessage({ kind: "success", text: "Page supprimée." });
    } catch (error) {
      console.error("Erreur de suppression d'une page Structure :", error);
      setMessage({ kind: "error", text: "La suppression a échoué. Réessayez." });
    } finally {
      busyRef.current = false;
      setBusyKey(null);
    }
  };

  const movePage = async (index: number, direction: -1 | 1) => {
    if (busyRef.current) return;
    if (pages.some((page) => !page.id)) {
      setMessage({ kind: "error", text: "Enregistrez ou retirez les brouillons avant de réordonner les pages." });
      return;
    }
    const target = index + direction;
    if (target < 0 || target >= pages.length) return;
    const previous = pages;
    const next = [...pages];
    [next[index], next[target]] = [next[target], next[index]];
    const ordered = next.map((page, sortOrder) => ({ ...page, sortOrder }));
    setPages(ordered);
    busyRef.current = true;
    setBusyKey("page-order");
    setMessage(null);
    try {
      const result = await reorderProjectStructurePages(projectId, ordered.map((page) => page.id as string));
      if (!result.success) { setPages(previous); setMessage({ kind: "error", text: result.error }); }
      else setMessage({ kind: "success", text: "Ordre des pages mis à jour." });
    } catch (error) {
      console.error("Erreur de réorganisation des pages Structure :", error);
      setPages(previous);
      setMessage({ kind: "error", text: "Le réordonnancement a échoué ; l'ordre précédent a été restauré." });
    } finally {
      busyRef.current = false;
      setBusyKey(null);
    }
  };

  return (
    <section className="rounded-2xl border border-[#e5e5e2] bg-white p-5 sm:p-6 lg:p-7" aria-labelledby="project-structure-heading">
      <div className="mb-6">
        <p className="mb-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#999]">Case Study</p>
        <h2 id="project-structure-heading" className="text-lg font-semibold tracking-[-0.025em] text-[#111]">Structure</h2>
        <p className="mt-1 max-w-2xl text-sm leading-5 text-[#999]">Décrivez l&apos;organisation des pages ou écrans du projet.</p>
      </div>

      {message && <div className={`mb-5 rounded-xl border px-4 py-3 text-sm ${message.kind === "error" ? "border-red-200 bg-red-50 text-red-700" : "border-[#d8e7db] bg-[#f2f8f3] text-[#315f3e]"}`} role={message.kind === "error" ? "alert" : "status"}><p>{message.text}</p>{loadError && <button type="button" onClick={() => void load()} disabled={loading} className="mt-2 font-medium underline disabled:opacity-50">{loading ? "Chargement..." : "Réessayer le chargement"}</button>}</div>}

      {loading ? <p className="py-8 text-center text-sm text-[#777]" role="status">Chargement de Structure...</p> : loadError ? null : (
        <div className="space-y-6">
          <section className="rounded-2xl border border-[#e5e5e2] bg-[#fafaf9] p-4 sm:p-5" aria-labelledby="structure-general-heading">
            <div className="mb-4">
              <h3 id="structure-general-heading" className="text-sm font-semibold text-[#111]">Informations générales</h3>
              <p className="mt-1 text-xs leading-5 text-[#888]">La visibilité et la position de la section restent pilotées par les réglages Case Study.</p>
            </div>
            {!structureId && <p className="mb-4 rounded-xl border border-dashed border-[#d8d8d4] bg-white px-4 py-3 text-sm text-[#666]">Aucune donnée Structure n&apos;est enregistrée pour ce projet.</p>}
            <div className="grid gap-4">
              <label className="block text-sm font-medium text-[#222]">Titre
                <input value={heading} onChange={(event) => setHeading(event.target.value)} className={inputClass} disabled={busyKey !== null} placeholder="Ex. Structure du site" />
              </label>
              <label className="block text-sm font-medium text-[#222]">Description
                <textarea value={body} onChange={(event) => setBody(event.target.value)} className={textareaClass} disabled={busyKey !== null} placeholder="Décrivez la logique d'organisation des pages..." />
              </label>
            </div>
            <div className="mt-4 flex justify-end">
              <button type="button" onClick={() => void saveStructure()} disabled={busyKey !== null || loadError} className="min-h-10 rounded-xl bg-[#111] px-4 text-sm font-medium text-white hover:bg-[#333] disabled:opacity-50">{busyKey === "structure" ? "Enregistrement..." : structureId ? "Enregistrer Structure" : "Créer Structure"}</button>
            </div>
          </section>

          <section className="rounded-2xl border border-[#e5e5e2] p-4 sm:p-5" aria-labelledby="structure-pages-heading">
            <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <h3 id="structure-pages-heading" className="text-sm font-semibold text-[#111]">Pages / écrans</h3>
                <p className="mt-1 text-xs leading-5 text-[#888]">Listez les pages ou écrans clés et leur rôle.</p>
              </div>
              <button type="button" onClick={() => setPages((current) => [...current, newPage(current.length)])} disabled={!structureId || busyKey !== null} className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border border-[#e5e5e2] px-3.5 text-sm font-medium text-[#222] disabled:opacity-50"><HugeiconsIcon icon={Add01Icon} size={16} />Ajouter une page</button>
            </div>
            {!structureId ? <p className="rounded-xl bg-[#fafaf9] px-4 py-3 text-xs text-[#777]">Créez d&apos;abord les informations générales de Structure.</p> : pages.length === 0 ? <p className="rounded-xl border border-dashed border-[#d8d8d4] px-4 py-6 text-center text-sm text-[#777]">Aucune page. Ajoutez une page ou un écran pour documenter la structure.</p> : (
              <div className="space-y-3">
                {pages.map((page, index) => {
                  const busy = busyKey === page.localId || busyKey === "page-order";
                  return (
                    <article key={page.localId} className="rounded-xl border border-[#e5e5e2] bg-[#fafaf9] p-4">
                      <div className="mb-4 flex items-center justify-between gap-3">
                        <div className="min-w-0">
                          <p className="text-xs font-semibold uppercase tracking-[0.1em] text-[#999]">Page {String(index + 1).padStart(2, "0")}</p>
                          <p className="mt-1 truncate text-sm font-medium text-[#333]">{page.title || "Sans titre"}{page.id ? "" : " · Brouillon"}</p>
                        </div>
                        <div className="flex shrink-0 items-center gap-1">
                          <button type="button" aria-label="Déplacer la page vers le haut" disabled={index === 0 || busyKey !== null || pages.some((item) => !item.id)} onClick={() => void movePage(index, -1)} className="flex h-9 w-9 items-center justify-center rounded-lg text-[#777] hover:bg-white disabled:opacity-30"><HugeiconsIcon icon={ArrowUp01Icon} size={16} /></button>
                          <button type="button" aria-label="Déplacer la page vers le bas" disabled={index === pages.length - 1 || busyKey !== null || pages.some((item) => !item.id)} onClick={() => void movePage(index, 1)} className="flex h-9 w-9 items-center justify-center rounded-lg text-[#777] hover:bg-white disabled:opacity-30"><HugeiconsIcon icon={ArrowDown01Icon} size={16} /></button>
                          <button type="button" aria-label={`Supprimer la page ${index + 1}`} onClick={() => void removePage(page)} disabled={busyKey !== null} className="flex h-9 w-9 items-center justify-center rounded-lg text-[#999] hover:bg-red-50 hover:text-red-600 disabled:opacity-50"><HugeiconsIcon icon={Delete02Icon} size={16} /></button>
                        </div>
                      </div>
                      <div className="grid gap-4">
                        <label className="block text-sm font-medium text-[#222]">Titre
                          <input value={page.title} onChange={(event) => patchPage(page.localId, "title", event.target.value)} className={inputClass} disabled={busyKey !== null} placeholder="Ex. Page d'accueil" />
                        </label>
                        <label className="block text-sm font-medium text-[#222]">Description
                          <textarea value={page.description} onChange={(event) => patchPage(page.localId, "description", event.target.value)} className={textareaClass} disabled={busyKey !== null} placeholder="Décrivez le rôle de cette page..." />
                        </label>
                      </div>
                      <div className="mt-4 flex justify-end">
                        <button type="button" onClick={() => void savePage(page)} disabled={busyKey !== null} className="min-h-10 rounded-xl bg-[#111] px-4 text-sm font-medium text-white hover:bg-[#333] disabled:opacity-50">{busy ? "Enregistrement..." : page.id ? "Enregistrer la page" : "Créer la page"}</button>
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
