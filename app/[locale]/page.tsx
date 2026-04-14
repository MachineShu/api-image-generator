"use client";

import { type FormEvent, useCallback, useEffect, useRef, useState } from "react";
import { useParams } from "next/navigation";

import {
  GENERATION_MODES,
  getModelsForMode,
  getProviderConfig,
  LANGUAGE_OPTIONS,
  MAX_CONCURRENCY,
  MAX_IMAGES,
  MAX_TARGET_LANGUAGES,
  PROVIDERS,
  SCENES,
  type GenerationMode,
  type LanguageCode,
  type ProviderId,
  type SceneId,
} from "@/lib/catalog";
import { runWithConcurrency } from "@/lib/promise-queue";
import { getMessages, isValidLocale, DEFAULT_LOCALE, t, type Locale } from "@/lib/i18n";

/* ------------------------------------------------------------------ */
/*  Cookie helpers                                                     */
/* ------------------------------------------------------------------ */

function getCookie(name: string): string {
  if (typeof document === "undefined") return "";
  const match = document.cookie.match(
    new RegExp("(?:^|; )" + name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "=([^;]*)"),
  );
  return match ? decodeURIComponent(match[1]) : "";
}

function setCookie(name: string, value: string, days = 365) {
  if (typeof document === "undefined") return;
  const maxAge = days * 86_400;
  document.cookie = `${name}=${encodeURIComponent(value)}; path=/; max-age=${maxAge}; SameSite=Lax`;
}

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

type ImageInput = { id: string; value: string };

type ResultCardState = {
  id: string;
  label: string;
  status: "idle" | "loading" | "success" | "error";
  outputUrl?: string;
  elapsedMs?: number;
  error?: string;
  warning?: string;
};

type ResultGroupState = {
  id: string;
  sourceLabel: string;
  sourceImageUrl?: string;
  cards: ResultCardState[];
};

type PreviewData = {
  url: string;
  sourceUrl?: string;
} | null;

/* ------------------------------------------------------------------ */
/*  Helpers                                                            */
/* ------------------------------------------------------------------ */

