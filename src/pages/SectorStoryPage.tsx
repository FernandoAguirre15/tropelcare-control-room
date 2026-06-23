import { useEffect, useRef, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { getSectorStory } from '../api'
import type { SectorStory, StoryStage } from '../types'

// ─── Visual persistente ────────────────────────────────────────────────────────
// Cambia de acuerdo a la etapa activa mediante CSS custom properties
function StoryVisual({ stage }: { stage: StoryStage | null }) {
  if (!stage) return null

  return (
    <div
      className="sticky top-24 h-[60vh] rounded-xl border border-gray-800 bg-bunker-900 flex flex-col items-center justify-center p-8 transition-all duration-500"
      aria-live="polite"
      aria-label={`Visual de la etapa: ${stage.title}`}
    >
      <p className="font-mono text-xs text-gray-500 uppercase tracking-widest mb-4">
        {stage.visualKey}
      </p>
      <p className="text-6xl font-mono font-bold text-neon-green mb-3">
        {stage.metric}
      </p>
      <p className="text-sm font-mono text-gray-400 uppercase tracking-wider text-center">
        {stage.metricLabel}
      </p>
      <div className="absolute bottom-4 right-4 text-xs font-mono text-gray-700">
        etapa {stage.index + 1}
      </div>
    </div>
  )
}

// ─── Etapa individual ──────────────────────────────────────────────────────────
function StageSection({
  stage,
  isActive,
  onEnter,
}: {
  stage: StoryStage
  isActive: boolean
  onEnter: (index: number) => void
}) {
  const ref = useRef<HTMLElement | null>(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) onEnter(stage.index)
      },
      { rootMargin: '-30% 0px -30% 0px' }
    )

    observer.observe(el)
    return () => observer.disconnect()
  }, [stage.index, onEnter])

  return (
    <section
      ref={ref}
      id={`stage-${stage.index}`}
      tabIndex={0}
      aria-label={`Etapa ${stage.index + 1}: ${stage.title}`}
      className={`min-h-[60vh] flex flex-col justify-center py-16 transition-opacity duration-500 focus:outline-none focus:ring-2 focus:ring-neon-green/40 rounded ${
        isActive ? 'opacity-100' : 'opacity-30'
      }`}
    >
      <p className="font-mono text-xs text-neon-green uppercase tracking-widest mb-3">
        Etapa {stage.index + 1}
      </p>
      <h2 className="text-2xl font-semibold text-gray-100 mb-4">{stage.title}</h2>
      <p className="text-gray-400 leading-relaxed max-w-prose">{stage.description}</p>
    </section>
  )
}

// ─── Página principal ──────────────────────────────────────────────────────────
export default function SectorStoryPage() {
  const { id } = useParams<{ id: string }>()
  const [story, setStory] = useState<SectorStory | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')
  const [activeIndex, setActiveIndex] = useState(0)

  useEffect(() => {
    if (!id) return
    getSectorStory(id)
      .then(setStory)
      .catch(() => setError('No se pudo cargar la historia del sector.'))
      .finally(() => setIsLoading(false))
  }, [id])

  const activeStage: StoryStage | null =
    story?.stages.find((s) => s.index === activeIndex) ?? story?.stages[0] ?? null

  const progress =
    story && story.stages.length > 1
      ? (activeIndex / (story.stages.length - 1)) * 100
      : 0

  function scrollToStage(index: number) {
    document.getElementById(`stage-${index}`)?.scrollIntoView({ behavior: 'smooth' })
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-24">
        <p className="font-mono text-neon-green animate-pulse text-sm">
          Loading sector story...
        </p>
      </div>
    )
  }

  if (error || !story) {
    return (
      <div className="text-center py-24">
        <p className="text-neon-red font-mono text-sm">{error || 'Historia no encontrada.'}</p>
        <Link to="/dashboard" className="mt-4 inline-block text-xs font-mono text-gray-400 hover:text-gray-200 underline">
          ← Volver al dashboard
        </Link>
      </div>
    )
  }

  return (
    <div>
      {/* Header con View Transition cuando está disponible */}
      <div className="mb-10">
        <Link to="/dashboard" className="text-xs font-mono text-gray-500 hover:text-gray-300 transition-colors">
          ← Dashboard
        </Link>
        <h1 className="text-3xl font-semibold text-gray-100 mt-4">{story.sectorName}</h1>
        <p className="text-xs font-mono text-gray-500 uppercase tracking-widest mt-1">
          Sector Story Engine
        </p>
      </div>

      {/* Barra de progreso */}
      <div
        className="fixed top-14 left-0 right-0 h-0.5 bg-bunker-800 z-40"
        aria-label={`Progreso: ${Math.round(progress)}%`}
        role="progressbar"
        aria-valuenow={Math.round(progress)}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div
          className="h-full bg-neon-green transition-all duration-500 motion-reduce:transition-none"
          style={{ width: `${progress}%` }}
        />
      </div>

      {/* Navegación por teclado */}
      <div className="flex gap-2 mb-8 flex-wrap">
        {story.stages.map((stage) => (
          <button
            key={stage.index}
            onClick={() => scrollToStage(stage.index)}
            aria-current={stage.index === activeIndex ? 'true' : undefined}
            className={`px-2 py-1 text-xs font-mono border rounded transition-colors focus:outline-none focus:ring-2 focus:ring-neon-green/40 ${
              stage.index === activeIndex
                ? 'border-neon-green/60 text-neon-green bg-neon-green/5'
                : 'border-gray-700 text-gray-500 hover:text-gray-300'
            }`}
          >
            {stage.index + 1}
          </button>
        ))}
      </div>

      {/* Layout: narrativa + visual sticky */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
        {/* Columna de texto */}
        <div>
          {story.stages.map((stage) => (
            <StageSection
              key={stage.index}
              stage={stage}
              isActive={stage.index === activeIndex}
              onEnter={setActiveIndex}
            />
          ))}
        </div>

        {/* Visual persistente (oculto en mobile, visible en desktop) */}
        <div className="hidden lg:block">
          <StoryVisual stage={activeStage} />
        </div>
      </div>

      {/* Visual para mobile: aparece debajo de la etapa activa */}
      <div className="lg:hidden mt-6">
        <StoryVisual stage={activeStage} />
      </div>

      {/*
        CSS Scroll-driven Animations (soporte progresivo)
        El fallback es la opacidad controlada por IntersectionObserver ya implementada arriba.
        Solo aplica si el navegador soporta @scroll-timeline.
      */}
      <style>{`
        @supports (animation-timeline: scroll()) {
          @media (prefers-reduced-motion: no-preference) {
            .story-stage {
              animation: fadeInStage linear both;
              animation-timeline: view();
              animation-range: entry 10% entry 40%;
            }
            @keyframes fadeInStage {
              from { opacity: 0.2; transform: translateY(8px); }
              to   { opacity: 1;   transform: translateY(0);  }
            }
          }
        }
      `}</style>
    </div>
  )
}
