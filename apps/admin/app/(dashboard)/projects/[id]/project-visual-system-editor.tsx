"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Add01Icon, ArrowDown01Icon, ArrowUp01Icon, Delete02Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  createProjectVisualColor,
  createProjectVisualFont,
  deleteProjectVisualColor,
  deleteProjectVisualFont,
  getProjectVisualSystem,
  reorderProjectVisualColors,
  reorderProjectVisualFonts,
  saveProjectVisualSystem,
  updateProjectVisualColor,
  updateProjectVisualFont,
} from "./actions";

type FontStyle = "DISPLAY" | "HEADING" | "BODY" | "CAPTION";
type ColorItem = { id: string | null; localId: string; name: string; hex: string; sortOrder: number };
type FontItem = { id: string | null; localId: string; name: string; use: string; sample: string; style: FontStyle; sortOrder: number };

const inputClass = "mt-2 min-h-10 w-full rounded-xl border border-[#d8d8d4] bg-white px-3 py-2 text-sm text-[#111] outline-none focus:border-[#777]";
const textareaClass = `${inputClass} min-h-28 resize-y leading-6`;
const fontStyles: Array<{ value: FontStyle; label: string }> = [
  { value: "DISPLAY", label: "Display" },
  { value: "HEADING", label: "Heading" },
  { value: "BODY", label: "Body" },
  { value: "CAPTION", label: "Caption" },
];

function newColor(sortOrder: number): ColorItem {
  return { id: null, localId: `color-${crypto.randomUUID()}`, name: "", hex: "", sortOrder };
}

function newFont(sortOrder: number): FontItem {
  return { id: null, localId: `font-${crypto.randomUUID()}`, name: "", use: "", sample: "", style: "BODY", sortOrder };
}

