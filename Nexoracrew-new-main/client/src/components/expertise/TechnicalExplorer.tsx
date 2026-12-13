import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, m, useReducedMotion } from 'motion/react';
import { Link, useSearchParams } from 'react-router';
import {
  ArrowRight,
  Bot,
  Cloud,
  Compass,
  Cpu,
  Database,
  FlaskConical,
  Layout,
  Network,
  Search,
  Server,
  ShieldCheck,
  Workflow,
  X,
} from 'lucide-react';
import { SITE_CONFIG } from '@/config/site';
import {
  TECHNICAL_EXPERTISE_LAYERS,
  type ExpertiseLayerId,
  type TechnicalLayer,
} from '@/config/technicalExpertise';
import { ModuleCard } from '@/components/system/ModuleCard';
import { StatusPill } from '@/components/system/StatusPill';
import { getProjectStatusTone } from '@/utils/projectStatus';

const LAYER_ICONS: Record<ExpertiseLayerId, React.ComponentType<{ className?: string }>> = {
  frontend: Layout,
  backend: Server,
  database: Database,
  'api-integration': Network,
  security: ShieldCheck,
  'cloud-devops': Cloud,
  'ai-automation': Bot,
  'testing-qa': FlaskConical,
  'system-design': Workflow,
  'product-engineering': Compass,
};

// Balanced dual-arc coordinates (pct across 1000x520 diagram) preventing node overlap at >= 1024px
const ORBIT_COORDS: Record<ExpertiseLayerId, { pctX: number; pctY: number }> = {
  frontend: { pctX: 34, pctY: 13 },
  backend: { pctX: 14, pctY: 27 },
  database: { pctX: 11, pctY: 50 },
  'api-integration': { pctX: 14, pctY: 73 },
  security: { pctX: 34, pctY: 87 },
  'cloud-devops': { pctX: 66, pctY: 13 },
  'ai-automation': { pctX: 86, pctY: 27 },
  'testing-qa': { pctX: 89, pctY: 50 },
  'system-design': { pctX: 86, pctY: 73 },
  'product-engineering': { pctX: 66, pctY: 87 },
};

const EASE_OUT_EXPO: [number, number, number, number] = [0.22, 1, 0.36, 1];

function getCapabilityTone(level: TechnicalLayer['capabilityLevel']): 'live' | 'active' | 'beta' {
  if (level === 'Production Core') return 'live';
  if (level === 'Applied Architecture') return 'active';
  return 'beta';
}

