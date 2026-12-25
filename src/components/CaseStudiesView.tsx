import { ArrowRight, Download, ExternalLink, Pencil, Plus, Upload } from 'lucide-react';
import type { CaseStudyRecord } from '../data/caseStudies';
import { CollectiveViewsShowcase } from './CollectiveViewsShowcase';
import {
  calculateStatDelta,
  getPdfExportCaseStudies,
  isCaseStudyComplete,
} from '../utils/caseStudyMath';

interface CaseStudiesViewProps {
  studies: CaseStudyRecord[];
  onEditStudy: (study: CaseStudyRecord) => void;
  onAddStudy: () => void;
  onToggleIncludeInPdf: (id: string) => void;
  onOpenPdfPreview: (studyId: string) => void;
  onOpenCollectiveViewsSlide: () => void;
}

function BlurredTemplateFrame({
  label,
  stats,
  onUpload,
  projectTitle,
}: {
  label: string;
  stats: { posts: string; followers: string; following: string };
  onUpload: () => void;
  projectTitle: string;
}) {
  return (
    <div className="relative overflow-hidden rounded-lg bg-[#0c1014] aspect-[1.49/1] w-full flex items-center justify-center">
      {/* Blurred Instagram profile silhouette matching the exact DX Drift framing */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 select-none p-[8%] blur-[12px] opacity-60 flex flex-col justify-between"
      >
        <div className="flex items-center gap-[8%] mt-[4%]">
          <div className="w-[21%] aspect-square rounded-full bg-white/18 shrink-0" />
          <div className="flex-1 flex flex-col gap-2.5">
            <div className="h-3.5 w-[36%] rounded bg-white/25" />
            <div className="h-2.5 w-[55%] rounded bg-white/12" />
            <div className="h-7 w-[72%] rounded bg-white/10" />
            <div className="h-2.5 w-[68%] rounded bg-white/15" />
            <div className="h-2.5 w-[48%] rounded bg-white/12" />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3 px-[2%]">
          <div className="h-7 rounded-md bg-white/14" />
          <div className="h-7 rounded-md bg-white/14" />
        </div>
        <div className="flex items-center justify-between gap-2 px-[2%] pb-[2%]">
          {Array.from({ length: 6 }).map((_, i) => (
            <div
              key={i}
              className="w-[12%] aspect-square rounded-full bg-white/14"
            />
          ))}
        </div>
      </div>

      {/* Sharp statistics frame matching the exact DX Drift visual treatment */}
      <button
        type="button"
        onClick={onUpload}
        aria-label={`Upload ${projectTitle} ${label} screenshot and statistics`}
        className="relative z-10 flex flex-col items-center gap-2 rounded-lg border border-white/25 bg-[#0c1014] px-4 py-2.5 text-center text-[#f5f5f5] cursor-pointer transition-colors hover:border-white/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
      >
        <div className="flex items-center gap-3 text-xs sm:text-[13px] tabular-nums whitespace-nowrap">
          <span>
            <strong className="font-semibold">{stats.posts || '—'}</strong>{' '}
            <span className="text-white/75">posts</span>
          </span>
          <span>
            <strong className="font-semibold">{stats.followers || '—'}</strong>{' '}
            <span className="text-white/75">followers</span>
          </span>
          <span>
            <strong className="font-semibold">{stats.following || '—'}</strong>{' '}
            <span className="text-white/75">following</span>
          </span>
        </div>
        <span className="inline-flex items-center gap-1 text-[11px] font-medium text-white/65">
          <Upload className="h-3 w-3" aria-hidden="true" />
          <span>Add screenshot &amp; stats</span>
        </span>
      </button>
    </div>
  );
}

function ContentPerformanceCard({
  study,
  onEdit,
  onToggleIncludeInPdf,
  onOpenPdfPreview,
}: {
  study: CaseStudyRecord;
  onEdit: () => void;
  onToggleIncludeInPdf: () => void;
  onOpenPdfPreview: () => void;
}) {
  const complete = isCaseStudyComplete(study);
  const showcaseUrl = study.showcaseImageUrl || study.afterImageUrl;

  return (
    <article
      data-testid={`case-study-${study.id}`}
      className="rounded-xl border border-[var(--color-rex-teal)]/35 bg-[var(--color-surface)] p-5 sm:p-6 shadow-xs"
    >
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--color-hairline)] pb-4">
        <div>
          <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-[var(--color-ink)]">
            {study.title}
          </h2>
          <div className="mt-1 flex flex-wrap items-center gap-x-2 text-xs text-[var(--color-ink-muted)]">
            <span className="font-semibold tracking-[0.12em] uppercase text-[var(--color-rex-teal)]">
              {study.category}
            </span>
            {study.instagramUrl && (
              <>
                <span aria-hidden="true">·</span>
                <a
                  href={study.instagramUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 font-medium text-[var(--color-rex-teal)] hover:underline whitespace-nowrap"
                >
                  <span>{study.handle}</span>
                  <ExternalLink className="h-3 w-3" aria-hidden="true" />
                </a>
              </>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {complete && (
            <button
              type="button"
              onClick={onToggleIncludeInPdf}
              aria-pressed={study.includeInPdf}
              className={`rounded-lg border px-3 py-1.5 text-xs font-medium whitespace-nowrap cursor-pointer transition-colors ${
                study.includeInPdf
                  ? 'border-[var(--color-rex-teal)] bg-[#EFF6F5] text-[var(--color-rex-teal-deep)]'
                  : 'border-[var(--color-hairline)] bg-[var(--color-surface)] text-[var(--color-ink-muted)] hover:text-[var(--color-ink)]'
              }`}
            >
              {study.includeInPdf ? 'Included in PDF' : 'Add to PDF'}
            </button>
          )}
          {complete && study.includeInPdf && (
            <button
              type="button"
              onClick={onOpenPdfPreview}
              className="rounded-lg border border-[var(--color-hairline)] bg-[var(--color-surface)] px-3 py-1.5 text-xs font-medium text-[var(--color-ink)] whitespace-nowrap cursor-pointer hover:border-[var(--color-rex-teal)] hover:text-[var(--color-rex-teal)]"
            >
              Preview slide
            </button>
          )}
          <button
            type="button"
            onClick={onEdit}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--color-hairline)] bg-[var(--color-surface)] px-3 py-1.5 text-xs font-medium text-[var(--color-ink)] whitespace-nowrap cursor-pointer hover:border-[var(--color-rex-teal)] hover:text-[var(--color-rex-teal)]"
          >
            <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Edit</span>
          </button>
        </div>
      </div>

      {/* Clean profile/reels showcase + Download */}
      <div className="mt-5 flex flex-col gap-2">
        <div className="flex items-baseline justify-between gap-2">
          <div className="flex items-baseline gap-2">
            <span className="font-display text-sm font-semibold text-[var(--color-ink)]">
              {study.title}
            </span>
            <span aria-hidden="true" className="text-xs text-[var(--color-ink-muted)]">·</span>
            <span className="text-xs font-medium text-[var(--color-rex-teal)]">
              {study.showcaseCaption ?? 'Instagram Reels & Pinned Performance Showcase'}
            </span>
          </div>
          {showcaseUrl && (
            <a
              href={showcaseUrl}
              download={`${study.id}-showcase.jpg`}
              aria-label={`Download ${study.title} showcase image`}
              className="inline-flex items-center gap-1 text-[11px] font-medium text-[var(--color-rex-teal)] hover:underline whitespace-nowrap"
            >
              <Download className="h-3 w-3" aria-hidden="true" />
              <span>Download</span>
            </a>
          )}
        </div>

        <div
          className="overflow-hidden rounded-md bg-[#0c1014] w-full"
          style={{ aspectRatio: study.showcaseAspectRatio ?? '1390 / 942' }}
        >
          <img
            src={showcaseUrl}
            alt={`${study.title} (${study.handle}) Instagram profile showcase`}
            referrerPolicy="no-referrer"
            className="block h-full w-full object-cover"
          />
        </div>
      </div>

      {/* Spotlight Reels metrics row emphasizing 1.9 MILLION VIEWS */}
      {study.spotlightMetrics && study.spotlightMetrics.length > 0 && (
        <div className="mt-5 grid grid-cols-1 gap-4 border-t border-[var(--color-hairline)] pt-4 sm:grid-cols-3">
          {study.spotlightMetrics.map((metric) => (
            <div
              key={metric.label}
              className={`flex flex-col gap-0.5 ${
                metric.highlight
                  ? 'rounded-lg border border-[#D4A72C]/45 bg-[#FDF9EC] px-3.5 py-2.5'
                  : 'py-1'
              }`}
            >
              <span
                className={`text-xs ${
                  metric.highlight
                    ? 'font-semibold uppercase tracking-[0.06em] text-[#8A6100]'
                    : 'text-[var(--color-ink-muted)]'
                }`}
              >
                {metric.label}
              </span>
              <span
                className={`font-mono font-semibold tabular-nums ${
                  metric.highlight
                    ? 'text-lg text-[var(--color-rex-teal-deep)]'
                    : 'text-sm text-[var(--color-ink)]'
                }`}
              >
                {metric.value}
              </span>
              <span className="text-xs text-[var(--color-ink-muted)] leading-snug">
                {metric.detail}
              </span>
            </div>
          ))}
        </div>
      )}

      {/* Editorial Case Study Narrative + Services Provided by Rex Media */}
      {study.narrativeParagraphs && study.narrativeParagraphs.length > 0 ? (
        <div className="mt-5 grid grid-cols-1 gap-6 border-t border-[var(--color-hairline)] pt-5 lg:grid-cols-[1.3fr_1fr]">
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-[0.1em] text-[var(--color-rex-teal)]">
              {study.narrativeTitle ?? 'Case Study Overview'}
            </h3>
            <div className="mt-2.5 flex flex-col gap-3 text-sm leading-relaxed text-[var(--color-ink)]">
              {study.narrativeParagraphs.map((para, idx) => (
                <p key={idx} className="text-[var(--color-ink-muted)]">
                  {para}
                </p>
              ))}
            </div>
          </div>

          {study.services && study.services.length > 0 && (
            <div className="lg:border-l lg:border-[var(--color-hairline)] lg:pl-6">
              <h3 className="text-xs font-semibold uppercase tracking-[0.1em] text-[var(--color-rex-teal)]">
                Services Provided by Rex Media
              </h3>
              {study.servicesSummary && (
                <p className="mt-1.5 text-xs leading-relaxed text-[var(--color-ink-muted)]">
                  {study.servicesSummary}
                </p>
              )}
              <ul className="mt-3 flex flex-col gap-2">
                {study.services.map((service) => (
                  <li
                    key={service}
                    className="flex items-center gap-2 text-xs font-medium text-[var(--color-ink)]"
                  >
                    <span
                      aria-hidden="true"
                      className="h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--color-rex-teal)]"
                    />
                    <span>{service}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      ) : (
        <div className="mt-5 grid grid-cols-1 gap-6 border-t border-[var(--color-hairline)] pt-4 lg:grid-cols-[1.45fr_1fr]">
          {study.contentServices && study.contentServices.length > 0 && (
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-[0.1em] text-[var(--color-rex-teal)]">
                {study.contentServicesTitle ?? 'Content Creation and Production'}
              </h3>
              {study.contentServicesSummary && (
                <p className="mt-1 text-xs leading-relaxed text-[var(--color-ink-muted)]">
                  {study.contentServicesSummary}
                </p>
              )}
              <ul className="mt-3 grid grid-cols-1 gap-x-5 gap-y-2 sm:grid-cols-2">
                {study.contentServices.map((service) => (
                  <li
                    key={service}
                    className="flex items-center gap-2 text-xs font-medium text-[var(--color-ink)]"
                  >
                    <span
                      aria-hidden="true"
                      className="h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--color-rex-teal)]"
                    />
                    <span>{service}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {study.services && study.services.length > 0 && (
            <div className="lg:border-l lg:border-[var(--color-hairline)] lg:pl-6">
              <h3 className="text-xs font-semibold uppercase tracking-[0.1em] text-[var(--color-rex-teal)]">
                {study.digitalServicesTitle ?? 'Additional Digital Marketing Services'}
              </h3>
              {study.digitalServicesSummary && (
                <p className="mt-1 text-xs leading-relaxed text-[var(--color-ink-muted)]">
                  {study.digitalServicesSummary}
                </p>
              )}
              <ul className="mt-3 flex flex-col gap-2">
                {study.services.map((service) => (
                  <li
                    key={service}
                    className="flex items-center gap-2 text-xs font-medium text-[var(--color-ink)]"
                  >
                    <span
                      aria-hidden="true"
                      className="h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--color-rex-teal)]"
                    />
                    <span>{service}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      {study.summaryNote && (
        <p className="mt-4 text-xs text-[var(--color-ink-muted)] leading-relaxed">
          {study.summaryNote}
        </p>
      )}
    </article>
  );
}

function CaseStudyCard({
  study,
  featured,
  onEdit,
  onToggleIncludeInPdf,
  onOpenPdfPreview,
}: {
  study: CaseStudyRecord;
  featured?: boolean;
  onEdit: () => void;
  onToggleIncludeInPdf: () => void;
  onOpenPdfPreview: () => void;
}) {
  const complete = isCaseStudyComplete(study);
  const postsDelta = calculateStatDelta(
    study.beforeStats.posts,
    study.afterStats.posts
  );
  const followersDelta = calculateStatDelta(
    study.beforeStats.followers,
    study.afterStats.followers
  );
  const followingDelta = calculateStatDelta(
    study.beforeStats.following,
    study.afterStats.following
  );

  const showFollowing = !study.hideFollowingStat;

  const metrics = [
    {
      label: 'Posts',
      before: study.beforeStats.posts || '—',
      after: study.afterStats.posts || '—',
      delta: postsDelta,
    },
    {
      label: 'Followers',
      before: study.beforeStats.followers || '—',
      after: study.afterStats.followers || '—',
      delta: followersDelta,
    },
    ...(showFollowing
      ? [
          {
            label: 'Following',
            before: study.beforeStats.following || '—',
            after: study.afterStats.following || '—',
            delta: followingDelta,
          },
        ]
      : []),
  ];

  return (
    <article
      data-testid={`case-study-${study.id}`}
      className={`rounded-xl border bg-[var(--color-surface)] p-5 sm:p-6 ${
        featured
          ? 'border-[var(--color-rex-teal)]/35 shadow-xs'
          : 'border-[var(--color-hairline)]'
      }`}
    >
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--color-hairline)] pb-4">
        <div>
          {study.servicesSummary ? (
            <>
              <h2
                className={`font-display font-semibold tracking-tight text-[var(--color-ink)] ${
                  featured ? 'text-2xl sm:text-3xl' : 'text-xl'
                }`}
              >
                {study.title}
              </h2>
              <div className="mt-1 flex flex-wrap items-center gap-x-2 text-xs text-[var(--color-ink-muted)]">
                <span className="font-semibold tracking-[0.12em] uppercase text-[var(--color-rex-teal)]">
                  {study.category}
                </span>
                {study.instagramUrl && (
                  <>
                    <span aria-hidden="true">·</span>
                    <a
                      href={study.instagramUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 font-medium text-[var(--color-rex-teal)] hover:underline whitespace-nowrap"
                    >
                      <span>{study.handle}</span>
                      <ExternalLink className="h-3 w-3" aria-hidden="true" />
                    </a>
                  </>
                )}
              </div>
            </>
          ) : (
            <>
              <div className="flex flex-wrap items-center gap-x-2 text-xs text-[var(--color-ink-muted)]">
                <span>{study.category}</span>
                <span aria-hidden="true">·</span>
                <span>{complete ? 'Verified screenshots' : 'Template ready'}</span>
                {study.instagramUrl && (
                  <>
                    <span aria-hidden="true" className="hidden sm:inline">·</span>
                    <a
                      href={study.instagramUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 font-medium text-[var(--color-rex-teal)] hover:underline whitespace-nowrap"
                    >
                      <span>{study.handle}</span>
                      <ExternalLink className="h-3 w-3" aria-hidden="true" />
                    </a>
                  </>
                )}
              </div>
              <h2
                className={`mt-1 font-display font-semibold tracking-tight text-[var(--color-ink)] ${
                  featured ? 'text-2xl sm:text-3xl' : 'text-xl'
                }`}
              >
                {study.title}
              </h2>
              {study.services && study.services.length > 0 && (
                <p className="mt-1.5 text-xs text-[var(--color-ink-muted)]">
                  <span className="font-medium text-[var(--color-ink)]">
                    Services provided:
                  </span>{' '}
                  {study.services.join(' · ')}
                </p>
              )}
            </>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {complete && (
            <button
              type="button"
              onClick={onToggleIncludeInPdf}
              aria-pressed={study.includeInPdf}
              className={`rounded-lg border px-3 py-1.5 text-xs font-medium whitespace-nowrap cursor-pointer transition-colors ${
                study.includeInPdf
                  ? 'border-[var(--color-rex-teal)] bg-[#EFF6F5] text-[var(--color-rex-teal-deep)]'
                  : 'border-[var(--color-hairline)] bg-[var(--color-surface)] text-[var(--color-ink-muted)] hover:text-[var(--color-ink)]'
              }`}
            >
              {study.includeInPdf ? 'Included in PDF' : 'Add to PDF'}
            </button>
          )}
          {complete && study.includeInPdf && (
            <button
              type="button"
              onClick={onOpenPdfPreview}
              className="rounded-lg border border-[var(--color-hairline)] bg-[var(--color-surface)] px-3 py-1.5 text-xs font-medium text-[var(--color-ink)] whitespace-nowrap cursor-pointer hover:border-[var(--color-rex-teal)] hover:text-[var(--color-rex-teal)]"
            >
              Preview slide
            </button>
          )}
          <button
            type="button"
            onClick={onEdit}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--color-hairline)] bg-[var(--color-surface)] px-3 py-1.5 text-xs font-medium text-[var(--color-ink)] whitespace-nowrap cursor-pointer hover:border-[var(--color-rex-teal)] hover:text-[var(--color-rex-teal)]"
          >
            <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{complete ? 'Edit' : 'Add screenshot'}</span>
          </button>
        </div>
      </div>

      {/* Heading directly above each screenshot pair + identical Before/After visual treatment */}
      <div className="mt-5 grid grid-cols-1 gap-5 md:grid-cols-2">
        <div className="flex flex-col gap-2">
          <div className="flex items-baseline justify-between gap-2">
            <div className="flex items-baseline gap-2">
              <span className="font-display text-sm font-semibold text-[var(--color-ink)]">
                {study.title}
              </span>
              <span aria-hidden="true" className="text-xs text-[var(--color-ink-muted)]">·</span>
              <span className="text-xs font-medium text-[var(--color-ink-muted)]">
                {study.beforeLabel ?? 'Before'}
              </span>
            </div>
            {study.beforeImageUrl && (
              <a
                href={study.beforeImageUrl}
                download={`${study.id}-before.jpg`}
                aria-label={`Download ${study.title} Before image`}
                className="inline-flex items-center gap-1 text-[11px] font-medium text-[var(--color-rex-teal)] hover:underline whitespace-nowrap"
              >
                <Download className="h-3 w-3" aria-hidden="true" />
                <span>Download</span>
              </a>
            )}
          </div>

          {study.beforeImageUrl ? (
            <div className={`overflow-hidden ${study.servicesSummary ? 'rounded-md' : 'rounded-lg'} bg-[#0c1014] aspect-[1.49/1] w-full`}>
              <img
                src={study.beforeImageUrl}
                alt={`${study.title} Instagram profile before — ${study.beforeStats.posts} posts, ${study.beforeStats.followers} followers${showFollowing ? `, ${study.beforeStats.following} following` : ''}`}
                referrerPolicy="no-referrer"
                className="block h-full w-full object-cover"
              />
            </div>
          ) : (
            <BlurredTemplateFrame
              label="Before"
              stats={study.beforeStats}
              onUpload={onEdit}
              projectTitle={study.title}
            />
          )}
        </div>

        <div className="flex flex-col gap-2">
          <div className="flex items-baseline justify-between gap-2">
            <div className="flex items-baseline gap-2">
              <span className="font-display text-sm font-semibold text-[var(--color-ink)]">
                {study.title}
              </span>
              <span aria-hidden="true" className="text-xs text-[var(--color-ink-muted)]">·</span>
              <span className="text-xs font-medium text-[var(--color-rex-teal)]">
                {study.afterLabel ?? 'After'}
              </span>
            </div>
            {study.afterImageUrl && (
              <a
                href={study.afterImageUrl}
                download={`${study.id}-after.jpg`}
                aria-label={`Download ${study.title} After image`}
                className="inline-flex items-center gap-1 text-[11px] font-medium text-[var(--color-rex-teal)] hover:underline whitespace-nowrap"
              >
                <Download className="h-3 w-3" aria-hidden="true" />
                <span>Download</span>
              </a>
            )}
          </div>

          {study.afterImageUrl ? (
            <div className={`overflow-hidden ${study.servicesSummary ? 'rounded-md' : 'rounded-lg'} bg-[#0c1014] aspect-[1.49/1] w-full`}>
              <img
                src={study.afterImageUrl}
                alt={`${study.title} Instagram profile after — ${study.afterStats.posts} posts, ${study.afterStats.followers} followers${showFollowing ? `, ${study.afterStats.following} following` : ''}`}
                referrerPolicy="no-referrer"
                className="block h-full w-full object-cover"
              />
            </div>
          ) : (
            <BlurredTemplateFrame
              label="After"
              stats={study.afterStats}
              onUpload={onEdit}
              projectTitle={study.title}
            />
          )}
        </div>
      </div>

      {/* Clean horizontal KPI delta strip */}
      <div
        className={`mt-5 grid grid-cols-1 gap-4 border-t border-[var(--color-hairline)] pt-4 ${
          metrics.length === 2 ? 'sm:grid-cols-2' : 'sm:grid-cols-3'
        }`}
      >
        {metrics.map((metric) => (
          <div key={metric.label} className="flex flex-col gap-0.5">
            <span className="text-xs text-[var(--color-ink-muted)]">
              {metric.label}
            </span>
            <div className="flex items-center gap-2 font-mono text-sm font-medium text-[var(--color-ink)] tabular-nums">
              <span className="text-[var(--color-ink-muted)]">{metric.before}</span>
              <ArrowRight
                className="h-3.5 w-3.5 text-[var(--color-ink-muted)] shrink-0"
                aria-hidden="true"
              />
              <span className="font-semibold text-[var(--color-ink)]">
                {metric.after}
              </span>
            </div>
            {metric.delta ? (
              <span
                className={`font-mono text-xs tabular-nums ${
                  metric.delta.direction === 'up'
                    ? 'text-[var(--color-rex-teal)] font-medium'
                    : 'text-[var(--color-ink-muted)]'
                }`}
              >
                {metric.delta.diffText}
                {metric.delta.pctText ? ` (${metric.delta.pctText})` : ''}
              </span>
            ) : (
              <span className="text-xs text-[var(--color-ink-muted)]">
                {complete ? 'Baseline not provided' : 'Add Before & After stats'}
              </span>
            )}
          </div>
        ))}
      </div>

      {study.servicesSummary && study.services && study.services.length > 0 && (
        <div className="mt-5 border-t border-[var(--color-hairline)] pt-4">
          <h3 className="text-xs font-semibold uppercase tracking-[0.1em] text-[var(--color-rex-teal)]">
            Services Provided by Rex Media
          </h3>
          <p className="mt-1 text-xs leading-relaxed text-[var(--color-ink-muted)] max-w-3xl">
            {study.servicesSummary}
          </p>
          <ul className="mt-3 grid grid-cols-1 gap-x-6 gap-y-2 sm:grid-cols-2 lg:grid-cols-4">
            {study.services.map((service) => (
              <li
                key={service}
                className="flex items-center gap-2 text-xs font-medium text-[var(--color-ink)]"
              >
                <span
                  aria-hidden="true"
                  className="h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--color-rex-teal)]"
                />
                <span>{service}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {study.summaryNote && (
        <p className="mt-3 text-xs text-[var(--color-ink-muted)] leading-relaxed">
          {study.summaryNote}
        </p>
      )}
    </article>
  );
}

export function CaseStudiesView({
  studies,
  onEditStudy,
  onAddStudy,
  onToggleIncludeInPdf,
  onOpenPdfPreview,
  onOpenCollectiveViewsSlide,
}: CaseStudiesViewProps) {
  const verifiedStudies = studies.filter((s) => s.isBuiltIn || isCaseStudyComplete(s));
  const verifiedIds = new Set(verifiedStudies.map((s) => s.id));
  const additionalStudies = studies.filter((s) => !verifiedIds.has(s.id));
  const pdfReadyCount = getPdfExportCaseStudies(studies).length;

  return (
    <section aria-label="Instagram Case Studies" className="flex flex-col gap-7">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--color-hairline)] pb-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-[var(--color-ink)] text-balance">
            Case Studies
          </h1>
          <p className="mt-1 text-sm text-[var(--color-ink-muted)] text-balance">
            Before and After Instagram comparisons showcasing verified client growth and services delivered by Rex Media.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <span className="text-xs font-medium text-[var(--color-ink-muted)] tabular-nums">
            {studies.length} projects · {pdfReadyCount} in PDF export
          </span>
          <button
            type="button"
            onClick={onAddStudy}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--color-rex-teal)] px-3.5 py-2 text-xs font-medium text-[var(--color-rex-cream)] whitespace-nowrap cursor-pointer hover:bg-[var(--color-rex-teal-soft)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-rex-teal)] focus-visible:ring-offset-2"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Add project</span>
          </button>
        </div>
      </div>

      <div className="flex flex-col gap-6">
        {verifiedStudies.map((study) =>
          study.layoutVariant === 'content-performance' ? (
            <ContentPerformanceCard
              key={study.id}
              study={study}
              onEdit={() => onEditStudy(study)}
              onToggleIncludeInPdf={() => onToggleIncludeInPdf(study.id)}
              onOpenPdfPreview={() => onOpenPdfPreview(study.id)}
            />
          ) : (
            <CaseStudyCard
              key={study.id}
              study={study}
              featured
              onEdit={() => onEditStudy(study)}
              onToggleIncludeInPdf={() => onToggleIncludeInPdf(study.id)}
              onOpenPdfPreview={() => onOpenPdfPreview(study.id)}
            />
          )
        )}
      </div>

      {additionalStudies.length > 0 && (
        <div className="flex flex-col gap-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="font-display text-lg font-semibold tracking-tight text-[var(--color-ink)]">
              Additional Case Studies
            </h2>
            <p className="text-xs text-[var(--color-ink-muted)]">
              Consistent layout ready for verified screenshots and metrics from your other clients.
            </p>
          </div>

          <div className="flex flex-col gap-5">
            {additionalStudies.map((study) => (
              <CaseStudyCard
                key={study.id}
                study={study}
                onEdit={() => onEditStudy(study)}
                onToggleIncludeInPdf={() => onToggleIncludeInPdf(study.id)}
                onOpenPdfPreview={() => onOpenPdfPreview(study.id)}
              />
            ))}
          </div>
        </div>
      )}

      <CollectiveViewsShowcase onPreviewSlide={onOpenCollectiveViewsSlide} />
    </section>
  );
}
