import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, m, useReducedMotion } from 'motion/react';
import { useSearchParams } from 'react-router';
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
import {
  ARCHITECTURE_FLOW,
  TECHNICAL_EXPERTISE_LAYERS,
  type ExpertiseLayerId,
  type TechnicalLayer,
} from '@/config/technicalExpertise';
import { ModuleCard } from '@/components/system/ModuleCard';
import { StatusPill } from '@/components/system/StatusPill';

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

const EASE_OUT_EXPO: [number, number, number, number] = [0.22, 1, 0.36, 1];

function getCapabilityTone(level: TechnicalLayer['capabilityLevel']): 'live' | 'active' | 'beta' {
  if (level === 'Production Core') return 'live';
  if (level === 'Applied Architecture') return 'active';
  return 'beta';
}

export const TechnicalExplorer: React.FC = () => {
  const [searchParams] = useSearchParams();
  const [selectedLayerId, setSelectedLayerId] = useState<ExpertiseLayerId>('frontend');
  const [topicQuery, setTopicQuery] = useState('');
  const shouldReduceMotion = useReducedMotion();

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

  const activeFlowIndex = ARCHITECTURE_FLOW.findIndex((node) => node.id === activeLayer.id);

  return (
    <div className="space-y-6">
      {/* Architecture Flow Visualization */}
      <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 md:p-6">
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[var(--color-accent-text)]">
            <Cpu className="h-4 w-4 shrink-0" />
            <span>End-to-End System Architecture Flow</span>
          </div>
          <p className="text-xs text-[var(--color-fg-subtle)]">
            Click any stage node to inspect its underlying capabilities
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-7 gap-2.5 items-stretch">
          {ARCHITECTURE_FLOW.map((node, idx) => {
            const isSelected = activeLayer.id === node.id;
            const isCompiled = activeFlowIndex >= 0 && idx <= activeFlowIndex;
            return (
              <m.div
                key={node.id}
                initial={shouldReduceMotion ? false : { opacity: 0, y: 12 }}
                whileInView={shouldReduceMotion ? undefined : { opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: 0.4, delay: idx * 0.045, ease: EASE_OUT_EXPO }}
                className="flex items-center gap-1.5"
              >
                <button
                  type="button"
                  onClick={() => {
                    setTopicQuery('');
                    setSelectedLayerId(node.id);
                  }}
                  className={`relative flex-1 min-h-[58px] rounded-xl border p-3 text-left transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--color-accent)] ${
                    isSelected
                      ? 'border-[var(--color-accent)] bg-[var(--color-badge-active-bg)] text-[var(--color-fg)] -translate-y-0.5'
                      : isCompiled
                        ? 'border-[var(--color-badge-active-bd)] bg-[var(--color-bg)] text-[var(--color-fg)] hover:border-[var(--color-accent)]'
                        : 'border-[var(--color-border)] bg-[var(--color-bg)] text-[var(--color-fg-muted)] hover:border-[var(--color-accent)] hover:text-[var(--color-fg)]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1">
                    <p className="font-mono text-[10px] font-semibold text-[var(--color-accent-text)]">
                      {node.stage}
                    </p>
                    <span
                      aria-hidden="true"
                      className={`h-1.5 w-1.5 rounded-full transition-colors ${
                        isSelected
                          ? 'bg-[var(--color-accent-warm)]'
                          : isCompiled
                            ? 'bg-[var(--color-accent)]'
                            : 'bg-[var(--color-border-strong)]'
                      }`}
                    />
                  </div>
                  <p className="text-xs font-bold text-[var(--color-fg)] mt-0.5 leading-snug">
                    {node.label}
                  </p>
                  <p className="text-[11px] text-[var(--color-fg-subtle)] mt-0.5 leading-snug">
                    {node.role}
                  </p>
                </button>
                {idx < ARCHITECTURE_FLOW.length - 1 && (
                  <ArrowRight
                    aria-hidden="true"
                    className={`hidden lg:block h-3.5 w-3.5 shrink-0 transition-colors ${
                      activeFlowIndex > idx
                        ? 'text-[var(--color-accent-text)]'
                        : 'text-[var(--color-border-strong)]'
                    }`}
                  />
                )}
              </m.div>
            );
          })}
        </div>
      </div>

      {/* Filter Toolbar + 10-Layer Interactive Explorer */}
      <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 md:p-7">
        <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[var(--color-accent-text)]">
              10 Architectural Disciplines
            </p>
            <p className="text-sm text-[var(--color-fg-muted)] mt-1">
              Select a layer or filter by technology, pattern, or security standard.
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

        {/* Category Tabs */}
        <div
          role="tablist"
          aria-label="Full-stack technical layers"
          className="mb-6 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5"
        >
          {TECHNICAL_EXPERTISE_LAYERS.map((layer) => {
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
                className={`relative flex min-h-[48px] items-center gap-2.5 overflow-hidden rounded-xl border px-3 py-2.5 text-left transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--color-accent)] ${
                  isSelected
                    ? 'border-[var(--color-accent)] text-[var(--color-fg)]'
                    : matchesQuery
                      ? 'border-[var(--color-border)] bg-[var(--color-bg)] text-[var(--color-fg-muted)] hover:border-[var(--color-accent)] hover:text-[var(--color-fg)]'
                      : 'border-[var(--color-border)] bg-[var(--color-bg)]/50 text-[var(--color-fg-subtle)] opacity-45 hover:opacity-80'
                }`}
              >
                {isSelected && (
                  <m.span
                    layoutId={shouldReduceMotion ? undefined : 'techLayerActivePill'}
                    transition={{ type: 'spring', stiffness: 360, damping: 32 }}
                    aria-hidden="true"
                    className="absolute inset-0 bg-[var(--color-badge-active-bg)]"
                  />
                )}
                <Icon className="relative z-10 h-4 w-4 shrink-0 text-[var(--color-accent-text)]" />
                <div className="relative z-10 min-w-0">
                  <span className="block font-mono text-[10px] font-semibold text-[var(--color-fg-subtle)]">
                    {layer.letter}
                  </span>
                  <span className="block truncate text-xs font-semibold">{layer.shortTitle}</span>
                </div>
              </button>
            );
          })}
        </div>

        {/* Active Layer Detail Panel */}
        {matchingLayerIds.size === 0 ? (
          <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] p-8 text-center">
            <p className="text-sm font-medium text-[var(--color-fg)] mb-2">
              No technical disciplines match &ldquo;{topicQuery}&rdquo;.
            </p>
            <button
              type="button"
              onClick={() => setTopicQuery('')}
              className="min-h-[44px] inline-flex items-center rounded-xl border border-[var(--color-border-strong)] bg-[var(--color-surface)] px-4 py-2 text-xs font-semibold text-[var(--color-accent-text)] hover:border-[var(--color-accent)] cursor-pointer"
            >
              Reset Filter
            </button>
          </div>
        ) : (
          <AnimatePresence mode="wait" initial={false}>
            <m.div
              key={activeLayer.id}
              initial={shouldReduceMotion ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={shouldReduceMotion ? undefined : { opacity: 0, y: -6 }}
              transition={{ duration: 0.2, ease: EASE_OUT_EXPO }}
            >
              <ModuleCard
                code={`${activeLayer.code} — Layer ${activeLayer.letter}`}
                status={activeLayer.capabilityLevel}
                statusTone={getCapabilityTone(activeLayer.capabilityLevel)}
                variant="secondary"
              >
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                  <div className="lg:col-span-5 space-y-4">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--color-badge-active-bd)] bg-[var(--color-badge-active-bg)] text-[var(--color-accent-text)]">
                        <ActiveIcon className="h-5 w-5" />
                      </div>
                      <div>
                        <h3 className="type-h3 font-bold text-[var(--color-fg)]">
                          {activeLayer.title}
                        </h3>
                        <div className="mt-1">
                          <StatusPill
                            label={`${activeLayer.subtopics.length} Capabilities`}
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
                        Practical Application Examples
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

                  <div className="lg:col-span-7">
                    <p className="text-xs font-semibold uppercase tracking-wider text-[var(--color-fg-subtle)] mb-3">
                      Topics &amp; Engineering Coverage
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
                              duration: 0.24,
                              delay: Math.min(subIdx * 0.018, 0.22),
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
                </div>
              </ModuleCard>
            </m.div>
          </AnimatePresence>
        )}
      </div>
    </div>
  );
};
