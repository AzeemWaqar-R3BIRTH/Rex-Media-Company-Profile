import { ArrowRight, Download, ExternalLink } from 'lucide-react';
import type { CaseStudyRecord } from '../data/caseStudies';
import { CollectiveViewsShowcase } from './CollectiveViewsShowcase';
import {
  calculateStatDelta,
  isCaseStudyComplete,
} from '../utils/caseStudyMath';

interface CaseStudiesViewProps {
  studies: CaseStudyRecord[];
  onOpenPdfPreview?: (studyId: string) => void;
  onOpenCollectiveViewsSlide?: () => void;
  includeCollectiveViews?: boolean;
}

function ContentPerformanceCard({
  study,
}: {
  study: CaseStudyRecord;
}) {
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
          <div className="mt-1 flex flex-wrap items-center gap-x-3 text-xs text-[var(--color-ink-muted)]">
            <span className="font-semibold tracking-[0.12em] uppercase text-[var(--color-rex-teal)]">
              {study.category}
            </span>
            {study.instagramUrl && (
              <a
                href={study.instagramUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 font-medium text-[var(--color-rex-teal)] hover:underline whitespace-nowrap"
              >
                <span>{study.handle}</span>
                <ExternalLink className="h-3 w-3" aria-hidden="true" />
              </a>
            )}
          </div>
        </div>

      </div>

      {/* Clean profile/reels showcase + Download */}
      <div className="mt-5 flex flex-col gap-2">
        <div className="flex items-baseline justify-between gap-2">
          <div className="flex items-baseline gap-3">
            <span className="font-display text-sm font-semibold text-[var(--color-ink)]">
              {study.title}
            </span>
            <span className="text-xs font-medium text-[var(--color-rex-teal)]">
              {study.showcaseCaption ?? 'Instagram Reels and Pinned Performance Showcase'}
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
            alt={`${study.title} ${study.handle} Instagram profile showcase`}
            referrerPolicy="no-referrer"
            className="block h-full w-full object-cover"
          />
        </div>
      </div>

      {/* Spotlight Reels metrics row */}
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
}: {
  study: CaseStudyRecord;
}) {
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
      before: study.beforeStats.posts || '0',
      after: study.afterStats.posts || '0',
      delta: postsDelta,
    },
    {
      label: 'Followers',
      before: study.beforeStats.followers || '0',
      after: study.afterStats.followers || '0',
      delta: followersDelta,
    },
    ...(showFollowing
      ? [
          {
            label: 'Following',
            before: study.beforeStats.following || '0',
            after: study.afterStats.following || '0',
            delta: followingDelta,
          },
        ]
      : []),
  ];

  return (
    <article
      data-testid={`case-study-${study.id}`}
      className="rounded-xl border border-[var(--color-rex-teal)]/35 bg-[var(--color-surface)] p-5 sm:p-6 shadow-xs"
    >
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--color-hairline)] pb-4">
        <div>
          {study.servicesSummary ? (
            <>
              <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-[var(--color-ink)]">
                {study.title}
              </h2>
              <div className="mt-1 flex flex-wrap items-center gap-x-3 text-xs text-[var(--color-ink-muted)]">
                <span className="font-semibold tracking-[0.12em] uppercase text-[var(--color-rex-teal)]">
                  {study.category}
                </span>
                {study.instagramUrl && (
                  <a
                    href={study.instagramUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 font-medium text-[var(--color-rex-teal)] hover:underline whitespace-nowrap"
                  >
                    <span>{study.handle}</span>
                    <ExternalLink className="h-3 w-3" aria-hidden="true" />
                  </a>
                )}
              </div>
            </>
          ) : (
            <>
              <div className="flex flex-wrap items-center gap-x-3 text-xs text-[var(--color-ink-muted)]">
                <span>{study.category}</span>
                <span>Verified case study</span>
                {study.instagramUrl && (
                  <a
                    href={study.instagramUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 font-medium text-[var(--color-rex-teal)] hover:underline whitespace-nowrap"
                  >
                    <span>{study.handle}</span>
                    <ExternalLink className="h-3 w-3" aria-hidden="true" />
                  </a>
                )}
              </div>
              <h2 className="mt-1 font-display text-2xl sm:text-3xl font-semibold tracking-tight text-[var(--color-ink)]">
                {study.title}
              </h2>
              {study.services && study.services.length > 0 && (
                <p className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[var(--color-ink-muted)]">
                  <span className="font-medium text-[var(--color-ink)]">
                    Services provided
                  </span>
                  {study.services.map((svc) => (
                    <span key={svc}>{svc}</span>
                  ))}
                </p>
              )}
            </>
          )}
        </div>

      </div>

      {/* Before and After Instagram comparison */}
      <div className="mt-5 grid grid-cols-1 gap-5 md:grid-cols-2">
        <div className="flex flex-col gap-2">
          <div className="flex items-baseline justify-between gap-2">
            <div className="flex items-baseline gap-2.5">
              <span className="font-display text-sm font-semibold text-[var(--color-ink)]">
                {study.title}
              </span>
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

          <div
            className={`overflow-hidden ${study.servicesSummary ? 'rounded-md' : 'rounded-lg'} bg-[#0c1014] aspect-[1.49/1] w-full`}
          >
            <img
              src={study.beforeImageUrl}
              alt={`${study.title} Instagram profile before ${study.beforeStats.posts} posts ${study.beforeStats.followers} followers${showFollowing ? ` ${study.beforeStats.following} following` : ''}`}
              referrerPolicy="no-referrer"
              className="block h-full w-full object-cover"
            />
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <div className="flex items-baseline justify-between gap-2">
            <div className="flex items-baseline gap-2.5">
              <span className="font-display text-sm font-semibold text-[var(--color-ink)]">
                {study.title}
              </span>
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

          <div
            className={`overflow-hidden ${study.servicesSummary ? 'rounded-md' : 'rounded-lg'} bg-[#0c1014] aspect-[1.49/1] w-full`}
          >
            <img
              src={study.afterImageUrl}
              alt={`${study.title} Instagram profile after ${study.afterStats.posts} posts ${study.afterStats.followers} followers${showFollowing ? ` ${study.afterStats.following} following` : ''}`}
              referrerPolicy="no-referrer"
              className="block h-full w-full object-cover"
            />
          </div>
        </div>
      </div>

      {/* Horizontal KPI delta strip */}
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
                {metric.delta.pctText ? `   ${metric.delta.pctText}` : ''}
              </span>
            ) : (
              <span className="text-xs text-[var(--color-ink-muted)]">
                Baseline not provided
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
  onOpenCollectiveViewsSlide,
  includeCollectiveViews = false,
}: CaseStudiesViewProps) {
  const verifiedStudies = studies.filter((s) => isCaseStudyComplete(s));

  return (
    <section aria-label="Instagram Case Studies" className="flex flex-col gap-7">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--color-hairline)] pb-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#004643]">
            Section 04 Case Studies
          </p>
          <h2 className="mt-1 font-display text-2xl sm:text-3xl font-bold tracking-tight text-[var(--color-ink)] text-balance">
            Verified Client Growth Case Studies
          </h2>
          <p className="mt-1 text-sm text-[var(--color-ink-muted)] text-balance">
            Before and After Instagram comparisons showcasing verified client growth and services delivered by Rex Media.
          </p>
        </div>

        <span className="text-xs font-medium text-[var(--color-ink-muted)] tabular-nums">
          {verifiedStudies.length} verified client case studies
        </span>
      </div>

      <div className="flex flex-col gap-6">
        {verifiedStudies.map((study) =>
          study.layoutVariant === 'content-performance' ? (
            <ContentPerformanceCard
              key={study.id}
              study={study}
            />
          ) : (
            <CaseStudyCard
              key={study.id}
              study={study}
            />
          )
        )}
      </div>

      {includeCollectiveViews && onOpenCollectiveViewsSlide && (
        <CollectiveViewsShowcase onPreviewSlide={onOpenCollectiveViewsSlide} />
      )}
    </section>
  );
}