function uid(prefix: string) {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return `${prefix}-${crypto.randomUUID()}`;
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function fmtMs(ms?: number) {
  if (!ms || ms < 0) return "--";
  return ms < 1000 ? `${ms}ms` : `${(ms / 1000).toFixed(1)}s`;
}

/* ------------------------------------------------------------------ */
/*  Mode / Scene i18n helpers                                          */
/* ------------------------------------------------------------------ */

function getModeLabel(modeId: string, msg: ReturnType<typeof getMessages>) {
  if (modeId === "text2img") return msg.mode.text2img;
  if (modeId === "img2img") return msg.mode.img2img;
  return modeId;
}

function getModeDesc(modeId: string, msg: ReturnType<typeof getMessages>) {
  if (modeId === "text2img") return msg.mode.text2imgDesc;
  if (modeId === "img2img") return msg.mode.img2imgDesc;
  return "";
}

function getSceneLabel(sceneId: string, msg: ReturnType<typeof getMessages>) {
  if (sceneId === "general") return msg.scene.general;
  if (sceneId === "translation") return msg.scene.translation;
  return sceneId;
}

function getSceneDesc(sceneId: string, msg: ReturnType<typeof getMessages>) {
  if (sceneId === "general") return msg.scene.generalDesc;
  if (sceneId === "translation") return msg.scene.translationDesc;
  return "";
}

/* ------------------------------------------------------------------ */
/*  Compare Slider component                                           */
/* ------------------------------------------------------------------ */

function CompareSlider({
  beforeUrl,
  afterUrl,
  beforeLabel,
  afterLabel,
}: {
  beforeUrl: string;
  afterUrl: string;
  beforeLabel: string;
  afterLabel: string;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState(50);
  const isDragging = useRef(false);

  function handleMove(clientX: number) {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;
    const x = Math.max(0, Math.min(clientX - rect.left, rect.width));
    setPosition((x / rect.width) * 100);
  }

  function onPointerDown(e: React.PointerEvent) {
    isDragging.current = true;
    handleMove(e.clientX);
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
  }

  function onPointerMove(e: React.PointerEvent) {
    if (!isDragging.current) return;
    handleMove(e.clientX);
  }

  function onPointerUp() {
    isDragging.current = false;
  }

  return (
    <div
      ref={containerRef}
      className="compare-container"
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
    >
      <img src={afterUrl} alt={afterLabel} className="compare-img compare-after" draggable={false} />
      <div
        className="compare-before-clip"
        style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}
      >
        <img src={beforeUrl} alt={beforeLabel} className="compare-img" draggable={false} />
      </div>
      <div className="compare-handle" style={{ left: `${position}%` }}>
        <div className="compare-line" />
        <div className="compare-knob">
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
            <path d="M7 4L3 10L7 16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            <path d="M13 4L17 10L13 16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </div>
      </div>
      <span className="compare-label compare-label-before">{beforeLabel}</span>
      <span className="compare-label compare-label-after">{afterLabel}</span>
    </div>
  );
}

/* ================================================================== */
/*  Page component                                                     */
/* ================================================================== */

export default function HomePage() {
  const params = useParams();
  const rawLocale = (params?.locale as string) ?? DEFAULT_LOCALE;
  const locale: Locale = isValidLocale(rawLocale) ? rawLocale : DEFAULT_LOCALE;
  const msg = getMessages(locale);

  /* ---- provider / mode / scene / model ---- */
  const [providerId, setProviderId] = useState<ProviderId>(PROVIDERS[0].id);
  const [mode, setMode] = useState<GenerationMode>("text2img");
  const [scene, setScene] = useState<SceneId>("general");
  const [modelId, setModelId] = useState<string>("");

  /* ---- API keys ---- */
  const [apiKeys, setApiKeys] = useState<Record<ProviderId, string>>({
    apiMart: "",
    guiJi: "",
  });
  const [showApiKey, setShowApiKey] = useState(false);

  /* ---- inputs ---- */
  const [prompt, setPrompt] = useState("");
  const [imageInputs, setImageInputs] = useState<ImageInput[]>([
    { id: "input-1", value: "" },
  ]);
  const [sourceLanguage, setSourceLanguage] = useState<string>("auto");
  const [selectedLanguages, setSelectedLanguages] = useState<LanguageCode[]>(["en"]);
  const [personalNote, setPersonalNote] = useState("");
  const [showPersonalization, setShowPersonalization] = useState(false);

  /* ---- target language dropdown ---- */
  const [showTargetDropdown, setShowTargetDropdown] = useState(false);
  const [langSearch, setLangSearch] = useState("");
  const targetDropdownRef = useRef<HTMLDivElement>(null);

  /* ---- results ---- */
  const [resultGroups, setResultGroups] = useState<ResultGroupState[]>([]);
  const [submitError, setSubmitError] = useState("");
  const [summaryMessage, setSummaryMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  /* ---- preview modal ---- */
  const [preview, setPreview] = useState<PreviewData>(null);
  const [compareMode, setCompareMode] = useState(false);

  /* ---- derived ---- */
  const currentProvider = getProviderConfig(providerId);
  const availableModels = getModelsForMode(providerId, mode);
  const currentModel =
    availableModels.find((m) => m.id === modelId) ?? availableModels[0];
  const currentApiKey = apiKeys[providerId];

  const availableScenes = SCENES.filter(
    (s) => !("requiresImg2Img" in s) || mode === "img2img",
  );

  const filledImageUrls = imageInputs
    .map((i) => i.value.trim())
    .filter(Boolean)
    .slice(0, MAX_IMAGES);

  /* ---- close dropdown on outside click ---- */
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (
        targetDropdownRef.current &&
        !targetDropdownRef.current.contains(e.target as Node)
      ) {
        setShowTargetDropdown(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  /* ---- load cookies on mount ---- */
  useEffect(() => {
    setApiKeys({
      apiMart: getCookie("ak_apiMart"),
      guiJi: getCookie("ak_guiJi"),
    });
  }, []);

  /* ---- keep modelId in sync ---- */
  useEffect(() => {
    const models = getModelsForMode(providerId, mode);
    if (!models.find((m) => m.id === modelId)) {
      setModelId(models[0]?.id ?? "");
    }
  }, [providerId, mode, modelId]);

  /* ---- if scene becomes unavailable, reset ---- */
  useEffect(() => {
    if (scene === "translation" && mode !== "img2img") {
      setScene("general");
    }
  }, [mode, scene]);

  /* ---- reset compare mode when preview changes ---- */
  useEffect(() => {
    setCompareMode(false);
  }, [preview]);

  /* ---- handlers ---- */
  function handleApiKeyChange(pid: ProviderId, value: string) {
    setApiKeys((prev) => ({ ...prev, [pid]: value }));
    setCookie(`ak_${pid}`, value);
  }

  function updateImageInput(id: string, value: string) {
    setImageInputs((cur) =>
      cur.map((i) => (i.id === id ? { ...i, value } : i)),
    );
  }
  function addImageInput() {
    setImageInputs((cur) =>
      cur.length >= MAX_IMAGES ? cur : [...cur, { id: uid("input"), value: "" }],
    );
  }
  function removeImageInput(id: string) {
    setImageInputs((cur) =>
      cur.length === 1 ? cur : cur.filter((i) => i.id !== id),
    );
  }

  function toggleLanguage(code: LanguageCode) {
    setSelectedLanguages((cur) => {
      if (cur.includes(code)) return cur.length === 1 ? cur : cur.filter((c) => c !== code);
      if (cur.length >= MAX_TARGET_LANGUAGES) return cur;
      return [...cur, code];
    });
  }

  const updateCard = useCallback(
    (groupId: string, cardId: string, patch: Partial<ResultCardState>) => {
      setResultGroups((cur) =>
        cur.map((g) =>
          g.id === groupId
            ? { ...g, cards: g.cards.map((c) => (c.id === cardId ? { ...c, ...patch } : c)) }
            : g,
        ),
      );
    },
    [],
  );

  function downloadImage(url: string) {
    const a = document.createElement("a");
    a.href = `/api/download?url=${encodeURIComponent(url)}`;
    a.download = "generated-image.png";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  }

  /* ================================================================ */
  /*  Submit                                                           */
  /* ================================================================ */

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitError("");
    setSummaryMessage("");

    if (!currentApiKey.trim()) {
      setSubmitError(t(msg.errors.missingApiKey, { provider: currentProvider.label }));
      return;
    }

    if (mode === "img2img") {
      if (filledImageUrls.length === 0) {
        setSubmitError(msg.errors.noImageUrl);
        return;
      }
      try {
        filledImageUrls.forEach((u) => {
          const p = new URL(u);
          if (!["http:", "https:"].includes(p.protocol)) throw new Error("bad");
        });
      } catch {
        setSubmitError(msg.errors.invalidUrl);
        return;
      }
    }

    if (scene === "general" && !prompt.trim()) {
      setSubmitError(msg.errors.noPrompt);
      return;
    }
    if (scene === "translation" && selectedLanguages.length === 0) {
      setSubmitError(msg.errors.noTargetLang);
      return;
    }

    let effectiveNote = personalNote.trim();
    if (scene === "translation" && sourceLanguage && sourceLanguage !== "auto") {
      const srcLang = LANGUAGE_OPTIONS.find((l) => l.code === sourceLanguage);
      if (srcLang) {
        const prefix = `The source/original language of the text in the image is ${srcLang.englishName} (${srcLang.label}).`;
        effectiveNote = effectiveNote ? `${prefix}\n${effectiveNote}` : prefix;
      }
    }

    const snap = {
      apiKey: currentApiKey.trim(),
      providerId,
      modelId: currentModel?.id ?? "",
      mode,
      scene,
      prompt: prompt.trim(),
      imageUrls: mode === "img2img" ? filledImageUrls : [],
      selectedLanguages: scene === "translation" ? [...selectedLanguages] : [],
      personalNote: effectiveNote,
    };

    let nextGroups: ResultGroupState[];

    if (scene === "translation") {
      nextGroups = snap.imageUrls.map((url, idx) => ({
        id: uid("grp"),
        sourceLabel: `Image ${idx + 1}`,
        sourceImageUrl: url,
        cards: snap.selectedLanguages.map((lc) => {
          const lang = LANGUAGE_OPTIONS.find((l) => l.code === lc)!;
          return { id: uid("card"), label: lang.label, status: "loading" as const };
        }),
      }));
    } else if (mode === "img2img") {
      nextGroups = snap.imageUrls.map((url, idx) => ({
        id: uid("grp"),
        sourceLabel: `Image ${idx + 1}`,
        sourceImageUrl: url,
        cards: [{ id: uid("card"), label: msg.results.generated, status: "loading" as const }],
      }));
    } else {
      nextGroups = [{
        id: uid("grp"),
        sourceLabel: msg.mode.text2img,
        cards: [{ id: uid("card"), label: msg.results.generated, status: "loading" as const }],
      }];
    }

    setResultGroups(nextGroups);
    setIsSubmitting(true);

    type Job = { groupId: string; cardId: string; imageUrls: string[]; languageCode?: LanguageCode };

    const jobs: Job[] = nextGroups.flatMap((g) =>
      g.cards.map((c) => ({
        groupId: g.id,
        cardId: c.id,
        imageUrls: g.sourceImageUrl ? [g.sourceImageUrl] : [],
        languageCode:
          snap.scene === "translation"
            ? (LANGUAGE_OPTIONS.find((l) => l.label === c.label)?.code as LanguageCode | undefined)
            : undefined,
      })),
    );

    let ok = 0;
    let fail = 0;

    try {
      await runWithConcurrency(jobs, MAX_CONCURRENCY, async (job) => {
        try {
          const reqBody: Record<string, unknown> = {
            apiKey: snap.apiKey,
            providerId: snap.providerId,
            modelId: snap.modelId,
            mode: snap.mode,
            scene: snap.scene,
          };

          if (snap.scene === "general") reqBody.prompt = snap.prompt;
          if (snap.scene === "translation" && job.languageCode) {
            reqBody.targetLanguageCode = job.languageCode;
            if (snap.personalNote) reqBody.personalNote = snap.personalNote;
          }
          if (job.imageUrls.length > 0) reqBody.imageUrls = job.imageUrls;

          const resp = await fetch("/api/generate", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(reqBody),
          });

          const payload = (await resp.json()) as {
            imageUrl?: string; elapsedMs?: number; warning?: string; error?: string;
          };

          if (!resp.ok || !payload.imageUrl) {
            throw new Error(payload.error ?? "Generation failed.");
          }

          ok += 1;
          updateCard(job.groupId, job.cardId, {
            status: "success",
            outputUrl: payload.imageUrl,
            elapsedMs: payload.elapsedMs,
            warning: payload.warning,
            error: undefined,
          });
        } catch (err) {
          fail += 1;
          updateCard(job.groupId, job.cardId, {
            status: "error",
            error: err instanceof Error ? err.message : "Generation failed.",
          });
        }
      });

      setSummaryMessage(t(msg.finished, { ok, fail, concurrency: MAX_CONCURRENCY }));
    } finally {
      setIsSubmitting(false);
    }
  }

  /* ---- filtered languages for dropdown ---- */
  const filteredLanguages = LANGUAGE_OPTIONS.filter((lang) => {
    if (!langSearch.trim()) return true;
    const q = langSearch.toLowerCase();
    return (
      lang.label.includes(langSearch) ||
      lang.englishName.toLowerCase().includes(q) ||
      lang.code.toLowerCase().includes(q)
    );
  });

  /* ================================================================ */
  /*  Render                                                           */
  /* ================================================================ */

  return (
    <main className="page-shell">
      <div className="page-backdrop page-backdrop-a" />
      <div className="page-backdrop page-backdrop-b" />

      {/* ---- Hero ---- */}
      <section className="hero-panel hero-panel-simple">
        <div className="hero-copy">
          <p className="eyebrow">{msg.hero.eyebrow}</p>
          <h1>{msg.hero.title}</h1>
          <p className="hero-text">{msg.hero.description}</p>
        </div>
      </section>

      {/* ---- Workspace ---- */}
      <section className="workspace-grid">
        <form className="control-panel" onSubmit={handleSubmit}>
          <div className="panel-head">
            <div>
              <p className="panel-kicker">{msg.config.kicker}</p>
              <h2>{msg.config.title}</h2>
            </div>
            <span className="status-pill">
              {isSubmitting ? msg.config.statusRunning : msg.config.statusReady}
            </span>
          </div>

          {/* ── API Key ── */}
          <div className="api-key-section">
            <div className="field-heading">
              <span className="field-label">{msg.apiKey.label} ({currentProvider.label})</span>
              <button type="button" className="ghost-button ghost-sm" onClick={() => setShowApiKey((v) => !v)}>
                {showApiKey ? msg.apiKey.hide : msg.apiKey.show}
              </button>
            </div>
            <div className="api-key-row">
              <input
                type={showApiKey ? "text" : "password"}
                value={currentApiKey}
                placeholder={t(msg.apiKey.placeholder, { provider: currentProvider.label })}
                disabled={isSubmitting}
                onChange={(e) => handleApiKeyChange(providerId, e.target.value)}
              />
            </div>
            <p className="field-hint">{msg.apiKey.hint}</p>
          </div>

          {/* ── Provider ── */}
          <label className="field">
            <span className="field-label">{msg.provider.label}</span>
            <select value={providerId} disabled={isSubmitting} onChange={(e) => setProviderId(e.target.value as ProviderId)}>
              {PROVIDERS.map((p) => (
                <option key={p.id} value={p.id}>{p.label}</option>
              ))}
            </select>
          </label>

          {/* ── Mode ── */}
          <div className="field-stack">
            <span className="field-label">{msg.mode.label}</span>
            <div className="mode-selector">
              {GENERATION_MODES.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  className={`mode-chip ${mode === m.id ? "mode-chip-active" : ""}`}
                  disabled={isSubmitting}
                  onClick={() => setMode(m.id)}
                >
                  <strong>{getModeLabel(m.id, msg)}</strong>
                  <span>{getModeDesc(m.id, msg)}</span>
                </button>
              ))}
            </div>
          </div>

          {/* ── Scene ── */}
          <div className="field-stack">
            <span className="field-label">{msg.scene.label}</span>
            <div className="scene-selector">
              {availableScenes.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  className={`scene-chip ${scene === s.id ? "scene-chip-active" : ""}`}
                  disabled={isSubmitting}
                  onClick={() => setScene(s.id)}
                >
                  <strong>{getSceneLabel(s.id, msg)}</strong>
                  <span>{getSceneDesc(s.id, msg)}</span>
                </button>
              ))}
            </div>
          </div>

          {/* ── Model ── */}
          <label className="field">
            <span className="field-label">{msg.model.label}</span>
            <select value={currentModel?.id ?? ""} disabled={isSubmitting} onChange={(e) => setModelId(e.target.value)}>
              {availableModels.map((m) => (
                <option key={m.id} value={m.id}>{m.label}</option>
              ))}
            </select>
          </label>

          {currentModel?.note && (
            <div className="inline-note"><span>{currentModel.note}</span></div>
          )}

          {/* ── Prompt ── */}
          {scene === "general" && (
            <label className="field">
              <span className="field-label">{msg.prompt.label}</span>
              <textarea
                className="prompt-textarea"
                value={prompt}
                disabled={isSubmitting}
                rows={4}
                placeholder={msg.prompt.placeholder}
                onChange={(e) => setPrompt(e.target.value)}
              />
            </label>
          )}

          {/* ── Translation ── */}
          {scene === "translation" && (
            <>
              <label className="field">
                <span className="field-label">{msg.sourceLanguage.label}</span>
                <select value={sourceLanguage} disabled={isSubmitting} onChange={(e) => setSourceLanguage(e.target.value)}>
                  <option value="auto">{msg.sourceLanguage.auto}</option>
                  {LANGUAGE_OPTIONS.map((lang) => (
                    <option key={lang.code} value={lang.code}>{lang.label} ({lang.englishName})</option>
                  ))}
                </select>
              </label>

              <div className="field-stack">
                <div className="field-heading">
                  <span className="field-label">{msg.targetLanguages.label}</span>
                  <span className="field-meta">{selectedLanguages.length}/{MAX_TARGET_LANGUAGES}</span>
                </div>

                {selectedLanguages.length > 0 && (
                  <div className="selected-tags">
                    {selectedLanguages.map((code) => {
                      const lang = LANGUAGE_OPTIONS.find((l) => l.code === code);
                      return (
                        <span key={code} className="selected-tag">
                          {lang?.label}
                          <button type="button" onClick={() => toggleLanguage(code)} disabled={isSubmitting} aria-label={`Remove ${lang?.label}`}>
                            &times;
                          </button>
                        </span>
                      );
                    })}
                  </div>
                )}

                <div className="dropdown-container" ref={targetDropdownRef}>
                  <button
                    type="button"
                    className="dropdown-trigger"
                    disabled={isSubmitting}
                    onClick={() => { setShowTargetDropdown((v) => !v); setLangSearch(""); }}
                  >
                    <span>
                      {selectedLanguages.length > 0
                        ? t(msg.targetLanguages.selected, { count: selectedLanguages.length })
                        : msg.targetLanguages.selectPlaceholder}
                    </span>
                    <span className="dropdown-arrow">{showTargetDropdown ? "\u25B2" : "\u25BC"}</span>
                  </button>

                  {showTargetDropdown && (
                    <div className="dropdown-panel">
                      <input
                        type="text"
                        className="dropdown-search"
                        placeholder={msg.targetLanguages.searchPlaceholder}
                        value={langSearch}
                        onChange={(e) => setLangSearch(e.target.value)}
                        autoFocus
                      />
                      <div className="dropdown-list">
                        {filteredLanguages.map((lang) => {
                          const active = selectedLanguages.includes(lang.code);
                          const disabled = !active && selectedLanguages.length >= MAX_TARGET_LANGUAGES;
                          return (
                            <label key={lang.code} className={`dropdown-item ${active ? "dropdown-item-active" : ""} ${disabled ? "dropdown-item-disabled" : ""}`}>
                              <input type="checkbox" checked={active} disabled={disabled || isSubmitting} onChange={() => toggleLanguage(lang.code)} />
                              <span>{lang.label} ({lang.englishName})</span>
                            </label>
                          );
                        })}
                        {filteredLanguages.length === 0 && (
                          <p className="dropdown-empty">{msg.targetLanguages.noResults}</p>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              <div className="field-stack">
                <button type="button" className="collapsible-toggle" onClick={() => setShowPersonalization((v) => !v)}>
                  <span className="field-label">{msg.personalization.label}</span>
                  <span className="collapsible-arrow">{showPersonalization ? "\u25B2" : "\u25BC"}</span>
                </button>
                {showPersonalization && (
                  <textarea
                    className="prompt-textarea"
                    value={personalNote}
                    disabled={isSubmitting}
                    rows={2}
                    placeholder={msg.personalization.placeholder}
                    onChange={(e) => setPersonalNote(e.target.value)}
                  />
                )}
              </div>
            </>
          )}

          {/* ── Image URLs ── */}
          {mode === "img2img" && (
            <div className="field-stack">
              <div className="field-heading">
                <span className="field-label">{msg.imageUrls.label}</span>
                <span className="field-meta">{t(msg.imageUrls.upTo, { max: MAX_IMAGES })}</span>
              </div>
              {imageInputs.map((input, idx) => (
                <div key={input.id} className="url-row">
                  <input
                    type="url"
                    value={input.value}
                    disabled={isSubmitting}
                    placeholder={t(msg.imageUrls.placeholder, { index: idx + 1 })}
                    onChange={(e) => updateImageInput(input.id, e.target.value)}
                  />
                  <button type="button" className="ghost-button" disabled={isSubmitting || imageInputs.length === 1} onClick={() => removeImageInput(input.id)}>
                    {msg.imageUrls.remove}
                  </button>
                </div>
              ))}
              <button type="button" className="secondary-button" disabled={isSubmitting || imageInputs.length >= MAX_IMAGES} onClick={addImageInput}>
                {msg.imageUrls.addAnother}
              </button>
            </div>
          )}

          {/* ── Summary ── */}
          <div className="summary-strip">
            <div>
              <span>{msg.summary.mode}</span>
              <strong>{getModeLabel(mode, msg)}</strong>
            </div>
            <div>
              <span>{msg.summary.scene}</span>
              <strong>{getSceneLabel(scene, msg)}</strong>
            </div>
            <div>
              <span>{msg.summary.jobs}</span>
              <strong>
                {scene === "translation"
                  ? filledImageUrls.length * selectedLanguages.length
                  : mode === "img2img"
                    ? filledImageUrls.length || 1
                    : 1}
              </strong>
            </div>
          </div>

          {submitError && <p className="feedback error-text">{submitError}</p>}
          {summaryMessage && <p className="feedback success-text">{summaryMessage}</p>}

          <button type="submit" className="primary-button" disabled={isSubmitting}>
            {isSubmitting ? msg.submit.generating : msg.submit.start}
          </button>
        </form>

        {/* ============================================================ */}
        {/*  Results                                                      */}
        {/* ============================================================ */}
        <section className="result-panel">
          <div className="panel-head">
            <div>
              <p className="panel-kicker">{msg.results.kicker}</p>
              <h2>{msg.results.title}</h2>
            </div>
            <span className="status-pill status-pill-accent">
              {resultGroups.length
                ? t(resultGroups.length > 1 ? msg.results.groups : msg.results.group, { count: resultGroups.length })
                : msg.results.waiting}
            </span>
          </div>

          {resultGroups.length === 0 ? (
            <div className="empty-state">
              <h3>{msg.results.emptyTitle}</h3>
              <p>{msg.results.emptyDesc}</p>
            </div>
          ) : (
            <div className="result-groups">
              {resultGroups.map((group, gi) => (
                <article key={group.id} className="result-group">
                  <div className="group-header">
                    <div>
                      <p className="group-index">{group.sourceLabel}</p>
                      <h3>{group.sourceImageUrl ? msg.results.sourceAndResults : msg.results.resultsOnly}</h3>
                    </div>
                    <span className="group-badge">
                      {t(group.cards.length > 1 ? msg.results.cards : msg.results.card, { count: group.cards.length })}
                    </span>
                  </div>

                  {group.sourceImageUrl && (
                    <div className="source-preview">
                      <img
                        src={group.sourceImageUrl}
                        alt={`Source ${gi + 1}`}
                        onClick={() => setPreview({ url: group.sourceImageUrl! })}
                        style={{ cursor: "pointer" }}
                      />
                    </div>
                  )}

                  <div className="cards-grid">
                    {group.cards.map((card) => (
                      <section key={card.id} className="result-card">
                        <div className="card-topline">
                          <span>{card.label}</span>
                          <span className={`card-status card-status-${card.status}`}>
                            {card.status === "loading" ? msg.results.generating
                              : card.status === "success" ? msg.results.done
                              : card.status === "error" ? msg.results.failed
                              : msg.results.idle}
                          </span>
                        </div>

                        <div className="card-body">
                          {card.status === "loading" && (
                            <div className="loading-state">
                              <div className="spinner" />
                              <p>{msg.results.loadingText}</p>
                            </div>
                          )}

                          {card.status === "success" && card.outputUrl && (
                            <div className="success-state">
                              <button
                                type="button"
                                className="result-image-button"
                                onClick={() => setPreview({ url: card.outputUrl!, sourceUrl: group.sourceImageUrl })}
                                aria-label={`Preview ${card.label}`}
                              >
                                <img src={card.outputUrl} alt={`${card.label}`} />
                              </button>
                              <div className="card-footnote">
                                <span>{t(msg.results.elapsed, { time: fmtMs(card.elapsedMs) })}</span>
                                <button type="button" className="download-button" onClick={() => downloadImage(card.outputUrl!)}>
                                  {msg.results.download}
                                </button>
                              </div>
                              {card.warning && <p className="card-warning">{card.warning}</p>}
                            </div>
                          )}

                          {card.status === "error" && (
                            <div className="error-state">
                              <p>{card.error ?? "Generation failed."}</p>
                            </div>
                          )}
                        </div>
                      </section>
                    ))}
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </section>

      {/* ============================================================ */}
      {/*  Preview modal                                                */}
      {/* ============================================================ */}
      {preview && (
        <div className="preview-overlay" onClick={() => setPreview(null)} role="dialog" aria-modal="true">
          <div className="preview-content" onClick={(e) => e.stopPropagation()}>
            {compareMode && preview.sourceUrl ? (
              <CompareSlider
                beforeUrl={preview.sourceUrl}
                afterUrl={preview.url}
                beforeLabel={msg.preview.before}
                afterLabel={msg.preview.after}
              />
            ) : (
              <img src={preview.url} alt="Preview" />
            )}
            <div className="preview-actions">
              {preview.sourceUrl && (
                <button
                  type="button"
                  className={`secondary-button ${compareMode ? "secondary-button-active" : ""}`}
                  onClick={() => setCompareMode((v) => !v)}
                >
                  {compareMode ? msg.preview.normalView : msg.preview.compare}
                </button>
              )}
              <button type="button" className="secondary-button" onClick={() => downloadImage(preview.url)}>
                {msg.preview.download}
              </button>
              <button type="button" className="ghost-button" onClick={() => setPreview(null)}>
                {msg.preview.close}
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