export const TechnicalExplorer: React.FC = () => {
  const [searchParams] = useSearchParams();
  const [selectedLayerId, setSelectedLayerId] = useState<ExpertiseLayerId>('frontend');
  const [hoveredLayerId, setHoveredLayerId] = useState<ExpertiseLayerId | null>(null);
  const [topicQuery, setTopicQuery] = useState('');
  const [isDesktop, setIsDesktop] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(min-width: 1024px)').matches
  );
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)');
    const sync = () => setIsDesktop(mq.matches);
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  useEffect(() => {
    const paramLayer = searchParams.get('layer') as ExpertiseLayerId | null;
    const paramTopic = searchParams.get('topic');
    if (paramLayer && TECHNICAL_EXPERTISE_LAYERS.some((l) => l.id === paramLayer)) {
      setSelectedLayerId(paramLayer);
    }
    if (paramTopic !== null) {
      setTopicQuery(paramTopic);
    }
  }, [searchParams]);

  useEffect(() => {
    const onSelectLayer = (event: Event) => {
      const custom = event as CustomEvent<{ layerId?: ExpertiseLayerId; topic?: string }>;
      if (
        custom.detail?.layerId &&
        TECHNICAL_EXPERTISE_LAYERS.some((l) => l.id === custom.detail.layerId)
      ) {
        setSelectedLayerId(custom.detail.layerId);
      }
      if (custom.detail?.topic !== undefined) {
        setTopicQuery(custom.detail.topic);
      }
    };
    window.addEventListener('insyraa:select-tech-layer', onSelectLayer);
    return () => window.removeEventListener('insyraa:select-tech-layer', onSelectLayer);
  }, []);

  const normalizedQuery = topicQuery.trim().toLowerCase();

  const matchingLayerIds = useMemo(() => {
    if (!normalizedQuery) return new Set(TECHNICAL_EXPERTISE_LAYERS.map((l) => l.id));
    const tokens = normalizedQuery.split(/\s+/).filter(Boolean);
    const ids = new Set<ExpertiseLayerId>();
    for (const layer of TECHNICAL_EXPERTISE_LAYERS) {
      const haystack = [
        layer.title,
        layer.shortTitle,
        layer.overview,
        ...layer.problemsSolved,
        ...layer.practicalApplications,
        ...layer.subtopics,
      ]
        .join(' ')
        .toLowerCase();
      if (tokens.every((token) => haystack.includes(token))) {
        ids.add(layer.id);
      }
    }
    return ids;
  }, [normalizedQuery]);

  const activeLayer = useMemo(() => {
    const direct = TECHNICAL_EXPERTISE_LAYERS.find((l) => l.id === selectedLayerId);
    if (direct && (!normalizedQuery || matchingLayerIds.has(direct.id))) {
      return direct;
    }
    const firstMatch = TECHNICAL_EXPERTISE_LAYERS.find((l) => matchingLayerIds.has(l.id));
    return firstMatch || direct || TECHNICAL_EXPERTISE_LAYERS[0];
  }, [matchingLayerIds, normalizedQuery, selectedLayerId]);

  const ActiveIcon = LAYER_ICONS[activeLayer.id];

  const matchingSubtopics = useMemo(() => {
    if (!normalizedQuery) return activeLayer.subtopics;
    const tokens = normalizedQuery.split(/\s+/).filter(Boolean);
    const matched = activeLayer.subtopics.filter((sub) =>
      tokens.some((tok) => sub.toLowerCase().includes(tok))
    );
    return matched.length > 0 ? matched : activeLayer.subtopics;
  }, [activeLayer, normalizedQuery]);

  const relatedProjects = useMemo(
    () =>
      SITE_CONFIG.projects.filter((proj) =>
        (activeLayer.relatedProjectSlugs as readonly string[]).includes(proj.slug)
      ),
    [activeLayer]
  );

  const focalRayLayerId = hoveredLayerId ?? activeLayer.id;

  const handleNodeKeyDown = (e: React.KeyboardEvent, idx: number) => {
    const total = TECHNICAL_EXPERTISE_LAYERS.length;
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedLayerId(TECHNICAL_EXPERTISE_LAYERS[(idx + 1) % total].id);
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedLayerId(TECHNICAL_EXPERTISE_LAYERS[(idx - 1 + total) % total].id);
    }
  };

  return (
    <div className="space-y-8">
      {/* Search Filter Header + Active Subnodes Bar */}
      <div className="rounded-2xl border border-[var(--color-border-strong)] bg-[var(--color-surface)] p-5 md:p-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[var(--color-accent-text)]">
              <Cpu className="h-4 w-4 shrink-0" />
              <span>Interactive INSYRAA Core — 10 Engineering Domains</span>
            </div>
            <p className="text-sm text-[var(--color-fg-muted)] mt-1">
              Select any connected node to inspect capabilities, problems solved, and live platform
              systems.
            </p>
          </div>

          <div className="relative w-full md:w-80">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--color-accent-text)]" />
            <input
              type="search"
              value={topicQuery}
              onChange={(e) => setTopicQuery(e.target.value)}
              placeholder="Filter topics (e.g. FastAPI, RAG, RBAC)..."
              aria-label="Filter technical expertise topics"
              className="w-full min-h-[44px] rounded-xl border border-[var(--color-border-strong)] bg-[var(--color-bg)] py-2 pl-9 pr-9 text-sm text-[var(--color-fg)] placeholder:text-[var(--color-fg-subtle)] focus:border-[var(--color-accent)] focus:outline-none"
            />
            {topicQuery && (
              <button
                type="button"
                onClick={() => setTopicQuery('')}
                aria-label="Clear technical topic filter"
                className="absolute right-2 top-1/2 -translate-y-1/2 inline-flex h-8 w-8 items-center justify-center rounded-lg text-[var(--color-fg-muted)] hover:text-[var(--color-fg)] cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* DESKTOP: Spatial 1-Hub + 10-Domain Interactive Constellation Canvas */}
        {isDesktop ? (
          <div className="mt-6 relative h-[520px] w-full overflow-hidden rounded-2xl border border-[var(--color-border)] bg-[var(--color-bg)]">
            <div
              aria-hidden="true"
              className="bg-build-grid pointer-events-none absolute inset-0 opacity-45"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  'radial-gradient(circle at 50% 50%, var(--color-spotlight) 0%, transparent 62%)',
              }}
            />

            {/* Animated SVG Connections connecting Central Hub (500, 260) to all 10 Domain Nodes */}
            <svg
              aria-hidden="true"
              viewBox="0 0 1000 520"
              preserveAspectRatio="none"
              className="pointer-events-none absolute inset-0 h-full w-full"
            >
              <circle
                cx="500"
                cy="260"
                r="146"
                fill="none"
                stroke="var(--color-border-strong)"
                strokeWidth="1"
                strokeDasharray="4 8"
              />
              <circle
                cx="500"
                cy="260"
                r="225"
                fill="none"
                stroke="var(--color-border)"
                strokeWidth="1"
              />

              {TECHNICAL_EXPERTISE_LAYERS.map((layer) => {
                const { pctX, pctY } = ORBIT_COORDS[layer.id];
                const tx = pctX * 10;
                const ty = pctY * 5.2;
                const isActive = focalRayLayerId === layer.id;
                const matches = matchingLayerIds.has(layer.id);
                return (
                  <g key={layer.id}>
                    <line
                      x1="500"
                      y1="260"
                      x2={tx}
                      y2={ty}
                      stroke={isActive ? 'var(--color-accent)' : 'var(--color-border-strong)'}
                      strokeWidth={isActive ? 2.4 : 1.15}
                      strokeOpacity={!matches ? 0.2 : isActive ? 0.9 : 0.55}
                    />
                    {isActive && (
                      <line
                        x1="500"
                        y1="260"
                        x2={tx}
                        y2={ty}
                        className="sx-node-ray-active"
                        stroke="var(--color-accent-warm)"
                        strokeWidth="2.4"
                        strokeOpacity="0.9"
                      />
                    )}
                    <circle
                      cx={tx}
                      cy={ty}
                      r={isActive ? 5 : 3}
                      fill={isActive ? 'var(--color-accent-warm)' : 'var(--color-accent)'}
                      opacity={matches ? 1 : 0.3}
                    />
                  </g>
                );
              })}
            </svg>

            {/* Central INSYRAA Hub Node */}
            <div className="pointer-events-none absolute left-1/2 top-1/2 z-10 -translate-x-1/2 -translate-y-1/2">
              <div className="flex h-32 w-32 flex-col items-center justify-center rounded-full border-2 border-[var(--color-accent)] bg-[var(--color-surface)] p-3 text-center shadow-lg">
                <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-[var(--color-accent-text)]">
                  INSYRAA CORE
                </span>
                <p className="mt-1 font-display text-sm font-bold text-[var(--color-fg)] leading-tight">
                  {activeLayer.shortTitle}
                </p>
                <span className="mt-1.5 rounded-full bg-[var(--color-badge-active-bg)] px-2 py-0.5 font-mono text-[10px] font-semibold text-[var(--color-accent-text)]">
                  {activeLayer.subtopics.length} Nodes
                </span>
              </div>
            </div>

            {/* 10 Keyboard-Accessible Orbital Domain Buttons */}
            <div role="tablist" aria-label="Full-stack technical layers">
              {TECHNICAL_EXPERTISE_LAYERS.map((layer, idx) => {
                const Icon = LAYER_ICONS[layer.id];
                const { pctX, pctY } = ORBIT_COORDS[layer.id];
                const isSelected = activeLayer.id === layer.id;
                const matchesQuery = matchingLayerIds.has(layer.id);
                return (
                  <button
                    key={layer.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => setSelectedLayerId(layer.id)}
                    onMouseEnter={() => setHoveredLayerId(layer.id)}
                    onMouseLeave={() => setHoveredLayerId(null)}
                    onKeyDown={(e) => handleNodeKeyDown(e, idx)}
                    style={{ left: `${pctX}%`, top: `${pctY}%` }}
                    className={`absolute z-20 -translate-x-1/2 -translate-y-1/2 flex min-h-[46px] min-w-[146px] max-w-[172px] items-center gap-2.5 rounded-xl border px-3 py-2 text-left transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--color-accent)] ${
                      isSelected
                        ? 'border-[var(--color-accent)] bg-[var(--color-surface)] text-[var(--color-fg)] shadow-md ring-2 ring-[var(--color-accent)]/25 scale-[1.03]'
                        : matchesQuery
                          ? 'border-[var(--color-border-strong)] bg-[var(--color-surface)]/95 text-[var(--color-fg-muted)] hover:border-[var(--color-accent)] hover:text-[var(--color-fg)]'
                          : 'border-[var(--color-border)] bg-[var(--color-surface)]/50 text-[var(--color-fg-subtle)] opacity-40 hover:opacity-80'
                    }`}
                  >
                    <div
                      className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border ${
                        isSelected
                          ? 'border-[var(--color-accent)] bg-[var(--color-badge-active-bg)] text-[var(--color-accent-text)]'
                          : 'border-[var(--color-border)] bg-[var(--color-bg)] text-[var(--color-fg-muted)]'
                      }`}
                    >
                      <Icon className="h-3.5 w-3.5" />
                    </div>
                    <div className="min-w-0">
                      <span className="block font-mono text-[9px] font-semibold text-[var(--color-fg-subtle)]">
                        {layer.letter}
                      </span>
                      <span className="block truncate text-xs font-bold leading-tight">
                        {layer.shortTitle}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        ) : (
          /* DEDICATED MOBILE: Simplified Hub Banner + Tactile Touch Node Grid */
          <div className="mt-5 space-y-4">
            <div className="flex items-center justify-between rounded-xl border border-[var(--color-accent)]/40 bg-[var(--color-bg)] px-4 py-3">
              <div>
                <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[var(--color-accent-text)]">
                  INSYRAA CORE // LAYER {activeLayer.letter}
                </span>
                <p className="font-display text-sm font-bold text-[var(--color-fg)]">
                  {activeLayer.title}
                </p>
              </div>
              <StatusPill label={`${activeLayer.subtopics.length} Nodes`} tone="active" />
            </div>

            <div
              role="tablist"
              aria-label="Full-stack technical layers"
              className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2.5"
            >
              {TECHNICAL_EXPERTISE_LAYERS.map((layer, idx) => {
                const Icon = LAYER_ICONS[layer.id];
                const isSelected = activeLayer.id === layer.id;
                const matchesQuery = matchingLayerIds.has(layer.id);
                return (
                  <button
                    key={layer.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => setSelectedLayerId(layer.id)}
                    onKeyDown={(e) => handleNodeKeyDown(e, idx)}
                    className={`flex min-h-[50px] items-center gap-2 rounded-xl border px-3 py-2 text-left transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--color-accent)] ${
                      isSelected
                        ? 'border-[var(--color-accent)] bg-[var(--color-badge-active-bg)] text-[var(--color-fg)]'
                        : matchesQuery
                          ? 'border-[var(--color-border)] bg-[var(--color-bg)] text-[var(--color-fg-muted)]'
                          : 'border-[var(--color-border)] bg-[var(--color-bg)]/50 text-[var(--color-fg-subtle)] opacity-45'
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0 text-[var(--color-accent-text)]" />
                    <div className="min-w-0">
                      <span className="block font-mono text-[9px] font-semibold text-[var(--color-fg-subtle)]">
                        {layer.letter}
                      </span>
                      <span className="block truncate text-xs font-semibold">
                        {layer.shortTitle}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Contextual Domain Inspector Panel */}
      {matchingLayerIds.size === 0 ? (
        <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-8 text-center">
          <p className="text-sm font-medium text-[var(--color-fg)] mb-2">
            No technical disciplines match &ldquo;{topicQuery}&rdquo;.
          </p>
          <button
            type="button"
            onClick={() => setTopicQuery('')}
            className="min-h-[44px] inline-flex items-center rounded-xl border border-[var(--color-border-strong)] bg-[var(--color-bg)] px-4 py-2 text-xs font-semibold text-[var(--color-accent-text)] hover:border-[var(--color-accent)] cursor-pointer"
          >
            Reset Filter
          </button>
        </div>
      ) : (
        <AnimatePresence mode="wait" initial={false}>
          <m.div
            key={activeLayer.id}
            role="tabpanel"
            initial={shouldReduceMotion ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={shouldReduceMotion ? undefined : { opacity: 0, y: -6 }}
            transition={{ duration: 0.22, ease: EASE_OUT_EXPO }}
          >
            <ModuleCard
              code={`${activeLayer.code} — Domain ${activeLayer.letter}`}
              status={activeLayer.capabilityLevel}
              statusTone={getCapabilityTone(activeLayer.capabilityLevel)}
              variant="secondary"
            >
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
                {/* Capabilities overview & Problems Solved */}
                <div className="lg:col-span-5 space-y-4">
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-[var(--color-badge-active-bd)] bg-[var(--color-badge-active-bg)] text-[var(--color-accent-text)]">
                      <ActiveIcon className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="type-h3 font-bold text-[var(--color-fg)]">
                        {activeLayer.title}
                      </h3>
                      <div className="mt-1">
                        <StatusPill
                          label={`${activeLayer.subtopics.length} Subnodes`}
                          tone="neutral"
                        />
                      </div>
                    </div>
                  </div>

                  <p className="text-sm md:text-base text-[var(--color-fg-muted)] leading-relaxed">
                    {activeLayer.overview}
                  </p>

                  <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] p-4">
                    <p className="text-xs font-semibold uppercase tracking-wider text-[var(--color-accent-text)] mb-2.5">
                      Engineering Problems Solved
                    </p>
                    <ul className="space-y-2 text-xs md:text-sm text-[var(--color-fg-muted)]">
                      {activeLayer.problemsSolved.map((item) => (
                        <li key={item} className="flex items-start gap-2">
                          <span
                            aria-hidden="true"
                            className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--color-accent-warm)]"
                          />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] p-4">
                    <p className="text-xs font-semibold uppercase tracking-wider text-[var(--color-fg-subtle)] mb-2.5">
                      Practical Applications
                    </p>
                    <ul className="space-y-2 text-xs md:text-sm text-[var(--color-fg-muted)]">
                      {activeLayer.practicalApplications.map((example) => (
                        <li key={example} className="flex items-start gap-2">
                          <span
                            aria-hidden="true"
                            className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--color-accent)]"
                          />
                          <span>{example}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Technology Subnodes + Actual INSYRAA Projects */}
                <div className="lg:col-span-7 space-y-6">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-[var(--color-fg-subtle)] mb-3">
                      Connected Technology Subnodes
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5">
                      {activeLayer.subtopics.map((topic, subIdx) => {
                        const isHighlighted =
                          normalizedQuery.length > 0 && matchingSubtopics.includes(topic);
                        return (
                          <m.div
                            key={topic}
                            initial={shouldReduceMotion ? false : { opacity: 0, y: 6 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{
                              duration: 0.22,
                              delay: Math.min(subIdx * 0.016, 0.2),
                              ease: EASE_OUT_EXPO,
                            }}
                            className={`rounded-xl border px-3 py-2.5 text-xs font-medium transition-colors ${
                              isHighlighted
                                ? 'border-[var(--color-accent)] bg-[var(--color-badge-active-bg)] text-[var(--color-fg)] font-semibold'
                                : 'border-[var(--color-border)] bg-[var(--color-bg)] text-[var(--color-fg)] hover:border-[var(--color-border-strong)]'
                            }`}
                          >
                            {topic}
                          </m.div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Verified Related INSYRAA Systems */}
                  <div className="border-t border-[var(--color-divider)] pt-5">
                    <p className="text-xs font-semibold uppercase tracking-wider text-[var(--color-accent-text)] mb-3">
                      Verified INSYRAA Systems Using This Domain
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {relatedProjects.map((project) => (
                        <Link
                          key={project.slug}
                          to={`/work/${project.slug}`}
                          className="group flex flex-col justify-between rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] p-4 transition-colors hover:border-[var(--color-accent)] focus-visible:outline-2 focus-visible:outline-[var(--color-accent)]"
                        >
                          <div>
                            <div className="mb-1.5 flex items-center justify-between gap-2">
                              <span className="font-mono text-[10px] font-semibold text-[var(--color-fg-subtle)]">
                                {project.code}
                              </span>
                              <StatusPill
                                label={project.status}
                                tone={getProjectStatusTone(project.status)}
                              />
                            </div>
                            <h4 className="text-sm font-bold text-[var(--color-fg)] group-hover:text-[var(--color-accent-text)] transition-colors">
                              {project.title}
                            </h4>
                            <p className="mt-1 text-xs text-[var(--color-fg-muted)] line-clamp-2">
                              {project.summary}
                            </p>
                          </div>
                          <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-[var(--color-accent-text)]">
                            Inspect case study
                            <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                          </span>
                        </Link>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </ModuleCard>
          </m.div>
        </AnimatePresence>
      )}
    </div>
  );
};