export function ProjectVisualSystemEditor({ projectId }: { projectId: string }) {
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [systemId, setSystemId] = useState<string | null>(null);
  const [heading, setHeading] = useState("");
  const [body, setBody] = useState("");
  const [colors, setColors] = useState<ColorItem[]>([]);
  const [fonts, setFonts] = useState<FontItem[]>([]);
  const [busyKey, setBusyKey] = useState<string | null>(null);
  const [message, setMessage] = useState<{ kind: "success" | "error"; text: string } | null>(null);
  const busyRef = useRef(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const result = await getProjectVisualSystem(projectId);
      if (!result.success) {
        setLoadError(true);
        setMessage({ kind: "error", text: result.error });
        return;
      }
      setLoadError(false);
      setSystemId(result.system?.id ?? null);
      setHeading(result.system?.heading ?? "");
      setBody(result.system?.body ?? "");
      setColors(result.system?.colors.map((item) => ({ ...item, localId: item.id })) ?? []);
      setFonts(result.system?.fonts.map((item) => ({ ...item, localId: item.id })) ?? []);
      setMessage(null);
    } catch (error) {
      console.error("Erreur de chargement du système visuel :", error);
      setLoadError(true);
      setMessage({ kind: "error", text: "Le chargement du système visuel a échoué. Réessayez." });
    } finally {
      setLoading(false);
    }
  }, [projectId]);

  useEffect(() => {
    const timer = window.setTimeout(() => { void load(); }, 0);
    return () => window.clearTimeout(timer);
  }, [load]);

  const saveSystem = async () => {
    if (busyRef.current) return;
    busyRef.current = true;
    setBusyKey("system");
    setMessage(null);
    try {
      const result = await saveProjectVisualSystem(projectId, { heading, body });
      if (!result.success) {
        setMessage({ kind: "error", text: result.error });
        return;
      }
      setSystemId(result.id);
      setMessage({ kind: "success", text: result.created ? "Système visuel créé." : "Informations du système visuel enregistrées." });
    } catch (error) {
      console.error("Erreur d’enregistrement du système visuel :", error);
      setMessage({ kind: "error", text: "L’enregistrement a échoué. Vos modifications sont conservées dans le formulaire ; réessayez." });
    } finally {
      busyRef.current = false;
      setBusyKey(null);
    }
  };

  const patchColor = (localId: string, field: "name" | "hex", value: string) => {
    setColors((current) => current.map((item) => item.localId === localId ? { ...item, [field]: value } : item));
  };

  const saveColor = async (item: ColorItem) => {
    if (busyRef.current) return;
    if (!item.name.trim() || !item.hex.trim()) {
      setMessage({ kind: "error", text: "Renseignez le nom et la valeur de la couleur." });
      return;
    }
    busyRef.current = true;
    setBusyKey(item.localId);
    setMessage(null);
    try {
      if (item.id) {
        const result = await updateProjectVisualColor(projectId, item.id, { name: item.name, hex: item.hex });
        if (!result.success) {
          setMessage({ kind: "error", text: result.error });
          return;
        }
      } else {
        const result = await createProjectVisualColor(projectId, { name: item.name, hex: item.hex });
        if (!result.success) {
          setMessage({ kind: "error", text: result.error });
          return;
        }
        setColors((current) => current.map((color) => color.localId === item.localId ? { ...color, ...result.item, localId: result.item.id } : color));
      }
      setMessage({ kind: "success", text: "Couleur enregistrée." });
    } catch (error) {
      console.error("Erreur d’enregistrement d’une couleur :", error);
      setMessage({ kind: "error", text: "L’enregistrement de la couleur a échoué. Réessayez." });
    } finally {
      busyRef.current = false;
      setBusyKey(null);
    }
  };

  const removeColor = async (item: ColorItem) => {
    if (busyRef.current || !window.confirm("Supprimer cette couleur de la palette ?")) return;
    if (!item.id) {
      setColors((current) => current.filter((color) => color.localId !== item.localId).map((color, sortOrder) => ({ ...color, sortOrder })));
      return;
    }
    busyRef.current = true;
    setBusyKey(item.localId);
    setMessage(null);
    try {
      const result = await deleteProjectVisualColor(projectId, item.id);
      if (!result.success) {
        setMessage({ kind: "error", text: result.error });
        return;
      }
      setColors((current) => current.filter((color) => color.id !== item.id).map((color, sortOrder) => ({ ...color, sortOrder })));
      setMessage({ kind: "success", text: "Couleur supprimée." });
    } catch (error) {
      console.error("Erreur de suppression d’une couleur :", error);
      setMessage({ kind: "error", text: "La suppression de la couleur a échoué. Réessayez." });
    } finally {
      busyRef.current = false;
      setBusyKey(null);
    }
  };

  const moveColor = async (index: number, direction: -1 | 1) => {
    if (busyRef.current) return;
    if (colors.some((item) => !item.id)) {
      setMessage({ kind: "error", text: "Enregistrez ou retirez les couleurs en brouillon avant de les réordonner." });
      return;
    }
    const target = index + direction;
    if (target < 0 || target >= colors.length) return;
    const previous = colors;
    const next = [...colors];
    [next[index], next[target]] = [next[target], next[index]];
    const ordered = next.map((item, sortOrder) => ({ ...item, sortOrder }));
    setColors(ordered);
    busyRef.current = true;
    setBusyKey("color-order");
    try {
      const result = await reorderProjectVisualColors(projectId, ordered.map((item) => item.id as string));
      if (!result.success) {
        setColors(previous);
        setMessage({ kind: "error", text: result.error });
      } else setMessage({ kind: "success", text: "Ordre des couleurs mis à jour." });
    } catch (error) {
      console.error("Erreur de réorganisation de la palette :", error);
      setColors(previous);
      setMessage({ kind: "error", text: "Le réordonnancement a échoué ; l’ordre précédent a été restauré." });
    } finally {
      busyRef.current = false;
      setBusyKey(null);
    }
  };

  const patchFont = (localId: string, field: "name" | "use" | "sample" | "style", value: string) => {
    setFonts((current) => current.map((item) => item.localId === localId ? { ...item, [field]: value } : item));
  };

  const saveFont = async (item: FontItem) => {
    if (busyRef.current) return;
    if (!item.name.trim() || !item.use.trim() || !item.sample.trim()) {
      setMessage({ kind: "error", text: "Renseignez le nom, l’usage et le spécimen de la typographie." });
      return;
    }
    busyRef.current = true;
    setBusyKey(item.localId);
    setMessage(null);
    try {
      const data = { name: item.name, use: item.use, sample: item.sample, style: item.style };
      if (item.id) {
        const result = await updateProjectVisualFont(projectId, item.id, data);
        if (!result.success) {
          setMessage({ kind: "error", text: result.error });
          return;
        }
      } else {
        const result = await createProjectVisualFont(projectId, data);
        if (!result.success) {
          setMessage({ kind: "error", text: result.error });
          return;
        }
        setFonts((current) => current.map((font) => font.localId === item.localId ? { ...font, ...result.item, localId: result.item.id } : font));
      }
      setMessage({ kind: "success", text: "Typographie enregistrée." });
    } catch (error) {
      console.error("Erreur d’enregistrement d’une typographie :", error);
      setMessage({ kind: "error", text: "L’enregistrement de la typographie a échoué. Réessayez." });
    } finally {
      busyRef.current = false;
      setBusyKey(null);
    }
  };

  const removeFont = async (item: FontItem) => {
    if (busyRef.current || !window.confirm("Supprimer cette typographie du système visuel ?")) return;
    if (!item.id) {
      setFonts((current) => current.filter((font) => font.localId !== item.localId).map((font, sortOrder) => ({ ...font, sortOrder })));
      return;
    }
    busyRef.current = true;
    setBusyKey(item.localId);
    setMessage(null);
    try {
      const result = await deleteProjectVisualFont(projectId, item.id);
      if (!result.success) {
        setMessage({ kind: "error", text: result.error });
        return;
      }
      setFonts((current) => current.filter((font) => font.id !== item.id).map((font, sortOrder) => ({ ...font, sortOrder })));
      setMessage({ kind: "success", text: "Typographie supprimée." });
    } catch (error) {
      console.error("Erreur de suppression d’une typographie :", error);
      setMessage({ kind: "error", text: "La suppression de la typographie a échoué. Réessayez." });
    } finally {
      busyRef.current = false;
      setBusyKey(null);
    }
  };

  const moveFont = async (index: number, direction: -1 | 1) => {
    if (busyRef.current) return;
    if (fonts.some((item) => !item.id)) {
      setMessage({ kind: "error", text: "Enregistrez ou retirez les typographies en brouillon avant de les réordonner." });
      return;
    }
    const target = index + direction;
    if (target < 0 || target >= fonts.length) return;
    const previous = fonts;
    const next = [...fonts];
    [next[index], next[target]] = [next[target], next[index]];
    const ordered = next.map((item, sortOrder) => ({ ...item, sortOrder }));
    setFonts(ordered);
    busyRef.current = true;
    setBusyKey("font-order");
    setMessage(null);
    try {
      const result = await reorderProjectVisualFonts(projectId, ordered.map((item) => item.id as string));
      if (!result.success) {
        setFonts(previous);
        setMessage({ kind: "error", text: result.error });
      } else setMessage({ kind: "success", text: "Ordre des typographies mis à jour." });
    } catch (error) {
      console.error("Erreur de réorganisation des typographies :", error);
      setFonts(previous);
      setMessage({ kind: "error", text: "Le réordonnancement a échoué ; l’ordre précédent a été restauré." });
    } finally {
      busyRef.current = false;
      setBusyKey(null);
    }
  };

  return (
    <section className="rounded-2xl border border-[#e5e5e2] bg-white p-5 sm:p-6 lg:p-7" aria-labelledby="project-visual-system-heading">
      <div className="mb-6">
        <p className="mb-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#999]">Case Study</p>
        <h2 id="project-visual-system-heading" className="text-lg font-semibold tracking-[-0.025em] text-[#111]">Système visuel</h2>
        <p className="mt-1 max-w-2xl text-sm leading-5 text-[#999]">Documentez les principes, les couleurs et les typographies du projet.</p>
      </div>

      {message && <div className={`mb-5 rounded-xl border px-4 py-3 text-sm ${message.kind === "error" ? "border-red-200 bg-red-50 text-red-700" : "border-[#d8e7db] bg-[#f2f8f3] text-[#315f3e]"}`} role={message.kind === "error" ? "alert" : "status"}><p>{message.text}</p>{loadError && <button type="button" onClick={() => void load()} disabled={loading} className="mt-2 font-medium underline disabled:opacity-50">{loading ? "Chargement…" : "Réessayer le chargement"}</button>}</div>}

      {loading ? <p className="py-8 text-center text-sm text-[#777]" role="status">Chargement du système visuel…</p> : loadError ? null : (
        <div className="space-y-6">
          <section className="rounded-2xl border border-[#e5e5e2] bg-[#fafaf9] p-4 sm:p-5" aria-labelledby="visual-system-general-heading">
            <div className="mb-4"><h3 id="visual-system-general-heading" className="text-sm font-semibold text-[#111]">Informations générales</h3><p className="mt-1 text-xs leading-5 text-[#888]">La visibilité et la position de la section restent pilotées par les réglages centralisés Case Study.</p></div>
            {!systemId && <p className="mb-4 rounded-xl border border-dashed border-[#d8d8d4] bg-white px-4 py-3 text-sm text-[#666]">Aucun système visuel n’est encore enregistré pour ce projet.</p>}
            <div className="grid gap-4">
              <label className="block text-sm font-medium text-[#222]">Titre<input value={heading} onChange={(event) => setHeading(event.target.value)} className={inputClass} disabled={busyKey !== null} /></label>
              <label className="block text-sm font-medium text-[#222]">Description<textarea value={body} onChange={(event) => setBody(event.target.value)} className={textareaClass} disabled={busyKey !== null} /></label>
            </div>
            <div className="mt-4 flex justify-end"><button type="button" onClick={() => void saveSystem()} disabled={busyKey !== null || loadError} className="min-h-10 rounded-xl bg-[#111] px-4 text-sm font-medium text-white hover:bg-[#333] disabled:opacity-50">{busyKey === "system" ? "Enregistrement…" : systemId ? "Enregistrer les informations" : "Créer le système visuel"}</button></div>
          </section>

          <section className="rounded-2xl border border-[#e5e5e2] p-4 sm:p-5" aria-labelledby="visual-system-colors-heading">
            <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between"><div><h3 id="visual-system-colors-heading" className="text-sm font-semibold text-[#111]">Palette de couleurs</h3><p className="mt-1 text-xs leading-5 text-[#888]">Les valeurs restent libres; l’aperçu s’affiche lorsque le navigateur reconnaît la couleur.</p></div><button type="button" onClick={() => setColors((current) => [...current, newColor(current.length)])} disabled={!systemId || busyKey !== null} className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border border-[#e5e5e2] px-3.5 text-sm font-medium text-[#222] disabled:opacity-50"><HugeiconsIcon icon={Add01Icon} size={16} />Ajouter une couleur</button></div>
            {!systemId ? <p className="rounded-xl bg-[#fafaf9] px-4 py-3 text-xs text-[#777]">Créez d’abord le système visuel.</p> : colors.length === 0 ? <p className="rounded-xl border border-dashed border-[#d8d8d4] px-4 py-6 text-center text-sm text-[#777]">Aucune couleur. Ajoutez les teintes qui composent la palette du projet.</p> : (
              <div className="space-y-3">{colors.map((item, index) => {
                const busy = busyKey === item.localId || busyKey === "color-order";
                return <article key={item.localId} className="grid gap-4 rounded-xl border border-[#e5e5e2] bg-[#fafaf9] p-3 sm:grid-cols-[64px_minmax(0,1fr)_minmax(0,1fr)_auto] sm:items-end sm:p-4">
                  <div className="flex items-center gap-3 sm:block"><span aria-label={`Aperçu de ${item.name || "la couleur"}`} className="block h-12 w-12 rounded-xl border border-black/10" style={{ backgroundColor: item.hex || "transparent" }} /><span className="mt-1 block text-center text-[10px] text-[#999]">{String(index + 1).padStart(2, "0")}</span></div>
                  <label className="block text-sm font-medium text-[#222]">Nom<input value={item.name} onChange={(event) => patchColor(item.localId, "name", event.target.value)} className={inputClass} disabled={busyKey !== null} /></label>
                  <label className="block text-sm font-medium text-[#222]">Valeur de couleur<input value={item.hex} onChange={(event) => patchColor(item.localId, "hex", event.target.value)} className={inputClass} placeholder="Ex. #E30613, rgb(…) ou autre valeur CSS" disabled={busyKey !== null} /></label>
                  <div className="flex flex-wrap items-center justify-end gap-1 sm:max-w-32"><button type="button" aria-label="Déplacer la couleur vers le haut" disabled={index === 0 || busyKey !== null || colors.some((color) => !color.id)} onClick={() => void moveColor(index, -1)} className="flex h-9 w-9 items-center justify-center rounded-lg text-[#777] hover:bg-white disabled:opacity-30"><HugeiconsIcon icon={ArrowUp01Icon} size={16} /></button><button type="button" aria-label="Déplacer la couleur vers le bas" disabled={index === colors.length - 1 || busyKey !== null || colors.some((color) => !color.id)} onClick={() => void moveColor(index, 1)} className="flex h-9 w-9 items-center justify-center rounded-lg text-[#777] hover:bg-white disabled:opacity-30"><HugeiconsIcon icon={ArrowDown01Icon} size={16} /></button><button type="button" onClick={() => void saveColor(item)} disabled={busyKey !== null} className="min-h-9 rounded-lg bg-[#111] px-3 text-xs font-medium text-white disabled:opacity-50">{busy ? "…" : item.id ? "Enregistrer" : "Créer"}</button><button type="button" aria-label={`Supprimer ${item.name || "cette couleur"}`} onClick={() => void removeColor(item)} disabled={busyKey !== null} className="flex h-9 w-9 items-center justify-center rounded-lg text-[#999] hover:bg-red-50 hover:text-red-600 disabled:opacity-50"><HugeiconsIcon icon={Delete02Icon} size={16} /></button></div>
                </article>;
              })}</div>
            )}
          </section>

          <section className="rounded-2xl border border-[#e5e5e2] p-4 sm:p-5" aria-labelledby="visual-system-fonts-heading">
            <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between"><div><h3 id="visual-system-fonts-heading" className="text-sm font-semibold text-[#111]">Typographies</h3><p className="mt-1 text-xs leading-5 text-[#888]">Décrivez les polices et leur rôle; aucun fichier de police n’est chargé ou hébergé ici.</p></div><button type="button" onClick={() => setFonts((current) => [...current, newFont(current.length)])} disabled={!systemId || busyKey !== null} className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border border-[#e5e5e2] px-3.5 text-sm font-medium text-[#222] disabled:opacity-50"><HugeiconsIcon icon={Add01Icon} size={16} />Ajouter une typographie</button></div>
            {!systemId ? <p className="rounded-xl bg-[#fafaf9] px-4 py-3 text-xs text-[#777]">Créez d’abord le système visuel.</p> : fonts.length === 0 ? <p className="rounded-xl border border-dashed border-[#d8d8d4] px-4 py-6 text-center text-sm text-[#777]">Aucune typographie. Ajoutez les styles utilisés dans le projet.</p> : (
              <div className="space-y-3">{fonts.map((item, index) => {
                const busy = busyKey === item.localId || busyKey === "font-order";
                return <article key={item.localId} className="rounded-xl border border-[#e5e5e2] bg-[#fafaf9] p-3 sm:p-4">
                  <div className="mb-3 flex items-center justify-between gap-3"><span className="text-xs font-semibold uppercase tracking-[0.1em] text-[#999]">Typographie {String(index + 1).padStart(2, "0")}</span><div className="flex items-center gap-1"><button type="button" aria-label="Déplacer la typographie vers le haut" disabled={index === 0 || busyKey !== null || fonts.some((font) => !font.id)} onClick={() => void moveFont(index, -1)} className="flex h-9 w-9 items-center justify-center rounded-lg text-[#777] hover:bg-white disabled:opacity-30"><HugeiconsIcon icon={ArrowUp01Icon} size={16} /></button><button type="button" aria-label="Déplacer la typographie vers le bas" disabled={index === fonts.length - 1 || busyKey !== null || fonts.some((font) => !font.id)} onClick={() => void moveFont(index, 1)} className="flex h-9 w-9 items-center justify-center rounded-lg text-[#777] hover:bg-white disabled:opacity-30"><HugeiconsIcon icon={ArrowDown01Icon} size={16} /></button><button type="button" onClick={() => void saveFont(item)} disabled={busyKey !== null} className="min-h-9 rounded-lg bg-[#111] px-3 text-xs font-medium text-white disabled:opacity-50">{busy ? "…" : item.id ? "Enregistrer" : "Créer"}</button><button type="button" aria-label={`Supprimer ${item.name || "cette typographie"}`} onClick={() => void removeFont(item)} disabled={busyKey !== null} className="flex h-9 w-9 items-center justify-center rounded-lg text-[#999] hover:bg-red-50 hover:text-red-600 disabled:opacity-50"><HugeiconsIcon icon={Delete02Icon} size={16} /></button></div></div>
                  <div className="grid gap-3 sm:grid-cols-2"><label className="block text-sm font-medium text-[#222]">Nom<input value={item.name} onChange={(event) => patchFont(item.localId, "name", event.target.value)} className={inputClass} disabled={busyKey !== null} /></label><label className="block text-sm font-medium text-[#222]">Usage<input value={item.use} onChange={(event) => patchFont(item.localId, "use", event.target.value)} className={inputClass} disabled={busyKey !== null} /></label><label className="block text-sm font-medium text-[#222]">Hiérarchie<select value={item.style} onChange={(event) => patchFont(item.localId, "style", event.target.value)} className={inputClass} disabled={busyKey !== null}>{fontStyles.map((style) => <option key={style.value} value={style.value}>{style.label}</option>)}</select></label><label className="block text-sm font-medium text-[#222] sm:col-span-2">Spécimen<textarea value={item.sample} onChange={(event) => patchFont(item.localId, "sample", event.target.value)} className={textareaClass} disabled={busyKey !== null} /></label></div>
                  <div className="mt-3 rounded-xl border border-[#e5e5e2] bg-white p-4"><p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#999]">{item.name || "Aperçu du spécimen"} · {fontStyles.find((style) => style.value === item.style)?.label}</p><p className="mt-2 break-words text-lg leading-7 text-[#222]">{item.sample || "Le spécimen saisi apparaîtra ici."}</p><p className="mt-1 text-xs text-[#777]">{item.use || "Usage à préciser"}</p></div>
                </article>;
              })}</div>
            )}
          </section>
        </div>
      )}
    </section>
  );
}
