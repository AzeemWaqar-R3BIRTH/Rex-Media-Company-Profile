import { useEffect, useRef, useState } from 'react';
import { Trash2, Upload, X } from 'lucide-react';
import type { CaseStudyRecord } from '../data/caseStudies';
import {
  extractHandleFromInstagramUrl,
  isCaseStudyComplete,
  slugifyProjectTitle,
} from '../utils/caseStudyMath';

interface CaseStudyEditorModalProps {
  open: boolean;
  initialStudy: CaseStudyRecord | null;
  onClose: () => void;
  onSave: (study: CaseStudyRecord) => void;
  onDelete?: (id: string) => void;
}

interface BlurWindowConfig {
  xPct: number;
  yPct: number;
  wPct: number;
  hPct: number;
  blurPx: number;
}

const DEFAULT_WINDOW: BlurWindowConfig = {
  xPct: 27,
  yPct: 15,
  wPct: 40,
  hPct: 7.5,
  blurPx: 14,
};

function renderProcessedCaseStudyImage(
  img: HTMLImageElement,
  windowCfg: BlurWindowConfig,
  overrideStats?: { posts: string; followers: string; following: string }
): string {
  const maxW = 960;
  const scale = img.naturalWidth > maxW ? maxW / img.naturalWidth : 1;
  const w = Math.round(img.naturalWidth * scale);
  const h = Math.round(img.naturalHeight * scale);

  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  // 1. Strongly blurred base covering avatar, bio, buttons, highlights, and background
  ctx.save();
  ctx.filter = `blur(${windowCfg.blurPx}px)`;
  ctx.drawImage(img, 0, 0, w, h);
  ctx.restore();

  const bx = (windowCfg.xPct / 100) * w;
  const by = (windowCfg.yPct / 100) * h;
  const bw = (windowCfg.wPct / 100) * w;
  const bh = (windowCfg.hPct / 100) * h;
  const r = Math.min(10, bh * 0.25);

  const drawRoundRect = () => {
    ctx.beginPath();
    ctx.moveTo(bx + r, by);
    ctx.lineTo(bx + bw - r, by);
    ctx.quadraticCurveTo(bx + bw, by, bx + bw, by + r);
    ctx.lineTo(bx + bw, by + bh - r);
    ctx.quadraticCurveTo(bx + bw, by + bh, bx + bw - r, by + bh);
    ctx.lineTo(bx + r, by + bh);
    ctx.quadraticCurveTo(bx, by + bh, bx, by + bh - r);
    ctx.lineTo(bx, by + r);
    ctx.quadraticCurveTo(bx, by, bx + r, by);
    ctx.closePath();
  };

  // 2. Crisp unblurred cutout window (either genuine pixels or edited Before stats)
  ctx.save();
  drawRoundRect();
  ctx.clip();

  if (overrideStats) {
    // Sample average dark background color near top-left of stats box
    const sampleCanvas = document.createElement('canvas');
    sampleCanvas.width = w;
    sampleCanvas.height = h;
    const sCtx = sampleCanvas.getContext('2d');
    let bgColor = '#0c1014';
    let textColor = '#f5f5f5';
    if (sCtx) {
      sCtx.drawImage(img, 0, 0, w, h);
      const px = sCtx.getImageData(
        Math.max(0, Math.min(w - 1, Math.round(bx + 4))),
        Math.max(0, Math.min(h - 1, Math.round(by + 4))),
        1,
        1
      ).data;
      const lum = (px[0] * 299 + px[1] * 587 + px[2] * 114) / 1000;
      bgColor = `rgb(${px[0]}, ${px[1]}, ${px[2]})`;
      textColor = lum > 150 ? '#111111' : '#f5f5f5';
    }

    ctx.fillStyle = bgColor;
    ctx.fillRect(bx, by, bw, bh);

    const fontSize = Math.max(12, Math.min(20, Math.round(bh * 0.37)));
    const centerY = by + bh / 2;
    ctx.textBaseline = 'middle';
    ctx.fillStyle = textColor;

    const pairs = [
      [overrideStats.posts || '0', 'posts'],
      [overrideStats.followers || '0', 'followers'],
      [overrideStats.following || '0', 'following'],
    ];

    const measureTotal = () => {
      let total = 0;
      pairs.forEach(([num, lbl], idx) => {
        ctx.font = `700 ${fontSize}px "DM Sans", Arial, sans-serif`;
        total += ctx.measureText(num).width + fontSize * 0.3;
        ctx.font = `400 ${fontSize}px "DM Sans", Arial, sans-serif`;
        total += ctx.measureText(lbl).width;
        if (idx < pairs.length - 1) total += fontSize * 1.1;
      });
      return total;
    };

    const totalW = measureTotal();
    let cursorX = bx + Math.max(fontSize * 0.65, (bw - totalW) / 2);

    pairs.forEach(([num, lbl], idx) => {
      ctx.font = `700 ${fontSize}px "DM Sans", Arial, sans-serif`;
      ctx.fillText(num, cursorX, centerY);
      cursorX += ctx.measureText(num).width + fontSize * 0.3;

      ctx.font = `400 ${fontSize}px "DM Sans", Arial, sans-serif`;
      ctx.fillText(lbl, cursorX, centerY);
      cursorX += ctx.measureText(lbl).width;
      if (idx < pairs.length - 1) cursorX += fontSize * 1.1;
    });
  } else {
    ctx.drawImage(img, 0, 0, w, h);
  }
  ctx.restore();

  // 3. Subtle hairline border framing the sharp statistics
  ctx.save();
  drawRoundRect();
  ctx.strokeStyle = 'rgba(255,255,255,0.26)';
  ctx.lineWidth = 1.25;
  ctx.stroke();
  ctx.restore();

  return canvas.toDataURL('image/jpeg', 0.9);
}

