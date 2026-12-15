"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { getGalleryImageUrl } from "@/lib/gallery-image-url";
import {
  createOrReuseProjectMedia,
  deleteUnusedProjectMedia,
  getProjectMedia,
  synchronizeProjectGalleryMedia,
  setProjectMediaPlacement,
  updateProjectMedia,
} from "./actions";

export type ProjectMediaItem = {
  id: string;
  url: string;
  alt: string | null;
  title: string | null;
  width: number | null;
  height: number | null;
  usage: string[];
  deletable: boolean;
};

type Props = {
  projectId: string;
  refreshKey?: number;
  onAddToGallery: (item: ProjectMediaItem) => void;
  onMetadataSaved: (item: ProjectMediaItem, previousUrl: string) => void;
  onSelectMedia?: (item: ProjectMediaItem) => Promise<boolean>;
};

const inputClass = "min-h-10 w-full rounded-xl border border-[#d8d8d4] bg-white px-3 py-2 text-sm text-[#111] outline-none focus:border-[#777]";

export function ProjectMediaManager({ projectId, refreshKey = 0, onAddToGallery, onMetadataSaved, onSelectMedia }: Props) {
  const [items, setItems] = useState<ProjectMediaItem[]>([]);
  const [coverMediaId, setCoverMediaId] = useState<string | null>(null);
  const [mainVisualMediaId, setMainVisualMediaId] = useState<string | null>(null);
  const [url, setUrl] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [syncing, setSyncing] = useState(false);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const result = await getProjectMedia(projectId);
      if (result.success) {
        setItems(result.items);
        setCoverMediaId(result.coverMediaId);
        setMainVisualMediaId(result.mainVisualMediaId);
      } else {
        setMessage(result.error);
      }
    } catch (error) {
      console.error("Impossible de charger les médias du projet :", error);
      setMessage("Le chargement des médias a échoué. Réessayez.");
    } finally {
      setLoading(false);
    }
  }, [projectId]);

  useEffect(() => {
    const timer = window.setTimeout(() => { void refresh(); }, 0);
    return () => window.clearTimeout(timer);
  }, [projectId, refreshKey, refresh]);

  const addMedia = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const cleanUrl = url.trim();
    if (!cleanUrl) return;
    if (busyId || syncing) return;
    setBusyId("new");
    try {
      const result = await createOrReuseProjectMedia(projectId, { url: cleanUrl, title: cleanUrl.split("/").pop() || "Visuel" });
      if (!result.success) setMessage(result.error);
      else {
        setUrl("");
        setMessage("Média ajouté ou réutilisé dans le projet.");
        await refresh();
      }
    } catch (error) {
      console.error("Impossible d’ajouter le média :", error);
      setMessage("L’ajout du média a échoué. Vérifiez votre connexion puis réessayez.");
    } finally {
      setBusyId(null);
    }
  };

  const saveMetadata = async (item: ProjectMediaItem, form: HTMLFormElement) => {
    const formData = new FormData(form);
    if (busyId || syncing) return;
    setBusyId(item.id);
    try {
      const next = {
        url: String(formData.get("url") ?? "").trim(),
        title: String(formData.get("title") ?? "") || null,
        alt: String(formData.get("alt") ?? "") || null,
        width: String(formData.get("width") ?? "") ? Number(formData.get("width")) : null,
        height: String(formData.get("height") ?? "") ? Number(formData.get("height")) : null,
      };
      const result = await updateProjectMedia(projectId, item.id, next);
      if (result.success) {
        onMetadataSaved({ ...item, ...next }, item.url);
        setMessage("Métadonnées enregistrées.");
      } else setMessage(result.error);
      await refresh();
    } catch (error) {
      console.error("Impossible d’enregistrer les métadonnées :", error);
      setMessage("L’enregistrement des métadonnées a échoué. Réessayez.");
    } finally {
      setBusyId(null);
    }
  };

  const selectPlacement = async (item: ProjectMediaItem, placement: "cover" | "mainVisual") => {
    if (busyId || syncing) return;
    setBusyId(item.id);
    try {
      const result = await setProjectMediaPlacement(projectId, placement, item.id);
      setMessage(result.success ? (placement === "cover" ? "Couverture liée. La couverture historique reste intacte." : "Visuel principal sélectionné.") : result.error);
      await refresh();
    } catch (error) {
      console.error("Impossible d’affecter le média :", error);
      setMessage("L’affectation du média a échoué. Réessayez.");
    } finally { setBusyId(null); }
  };

  const clearPlacement = async (placement: "cover" | "mainVisual") => {
    if (busyId || syncing) return;
    setBusyId(placement);
    try {
      const result = await setProjectMediaPlacement(projectId, placement, null);
      setMessage(result.success ? "Association retirée. Le média reste dans le référentiel." : result.error);
      await refresh();
    } catch (error) {
      console.error("Impossible de retirer l’association :", error);
      setMessage("Le retrait de l’association a échoué. Réessayez.");
    } finally { setBusyId(null); }
  };

  const removeMedia = async (item: ProjectMediaItem) => {
    if (busyId || syncing) return;
    setBusyId(item.id);
    try {
      const result = await deleteUnusedProjectMedia(projectId, item.id);
      setMessage(result.success ? "Média supprimé du référentiel." : result.error);
      await refresh();
    } catch (error) {
      console.error("Impossible de supprimer le média :", error);
      setMessage("La suppression du média a échoué. Vérifiez ses usages puis réessayez.");
    } finally { setBusyId(null); }
  };

  const retrySynchronization = async () => {
    if (syncing || busyId) return;
    setSyncing(true);
    setMessage(null);
    try {
      const result = await synchronizeProjectGalleryMedia(projectId);
      setMessage(result.success ? `Synchronisation terminée : ${result.count} image(s) traitée(s).` : `Synchronisation échouée : ${result.error}`);
      if (result.success) await refresh();
    } catch (error) {
      console.error("Échec de synchronisation des médias :", error);
      setMessage("Synchronisation échouée. Vérifiez votre connexion puis relancez-la.");
    } finally { setSyncing(false); }
  };

  return (
    <section className="rounded-2xl border border-[#e5e5e2] bg-white p-5 sm:p-6 lg:p-7">
      <div className="mb-5">
        <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#E30613]">Référentiel du projet</p>
        <h2 className="mt-1 text-lg font-semibold tracking-[-0.02em] text-[#111]">Médias Case Study</h2>
        <p className="mt-1 text-sm leading-6 text-[#777]">Les médias peuvent être partagés entre la couverture, le visuel principal et la galerie. Retirer un usage ne supprime jamais le média.</p>
      </div>

      <form onSubmit={addMedia} className="mb-4 flex flex-col gap-2 sm:flex-row">
        <input aria-label="URL du média" className={inputClass} type="text" inputMode="url" value={url} onChange={(event) => setUrl(event.target.value)} placeholder="URL ImageKit ou chemin /api/gallery/..." />
        <button disabled={busyId !== null || syncing} className="min-h-10 shrink-0 rounded-xl bg-[#111] px-4 text-sm font-medium text-white disabled:opacity-50" type="submit">{busyId === "new" ? "Ajout…" : "Ajouter l’URL"}</button>
      </form>
      <button type="button" onClick={() => void refresh()} disabled={loading || busyId !== null || syncing} className="mb-4 min-h-9 rounded-lg border border-[#d8d8d4] bg-white px-3 text-xs font-medium text-[#222] disabled:opacity-50">{loading ? "Actualisation…" : "Actualiser les médias"}</button>
      {message && <p role={message.toLowerCase().includes("échou") || message.toLowerCase().includes("impossible") ? "alert" : "status"} className="mb-4 rounded-xl bg-[#fafaf9] px-3 py-2 text-sm text-[#555]">{message}</p>}
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <button type="button" onClick={() => void retrySynchronization()} disabled={syncing || busyId !== null} className="min-h-9 rounded-lg border border-[#d8d8d4] bg-white px-3 text-xs font-medium text-[#222] disabled:opacity-50">{syncing ? "Synchronisation…" : "Synchroniser la galerie"}</button>
        <span className="text-xs text-[#777]">Cette opération relie les entrées historiques sans modifier le contenu du projet.</span>
      </div>
      {loading ? <p className="py-8 text-center text-sm text-[#777]">Chargement des médias…</p> : items.length === 0 ? (
        <p className="rounded-xl border border-dashed border-[#d8d8d4] px-4 py-8 text-center text-sm text-[#777]">Aucun média lié à ce projet. Ajoutez une URL ou choisissez un visuel dans la bibliothèque existante.</p>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {items.map((item) => (
            <article key={item.id} className="overflow-hidden rounded-xl border border-[#e5e5e2] bg-[#fafaf9]">
              <div className="relative aspect-[16/10] bg-[#efefec]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={getGalleryImageUrl(item.url)} alt={item.alt || item.title || "Aperçu du média"} className="h-full w-full object-cover" loading="lazy" />
              </div>
              <form className="space-y-2 p-3" onSubmit={(event) => { event.preventDefault(); void saveMetadata(item, event.currentTarget); }}>
                <label className="block text-xs font-medium text-[#666]">URL<input name="url" defaultValue={item.url} className={inputClass} maxLength={2048} /></label>
                <div className="grid grid-cols-2 gap-2">
                  <label className="block text-xs font-medium text-[#666]">Titre<input name="title" defaultValue={item.title ?? ""} className={inputClass} maxLength={300} /></label>
                  <label className="block text-xs font-medium text-[#666]">Texte alternatif<input name="alt" defaultValue={item.alt ?? ""} className={inputClass} maxLength={500} /></label>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <label className="block text-xs font-medium text-[#666]">Largeur<input name="width" type="number" min="1" max="50000" defaultValue={item.width ?? ""} className={inputClass} /></label>
                  <label className="block text-xs font-medium text-[#666]">Hauteur<input name="height" type="number" min="1" max="50000" defaultValue={item.height ?? ""} className={inputClass} /></label>
                </div>
                <p className="text-xs text-[#777]">Utilisations : {item.usage.length ? item.usage.join(" · ") : "Aucune"}</p>
                <div className="flex flex-wrap gap-2 pt-1">
                  {onSelectMedia && <button type="button" onClick={async () => { if (busyId || syncing) return; setBusyId(item.id); try { const selected = await onSelectMedia(item); setMessage(selected ? "Média associé à la décision." : "Impossible d’associer le média. Corrigez le problème puis réessayez."); } catch (error) { console.error("Impossible d’associer le média à la décision :", error); setMessage("L’association du média a échoué. Réessayez."); } finally { setBusyId(null); } }} disabled={busyId !== null || syncing} className="min-h-9 rounded-lg border border-[#d8d8d4] bg-white px-3 text-xs font-medium text-[#222] disabled:opacity-50">{busyId === item.id ? "Association…" : "Associer à la décision"}</button>}
                  <button type="submit" disabled={busyId !== null || syncing} className="min-h-9 rounded-lg border border-[#d8d8d4] bg-white px-3 text-xs font-medium text-[#222] disabled:opacity-50">Enregistrer</button>
                  <button type="button" onClick={() => void selectPlacement(item, "cover")} disabled={busyId !== null || syncing} className={`min-h-9 rounded-lg px-3 text-xs font-medium ${coverMediaId === item.id ? "bg-[#111] text-white" : "border border-[#d8d8d4] bg-white text-[#222]"}`}>{coverMediaId === item.id ? "Couverture ✓" : "Définir couverture"}</button>
                  <button type="button" onClick={() => void selectPlacement(item, "mainVisual")} disabled={busyId !== null || syncing} className={`min-h-9 rounded-lg px-3 text-xs font-medium ${mainVisualMediaId === item.id ? "bg-[#111] text-white" : "border border-[#d8d8d4] bg-white text-[#222]"}`}>{mainVisualMediaId === item.id ? "Visuel principal ✓" : "Définir visuel principal"}</button>
                  <button type="button" onClick={() => onAddToGallery(item)} disabled={busyId !== null || syncing} className="min-h-9 rounded-lg border border-[#d8d8d4] bg-white px-3 text-xs font-medium text-[#222] disabled:opacity-50">Ajouter à la galerie</button>
                  <button type="button" onClick={() => void removeMedia(item)} disabled={!item.deletable || busyId !== null || syncing} title={item.deletable ? "Supprimer ce média" : `Utilisé : ${item.usage.join(", ")}`} className="min-h-9 rounded-lg border border-red-200 bg-white px-3 text-xs font-medium text-red-700 disabled:cursor-not-allowed disabled:opacity-40">Supprimer</button>
                </div>
              </form>
            </article>
          ))}
        </div>
      )}
      {(coverMediaId || mainVisualMediaId) && (
        <div className="mt-4 flex flex-wrap gap-3 text-xs text-[#666]">
          {coverMediaId && <button type="button" disabled={busyId !== null || syncing} onClick={() => void clearPlacement("cover")} className="underline underline-offset-4 disabled:opacity-50">Retirer l’association de couverture</button>}
          {mainVisualMediaId && <button type="button" disabled={busyId !== null || syncing} onClick={() => void clearPlacement("mainVisual")} className="underline underline-offset-4 disabled:opacity-50">Retirer l’association du visuel principal</button>}
        </div>
      )}
    </section>
  );
}
