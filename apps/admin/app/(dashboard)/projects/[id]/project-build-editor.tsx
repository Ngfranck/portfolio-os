"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Add01Icon, ArrowDown01Icon, ArrowUp01Icon, Delete02Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  createProjectBuildNote,
  deleteProjectBuildNote,
  getProjectBuild,
  reorderProjectBuildNotes,
  saveProjectBuild,
  updateProjectBuildNote,
} from "./actions";

type BuildNote = {
  id: string | null;
  localId: string;
  title: string;
  text: string;
  sortOrder: number;
};

const inputClass = "mt-2 min-h-10 w-full rounded-xl border border-[#d8d8d4] bg-white px-3 py-2 text-sm text-[#111] outline-none focus:border-[#777]";
const textareaClass = `${inputClass} min-h-28 resize-y leading-6`;

function newNote(sortOrder: number): BuildNote {
  return { id: null, localId: `build-note-${crypto.randomUUID()}`, title: "", text: "", sortOrder };
}

export function ProjectBuildEditor({ projectId }: { projectId: string }) {
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [buildId, setBuildId] = useState<string | null>(null);
  const [heading, setHeading] = useState("");
  const [body, setBody] = useState("");
  const [notes, setNotes] = useState<BuildNote[]>([]);
  const [busyKey, setBusyKey] = useState<string | null>(null);
  const [message, setMessage] = useState<{ kind: "success" | "error"; text: string } | null>(null);
  const busyRef = useRef(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const result = await getProjectBuild(projectId);
      if (!result.success) {
        setLoadError(true);
        setMessage({ kind: "error", text: result.error });
        return;
      }
      const build = result.build;
      setBuildId(build?.id ?? null);
      setHeading(build?.heading ?? "");
      setBody(build?.body ?? "");
      setNotes(build?.notes.map((note) => ({ ...note, localId: note.id })) ?? []);
      setLoadError(false);
      setMessage(null);
    } catch (error) {
      console.error("Erreur de chargement Build :", error);
      setLoadError(true);
      setMessage({ kind: "error", text: "Le chargement Build a échoué. Réessayez." });
    } finally {
      setLoading(false);
    }
  }, [projectId]);

  useEffect(() => {
    const timer = window.setTimeout(() => { void load(); }, 0);
    return () => window.clearTimeout(timer);
  }, [load]);

  const saveBuild = async () => {
    if (busyRef.current) return;
    busyRef.current = true;
    setBusyKey("build");
    setMessage(null);
    try {
      const result = await saveProjectBuild(projectId, { heading, body });
      if (!result.success) {
        setMessage({ kind: "error", text: result.error });
        return;
      }
      setBuildId(result.id);
      setMessage({ kind: "success", text: result.created ? "Informations Build créées." : "Informations Build enregistrées." });
    } catch (error) {
      console.error("Erreur d’enregistrement Build :", error);
      setMessage({ kind: "error", text: "L’enregistrement Build a échoué. Vos modifications sont conservées ; réessayez." });
    } finally {
      busyRef.current = false;
      setBusyKey(null);
    }
  };

  const patchNote = (localId: string, field: "title" | "text", value: string) => {
    setNotes((current) => current.map((note) => note.localId === localId ? { ...note, [field]: value } : note));
  };

  const saveNote = async (note: BuildNote) => {
    if (busyRef.current) return;
    if (!note.title.trim() || !note.text.trim()) {
      setMessage({ kind: "error", text: "Renseignez le titre et le contenu de la note." });
      return;
    }
    busyRef.current = true;
    setBusyKey(note.localId);
    setMessage(null);
    try {
      if (note.id) {
        const result = await updateProjectBuildNote(projectId, note.id, { title: note.title, text: note.text });
        if (!result.success) {
          setMessage({ kind: "error", text: result.error });
          return;
        }
      } else {
        const result = await createProjectBuildNote(projectId, { title: note.title, text: note.text });
        if (!result.success) {
          setMessage({ kind: "error", text: result.error });
          return;
        }
        setNotes((current) => current.map((item) => item.localId === note.localId ? { ...item, ...result.note, localId: result.note.id } : item));
      }
      setMessage({ kind: "success", text: "Note Build enregistrée." });
    } catch (error) {
      console.error("Erreur d’enregistrement d’une note Build :", error);
      setMessage({ kind: "error", text: "L’enregistrement de la note a échoué. Vos modifications sont conservées ; réessayez." });
    } finally {
      busyRef.current = false;
      setBusyKey(null);
    }
  };

  const removeNote = async (note: BuildNote) => {
    if (busyRef.current || !window.confirm("Supprimer cette note Build ?")) return;
    if (!note.id) {
      setNotes((current) => current.filter((item) => item.localId !== note.localId).map((item, sortOrder) => ({ ...item, sortOrder })));
      return;
    }
    busyRef.current = true;
    setBusyKey(note.localId);
    setMessage(null);
    try {
      const result = await deleteProjectBuildNote(projectId, note.id);
      if (!result.success) {
        setMessage({ kind: "error", text: result.error });
        return;
      }
      setNotes((current) => current.filter((item) => item.id !== note.id).map((item, sortOrder) => ({ ...item, sortOrder })));
      setMessage({ kind: "success", text: "Note Build supprimée." });
    } catch (error) {
      console.error("Erreur de suppression d’une note Build :", error);
      setMessage({ kind: "error", text: "La suppression a échoué. Réessayez." });
    } finally {
      busyRef.current = false;
      setBusyKey(null);
    }
  };

  const moveNote = async (index: number, direction: -1 | 1) => {
    if (busyRef.current) return;
    if (notes.some((note) => !note.id)) {
      setMessage({ kind: "error", text: "Enregistrez ou retirez les notes en brouillon avant de les réordonner." });
      return;
    }
    const target = index + direction;
    if (target < 0 || target >= notes.length) return;
    const previous = notes;
    const next = [...notes];
    [next[index], next[target]] = [next[target], next[index]];
    const ordered = next.map((note, sortOrder) => ({ ...note, sortOrder }));
    setNotes(ordered);
    busyRef.current = true;
    setBusyKey("note-order");
    setMessage(null);
    try {
      const result = await reorderProjectBuildNotes(projectId, ordered.map((note) => note.id as string));
      if (!result.success) {
        setNotes(previous);
        setMessage({ kind: "error", text: result.error });
      } else setMessage({ kind: "success", text: "Ordre des notes mis à jour." });
    } catch (error) {
      console.error("Erreur de réorganisation des notes Build :", error);
      setNotes(previous);
      setMessage({ kind: "error", text: "Le réordonnancement a échoué ; l’ordre précédent a été restauré." });
    } finally {
      busyRef.current = false;
      setBusyKey(null);
    }
  };

  return (
    <section className="rounded-2xl border border-[#e5e5e2] bg-white p-5 sm:p-6 lg:p-7" aria-labelledby="project-build-heading">
      <div className="mb-6">
        <p className="mb-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#999]">Case Study</p>
        <h2 id="project-build-heading" className="text-lg font-semibold tracking-[-0.025em] text-[#111]">Build</h2>
        <p className="mt-1 max-w-2xl text-sm leading-5 text-[#999]">Présentez les choix de réalisation et les détails techniques du projet.</p>
      </div>

      {message && <div className={`mb-5 rounded-xl border px-4 py-3 text-sm ${message.kind === "error" ? "border-red-200 bg-red-50 text-red-700" : "border-[#d8e7db] bg-[#f2f8f3] text-[#315f3e]"}`} role={message.kind === "error" ? "alert" : "status"}><p>{message.text}</p>{loadError && <button type="button" onClick={() => void load()} disabled={loading} className="mt-2 font-medium underline disabled:opacity-50">{loading ? "Chargement…" : "Réessayer le chargement"}</button>}</div>}

      {loading ? <p className="py-8 text-center text-sm text-[#777]" role="status">Chargement Build…</p> : loadError ? null : (
        <div className="space-y-6">
          <section className="rounded-2xl border border-[#e5e5e2] bg-[#fafaf9] p-4 sm:p-5" aria-labelledby="build-general-heading">
            <div className="mb-4"><h3 id="build-general-heading" className="text-sm font-semibold text-[#111]">Informations générales</h3><p className="mt-1 text-xs leading-5 text-[#888]">La visibilité et la position de la section restent pilotées par les réglages Case Study.</p></div>
            {!buildId && <p className="mb-4 rounded-xl border border-dashed border-[#d8d8d4] bg-white px-4 py-3 text-sm text-[#666]">Aucune donnée Build n’est enregistrée pour ce projet.</p>}
            <div className="grid gap-4"><label className="block text-sm font-medium text-[#222]">Titre<input value={heading} onChange={(event) => setHeading(event.target.value)} className={inputClass} disabled={busyKey !== null} /></label><label className="block text-sm font-medium text-[#222]">Description<textarea value={body} onChange={(event) => setBody(event.target.value)} className={textareaClass} disabled={busyKey !== null} /></label></div>
            <div className="mt-4 flex justify-end"><button type="button" onClick={() => void saveBuild()} disabled={busyKey !== null || loadError} className="min-h-10 rounded-xl bg-[#111] px-4 text-sm font-medium text-white hover:bg-[#333] disabled:opacity-50">{busyKey === "build" ? "Enregistrement…" : buildId ? "Enregistrer Build" : "Créer Build"}</button></div>
          </section>

          <section className="rounded-2xl border border-[#e5e5e2] p-4 sm:p-5" aria-labelledby="build-notes-heading">
            <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between"><div><h3 id="build-notes-heading" className="text-sm font-semibold text-[#111]">Notes de construction</h3><p className="mt-1 text-xs leading-5 text-[#888]">Ajoutez des explications complémentaires sur la réalisation.</p></div><button type="button" onClick={() => setNotes((current) => [...current, newNote(current.length)])} disabled={!buildId || busyKey !== null} className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border border-[#e5e5e2] px-3.5 text-sm font-medium text-[#222] disabled:opacity-50"><HugeiconsIcon icon={Add01Icon} size={16} />Ajouter une note</button></div>
            {!buildId ? <p className="rounded-xl bg-[#fafaf9] px-4 py-3 text-xs text-[#777]">Créez d’abord les informations générales Build.</p> : notes.length === 0 ? <p className="rounded-xl border border-dashed border-[#d8d8d4] px-4 py-6 text-center text-sm text-[#777]">Aucune note. Ajoutez une note pour détailler la construction du projet.</p> : (
              <div className="space-y-3">{notes.map((note, index) => {
                const busy = busyKey === note.localId || busyKey === "note-order";
                return <article key={note.localId} className="rounded-xl border border-[#e5e5e2] bg-[#fafaf9] p-4">
                  <div className="mb-4 flex items-center justify-between gap-3"><div className="min-w-0"><p className="text-xs font-semibold uppercase tracking-[0.1em] text-[#999]">Note {String(index + 1).padStart(2, "0")}</p><p className="mt-1 truncate text-sm font-medium text-[#333]">{note.title || "Sans titre"}{note.id ? "" : " · Brouillon"}</p></div><div className="flex shrink-0 items-center gap-1"><button type="button" aria-label="Déplacer la note vers le haut" disabled={index === 0 || busyKey !== null || notes.some((item) => !item.id)} onClick={() => void moveNote(index, -1)} className="flex h-9 w-9 items-center justify-center rounded-lg text-[#777] hover:bg-white disabled:opacity-30"><HugeiconsIcon icon={ArrowUp01Icon} size={16} /></button><button type="button" aria-label="Déplacer la note vers le bas" disabled={index === notes.length - 1 || busyKey !== null || notes.some((item) => !item.id)} onClick={() => void moveNote(index, 1)} className="flex h-9 w-9 items-center justify-center rounded-lg text-[#777] hover:bg-white disabled:opacity-30"><HugeiconsIcon icon={ArrowDown01Icon} size={16} /></button><button type="button" aria-label={`Supprimer la note ${index + 1}`} onClick={() => void removeNote(note)} disabled={busyKey !== null} className="flex h-9 w-9 items-center justify-center rounded-lg text-[#999] hover:bg-red-50 hover:text-red-600 disabled:opacity-50"><HugeiconsIcon icon={Delete02Icon} size={16} /></button></div></div>
                  <div className="grid gap-4"><label className="block text-sm font-medium text-[#222]">Titre<input value={note.title} onChange={(event) => patchNote(note.localId, "title", event.target.value)} className={inputClass} disabled={busyKey !== null} /></label><label className="block text-sm font-medium text-[#222]">Texte<textarea value={note.text} onChange={(event) => patchNote(note.localId, "text", event.target.value)} className={textareaClass} disabled={busyKey !== null} /></label></div>
                  <div className="mt-4 flex justify-end"><button type="button" onClick={() => void saveNote(note)} disabled={busyKey !== null} className="min-h-10 rounded-xl bg-[#111] px-4 text-sm font-medium text-white hover:bg-[#333] disabled:opacity-50">{busy ? "Enregistrement…" : note.id ? "Enregistrer la note" : "Créer la note"}</button></div>
                </article>;
              })}</div>
            )}
          </section>
        </div>
      )}
    </section>
  );
}