export function CaseStudyEditorModal({
  open,
  initialStudy,
  onClose,
  onSave,
  onDelete,
}: CaseStudyEditorModalProps) {
  const isNew = !initialStudy;
  const [title, setTitle] = useState('');
  const [instagramUrl, setInstagramUrl] = useState('');
  const [category, setCategory] = useState('');
  const [servicesText, setServicesText] = useState('');
  const [beforePosts, setBeforePosts] = useState('');
  const [beforeFollowers, setBeforeFollowers] = useState('');
  const [beforeFollowing, setBeforeFollowing] = useState('');
  const [afterPosts, setAfterPosts] = useState('');
  const [afterFollowers, setAfterFollowers] = useState('');
  const [afterFollowing, setAfterFollowing] = useState('');
  const [includeInPdf, setIncludeInPdf] = useState(true);
  const [sourceDataUrl, setSourceDataUrl] = useState<string>('');
  const [beforePreviewUrl, setBeforePreviewUrl] = useState<string>('');
  const [afterPreviewUrl, setAfterPreviewUrl] = useState<string>('');
  const [windowCfg, setWindowCfg] = useState<BlurWindowConfig>(DEFAULT_WINDOW);
  const [errorMsg, setErrorMsg] = useState<string>('');
  const loadedImageRef = useRef<HTMLImageElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!open) return;
    setErrorMsg('');
    if (initialStudy) {
      setTitle(initialStudy.title);
      setInstagramUrl(initialStudy.instagramUrl);
      setCategory(initialStudy.category);
      setServicesText((initialStudy.services ?? []).join(', '));
      setBeforePosts(initialStudy.beforeStats.posts);
      setBeforeFollowers(initialStudy.beforeStats.followers);
      setBeforeFollowing(initialStudy.beforeStats.following);
      setAfterPosts(initialStudy.afterStats.posts);
      setAfterFollowers(initialStudy.afterStats.followers);
      setAfterFollowing(initialStudy.afterStats.following);
      setIncludeInPdf(initialStudy.includeInPdf);
      setBeforePreviewUrl(initialStudy.beforeImageUrl);
      setAfterPreviewUrl(initialStudy.afterImageUrl);
      setSourceDataUrl(initialStudy.rawSourceImageUrl ?? '');
    } else {
      setTitle('');
      setInstagramUrl('');
      setCategory('Social Media Growth');
      setServicesText('');
      setBeforePosts('');
      setBeforeFollowers('');
      setBeforeFollowing('');
      setAfterPosts('');
      setAfterFollowers('');
      setAfterFollowing('');
      setIncludeInPdf(true);
      setBeforePreviewUrl('');
      setAfterPreviewUrl('');
      setSourceDataUrl('');
    }
    loadedImageRef.current = null;
    setWindowCfg(DEFAULT_WINDOW);
  }, [open, initialStudy]);

  useEffect(() => {
    if (!open || !sourceDataUrl) return;
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      loadedImageRef.current = img;
      // Preserve pre-generated DX Drift images unless user uploads a replacement
      if (
        initialStudy?.isBuiltIn &&
        sourceDataUrl === initialStudy.rawSourceImageUrl
      ) {
        return;
      }
      setAfterPreviewUrl(renderProcessedCaseStudyImage(img, windowCfg));
      setBeforePreviewUrl(
        renderProcessedCaseStudyImage(img, windowCfg, {
          posts: beforePosts,
          followers: beforeFollowers,
          following: beforeFollowing,
        })
      );
    };
    img.src = sourceDataUrl;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sourceDataUrl, open]);

  useEffect(() => {
    if (!open) return;
    const img = loadedImageRef.current;
    if (!img) return;
    if (
      initialStudy?.isBuiltIn &&
      sourceDataUrl === initialStudy.rawSourceImageUrl
    ) {
      return;
    }
    setAfterPreviewUrl(renderProcessedCaseStudyImage(img, windowCfg));
    setBeforePreviewUrl(
      renderProcessedCaseStudyImage(img, windowCfg, {
        posts: beforePosts,
        followers: beforeFollowers,
        following: beforeFollowing,
      })
    );
  }, [
    windowCfg,
    beforePosts,
    beforeFollowers,
    beforeFollowing,
    open,
    initialStudy,
    sourceDataUrl,
  ]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const handleFileChange = (file: File | undefined) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setErrorMsg('Please upload a PNG or JPEG Instagram screenshot.');
      return;
    }
    setErrorMsg('');
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setSourceDataUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanTitle = title.trim();
    if (!cleanTitle) {
      setErrorMsg('Project name is required.');
      return;
    }

    const handle =
      extractHandleFromInstagramUrl(instagramUrl) ||
      initialStudy?.handle ||
      'Instagram profile';

    const record: CaseStudyRecord = {
      id: initialStudy?.id ?? slugifyProjectTitle(cleanTitle),
      title: cleanTitle,
      handle,
      instagramUrl: instagramUrl.trim(),
      category: category.trim() || 'Social Media Growth',
      beforeLabel: 'Before',
      afterLabel: 'After',
      beforeStats: {
        posts: beforePosts.trim(),
        followers: beforeFollowers.trim(),
        following: beforeFollowing.trim(),
      },
      afterStats: {
        posts: afterPosts.trim(),
        followers: afterFollowers.trim(),
        following: afterFollowing.trim(),
      },
      beforeImageUrl: beforePreviewUrl,
      afterImageUrl: afterPreviewUrl,
      rawSourceImageUrl: sourceDataUrl || undefined,
      includeInPdf,
      isBuiltIn: initialStudy?.isBuiltIn ?? false,
      services: servicesText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      summaryNote: initialStudy?.summaryNote,
    };

    if (includeInPdf && !isCaseStudyComplete(record)) {
      record.includeInPdf = false;
    }

    onSave(record);
    onClose();
  };

  const canAdjustBlur =
    Boolean(sourceDataUrl) &&
    !(
      initialStudy?.isBuiltIn &&
      sourceDataUrl === initialStudy.rawSourceImageUrl
    );

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={isNew ? 'Add case study project' : `Edit ${initialStudy.title} case study`}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#031A19]/70 p-4 overflow-y-auto"
      onClick={onClose}
    >
      <form
        onSubmit={handleSubmit}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-xl border border-[var(--color-hairline)] bg-[var(--color-surface)] p-5 sm:p-6 shadow-2xl"
      >
        <div className="flex items-start justify-between gap-4 border-b border-[var(--color-hairline)] pb-4">
          <div>
            <h2 className="font-display text-xl font-semibold text-[var(--color-ink)]">
              {isNew ? 'New Case Study Project' : `Edit ${initialStudy.title}`}
            </h2>
            <p className="mt-1 text-xs text-[var(--color-ink-muted)]">
              Upload an Instagram screenshot to apply the same strong blur with only Posts, Followers, and Following kept sharp.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close case study editor"
            className="inline-flex h-8 w-8 items-center justify-center rounded-md text-[var(--color-ink-muted)] cursor-pointer hover:bg-black/5 hover:text-[var(--color-ink)]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {errorMsg && (
          <div className="mt-4 rounded-lg border border-[#E6C2C2] bg-[#FDF2F2] px-3 py-2 text-xs text-[#842020]">
            {errorMsg}
          </div>
        )}

        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <label className="flex flex-col gap-1.5 text-xs font-medium text-[var(--color-ink)]">
            <span>Project name</span>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. ProDrift Academy"
              className="rounded-lg border border-[var(--color-hairline)] bg-[var(--color-canvas)] px-3 py-2 text-sm text-[var(--color-ink)] focus:border-[var(--color-rex-teal)] focus:outline-none focus:ring-2 focus:ring-[var(--color-rex-teal)]/20"
            />
          </label>

          <label className="flex flex-col gap-1.5 text-xs font-medium text-[var(--color-ink)]">
            <span>Category</span>
            <input
              type="text"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              placeholder="e.g. Motorsport & Training"
              className="rounded-lg border border-[var(--color-hairline)] bg-[var(--color-canvas)] px-3 py-2 text-sm text-[var(--color-ink)] focus:border-[var(--color-rex-teal)] focus:outline-none focus:ring-2 focus:ring-[var(--color-rex-teal)]/20"
            />
          </label>

          <label className="flex flex-col gap-1.5 text-xs font-medium text-[var(--color-ink)]">
            <span>Instagram URL</span>
            <input
              type="url"
              value={instagramUrl}
              onChange={(e) => setInstagramUrl(e.target.value)}
              placeholder="https://www.instagram.com/..."
              className="rounded-lg border border-[var(--color-hairline)] bg-[var(--color-canvas)] px-3 py-2 text-sm text-[var(--color-ink)] focus:border-[var(--color-rex-teal)] focus:outline-none focus:ring-2 focus:ring-[var(--color-rex-teal)]/20"
            />
          </label>
        </div>

        <label className="mt-4 flex flex-col gap-1.5 text-xs font-medium text-[var(--color-ink)]">
          <span>Services provided separated by commas</span>
          <input
            type="text"
            value={servicesText}
            onChange={(e) => setServicesText(e.target.value)}
            placeholder="e.g. Google Ads, SEO, Web Development"
            className="rounded-lg border border-[var(--color-hairline)] bg-[var(--color-canvas)] px-3 py-2 text-sm text-[var(--color-ink)] focus:border-[var(--color-rex-teal)] focus:outline-none focus:ring-2 focus:ring-[var(--color-rex-teal)]/20"
          />
        </label>

        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="rounded-lg border border-[var(--color-hairline)] bg-[var(--color-canvas)] p-4">
            <h3 className="text-xs font-semibold text-[var(--color-ink)]">
              Before statistics
            </h3>
            <div className="mt-3 grid grid-cols-3 gap-2.5">
              <label className="flex flex-col gap-1 text-[11px] text-[var(--color-ink-muted)]">
                <span>Posts</span>
                <input
                  type="text"
                  value={beforePosts}
                  onChange={(e) => setBeforePosts(e.target.value)}
                  placeholder="Count"
                  className="rounded-md border border-[var(--color-hairline)] bg-[var(--color-surface)] px-2.5 py-1.5 font-mono text-xs text-[var(--color-ink)] tabular-nums focus:border-[var(--color-rex-teal)] focus:outline-none"
                />
              </label>
              <label className="flex flex-col gap-1 text-[11px] text-[var(--color-ink-muted)]">
                <span>Followers</span>
                <input
                  type="text"
                  value={beforeFollowers}
                  onChange={(e) => setBeforeFollowers(e.target.value)}
                  placeholder="Count"
                  className="rounded-md border border-[var(--color-hairline)] bg-[var(--color-surface)] px-2.5 py-1.5 font-mono text-xs text-[var(--color-ink)] tabular-nums focus:border-[var(--color-rex-teal)] focus:outline-none"
                />
              </label>
              <label className="flex flex-col gap-1 text-[11px] text-[var(--color-ink-muted)]">
                <span>Following</span>
                <input
                  type="text"
                  value={beforeFollowing}
                  onChange={(e) => setBeforeFollowing(e.target.value)}
                  placeholder="Count"
                  className="rounded-md border border-[var(--color-hairline)] bg-[var(--color-surface)] px-2.5 py-1.5 font-mono text-xs text-[var(--color-ink)] tabular-nums focus:border-[var(--color-rex-teal)] focus:outline-none"
                />
              </label>
            </div>
          </div>

          <div className="rounded-lg border border-[var(--color-hairline)] bg-[var(--color-canvas)] p-4">
            <h3 className="text-xs font-semibold text-[var(--color-ink)]">
              After statistics current
            </h3>
            <div className="mt-3 grid grid-cols-3 gap-2.5">
              <label className="flex flex-col gap-1 text-[11px] text-[var(--color-ink-muted)]">
                <span>Posts</span>
                <input
                  type="text"
                  value={afterPosts}
                  onChange={(e) => setAfterPosts(e.target.value)}
                  placeholder="Count"
                  className="rounded-md border border-[var(--color-hairline)] bg-[var(--color-surface)] px-2.5 py-1.5 font-mono text-xs text-[var(--color-ink)] tabular-nums focus:border-[var(--color-rex-teal)] focus:outline-none"
                />
              </label>
              <label className="flex flex-col gap-1 text-[11px] text-[var(--color-ink-muted)]">
                <span>Followers</span>
                <input
                  type="text"
                  value={afterFollowers}
                  onChange={(e) => setAfterFollowers(e.target.value)}
                  placeholder="Count"
                  className="rounded-md border border-[var(--color-hairline)] bg-[var(--color-surface)] px-2.5 py-1.5 font-mono text-xs text-[var(--color-ink)] tabular-nums focus:border-[var(--color-rex-teal)] focus:outline-none"
                />
              </label>
              <label className="flex flex-col gap-1 text-[11px] text-[var(--color-ink-muted)]">
                <span>Following</span>
                <input
                  type="text"
                  value={afterFollowing}
                  onChange={(e) => setAfterFollowing(e.target.value)}
                  placeholder="Count"
                  className="rounded-md border border-[var(--color-hairline)] bg-[var(--color-surface)] px-2.5 py-1.5 font-mono text-xs text-[var(--color-ink)] tabular-nums focus:border-[var(--color-rex-teal)] focus:outline-none"
                />
              </label>
            </div>
          </div>
        </div>

        <div className="mt-5 flex flex-col gap-3 rounded-lg border border-dashed border-[var(--color-hairline)] bg-[var(--color-canvas)] p-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-xs font-semibold text-[var(--color-ink)]">
                Instagram screenshot
              </h3>
              <p className="text-[11px] text-[var(--color-ink-muted)]">
                Everything outside the statistics frame is automatically blurred strongly for both Before and After.
              </p>
            </div>
            <div>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={(e) => handleFileChange(e.target.files?.[0])}
                className="sr-only"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-2 rounded-lg border border-[var(--color-rex-teal)] bg-[var(--color-surface)] px-3.5 py-2 text-xs font-medium text-[var(--color-rex-teal)] cursor-pointer hover:bg-[#EFF6F5]"
              >
                <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{sourceDataUrl ? 'Replace screenshot' : 'Upload screenshot'}</span>
              </button>
            </div>
          </div>

          {canAdjustBlur && (
            <div className="grid grid-cols-2 gap-3 pt-2 sm:grid-cols-5 border-t border-[var(--color-hairline)]">
              <label className="flex flex-col gap-1 text-[11px] text-[var(--color-ink-muted)]">
                <span>Blur ({windowCfg.blurPx}px)</span>
                <input
                  type="range"
                  min={6}
                  max={28}
                  step={1}
                  value={windowCfg.blurPx}
                  onChange={(e) =>
                    setWindowCfg((prev) => ({
                      ...prev,
                      blurPx: Number(e.target.value),
                    }))
                  }
                />
              </label>
              <label className="flex flex-col gap-1 text-[11px] text-[var(--color-ink-muted)]">
                <span>Box X ({windowCfg.xPct}%)</span>
                <input
                  type="range"
                  min={5}
                  max={65}
                  step={0.5}
                  value={windowCfg.xPct}
                  onChange={(e) =>
                    setWindowCfg((prev) => ({
                      ...prev,
                      xPct: Number(e.target.value),
                    }))
                  }
                />
              </label>
              <label className="flex flex-col gap-1 text-[11px] text-[var(--color-ink-muted)]">
                <span>Box Y ({windowCfg.yPct}%)</span>
                <input
                  type="range"
                  min={2}
                  max={70}
                  step={0.5}
                  value={windowCfg.yPct}
                  onChange={(e) =>
                    setWindowCfg((prev) => ({
                      ...prev,
                      yPct: Number(e.target.value),
                    }))
                  }
                />
              </label>
              <label className="flex flex-col gap-1 text-[11px] text-[var(--color-ink-muted)]">
                <span>Box W ({windowCfg.wPct}%)</span>
                <input
                  type="range"
                  min={20}
                  max={75}
                  step={0.5}
                  value={windowCfg.wPct}
                  onChange={(e) =>
                    setWindowCfg((prev) => ({
                      ...prev,
                      wPct: Number(e.target.value),
                    }))
                  }
                />
              </label>
              <label className="flex flex-col gap-1 text-[11px] text-[var(--color-ink-muted)]">
                <span>Box H ({windowCfg.hPct}%)</span>
                <input
                  type="range"
                  min={4}
                  max={22}
                  step={0.5}
                  value={windowCfg.hPct}
                  onChange={(e) =>
                    setWindowCfg((prev) => ({
                      ...prev,
                      hPct: Number(e.target.value),
                    }))
                  }
                />
              </label>
            </div>
          )}

          {(beforePreviewUrl || afterPreviewUrl) && (
            <div className="grid grid-cols-1 gap-4 pt-2 sm:grid-cols-2">
              <div>
                <div className="mb-1.5 text-[11px] font-medium text-[var(--color-ink-muted)]">
                  Before preview
                </div>
                <div className="overflow-hidden rounded-lg bg-[#0c1014] aspect-[1.49/1]">
                  {beforePreviewUrl && (
                    <img
                      src={beforePreviewUrl}
                      alt={`${title || 'Project'} Before preview`}
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover"
                    />
                  )}
                </div>
              </div>
              <div>
                <div className="mb-1.5 text-[11px] font-medium text-[var(--color-ink-muted)]">
                  After preview
                </div>
                <div className="overflow-hidden rounded-lg bg-[#0c1014] aspect-[1.49/1]">
                  {afterPreviewUrl && (
                    <img
                      src={afterPreviewUrl}
                      alt={`${title || 'Project'} After preview`}
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover"
                    />
                  )}
                </div>
              </div>
            </div>
          )}
        </div>

        <label className="mt-4 flex items-center gap-2.5 text-xs text-[var(--color-ink)]">
          <input
            type="checkbox"
            checked={includeInPdf}
            onChange={(e) => setIncludeInPdf(e.target.checked)}
            className="h-4 w-4 rounded border-[var(--color-hairline)] accent-[var(--color-rex-teal)]"
          />
          <span>
            Include this case study page in the exported PDF when screenshot and Before and After statistics are ready
          </span>
        </label>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--color-hairline)] pt-4">
          {!isNew && !initialStudy.isBuiltIn && onDelete ? (
            <button
              type="button"
              onClick={() => {
                onDelete(initialStudy.id);
                onClose();
              }}
              className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-medium text-[#842020] cursor-pointer hover:bg-[#FDF2F2]"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Remove project</span>
            </button>
          ) : (
            <span />
          )}

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-[var(--color-hairline)] bg-[var(--color-surface)] px-4 py-2 text-xs font-medium text-[var(--color-ink)] cursor-pointer hover:bg-black/5"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-[var(--color-rex-teal)] px-4 py-2 text-xs font-medium text-[var(--color-rex-cream)] cursor-pointer hover:bg-[var(--color-rex-teal-soft)]"
            >
              Save case study
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
