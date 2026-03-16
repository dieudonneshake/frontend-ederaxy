'use client';
import { useEffect, useState } from 'react';
import { curriculaApi, videosApi } from '@/lib/api';
import type { Curriculum, Cycle, Level, Video } from '@/types';
import { ChevronRight, Loader2 } from 'lucide-react';
import VideoCard from '@/components/video-card';
import { cn } from '@/lib/utils';

type Step = 'curriculum' | 'cycle' | 'level' | 'results';

export default function BrowsePage() {
  const [curricula, setCurricula] = useState<Curriculum[]>([]);
  const [cycles, setCycles] = useState<Cycle[]>([]);
  const [levels, setLevels] = useState<Level[]>([]);
  const [videos, setVideos] = useState<Video[]>([]);
  const [step, setStep] = useState<Step>('curriculum');
  const [sel, setSel] = useState<{ curriculum?: Curriculum; cycle?: Cycle; level?: Level }>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    curriculaApi.list()
      .then((r) => { setCurricula(r.data.data ?? []); })
      .catch(() => setError('Could not load curricula. Make sure the backend is running.'))
      .finally(() => setLoading(false));
  }, []);

  const pickCurriculum = async (c: Curriculum) => {
    setSel({ curriculum: c });
    setLoading(true);
    try {
      const r = await curriculaApi.getCycles(c.id);
      setCycles(r.data.data ?? []);
      setStep('cycle');
    } finally { setLoading(false); }
  };

  const pickCycle = async (cy: Cycle) => {
    setSel((s) => ({ ...s, cycle: cy }));
    setLoading(true);
    try {
      const r = await curriculaApi.getLevels(cy.id);
      setLevels(r.data.data ?? []);
      setStep('level');
    } finally { setLoading(false); }
  };

  const pickLevel = async (l: Level) => {
    setSel((s) => ({ ...s, level: l }));
    setLoading(true);
    try {
      const r = await videosApi.list({ levelId: l.id, limit: 40, sort: 'recent' });
      setVideos(r.data.data?.videos ?? []);
      setStep('results');
    } finally { setLoading(false); }
  };

  const goBack = (to: Step) => {
    setStep(to);
    if (to === 'curriculum') setSel({});
    else if (to === 'cycle') setSel((s) => ({ curriculum: s.curriculum }));
    else if (to === 'level') setSel((s) => ({ curriculum: s.curriculum, cycle: s.cycle }));
  };

  const currentItems =
    step === 'curriculum' ? curricula :
    step === 'cycle' ? cycles :
    step === 'level' ? levels : [];

  const getLabel = (item: any) => item.name ?? item.title ?? '';
  const getDesc = (item: any) => item.description ?? (item.ageRange ? `Ages ${item.ageRange}` : '') ?? '';

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-2 tracking-tight">Browse curricula</h1>

      {/* Breadcrumb */}
      <div className="flex items-center gap-1 text-sm text-muted-foreground mb-6 flex-wrap">
        <button onClick={() => goBack('curriculum')} className={cn('hover:text-foreground transition-colors', step === 'curriculum' && 'text-foreground font-semibold')}>
          All curricula
        </button>
        {sel.curriculum && (
          <>
            <ChevronRight className="h-3.5 w-3.5" />
            <button onClick={() => goBack('cycle')} className={cn('hover:text-foreground transition-colors', step === 'cycle' && 'text-foreground font-semibold')}>
              {sel.curriculum.name}
            </button>
          </>
        )}
        {sel.cycle && (
          <>
            <ChevronRight className="h-3.5 w-3.5" />
            <button onClick={() => goBack('level')} className={cn('hover:text-foreground transition-colors', step === 'level' && 'text-foreground font-semibold')}>
              {sel.cycle.name}
            </button>
          </>
        )}
        {sel.level && (
          <>
            <ChevronRight className="h-3.5 w-3.5" />
            <span className="text-foreground font-semibold">{sel.level.name}</span>
          </>
        )}
      </div>

      {loading ? (
        <div className="flex justify-center py-20">
          <Loader2 className="h-8 w-8 animate-spin text-[#009639]" />
        </div>
      ) : error ? (
        <p className="text-center text-destructive py-10">{error}</p>
      ) : step === 'results' ? (
        <div>
          <p className="text-sm text-muted-foreground mb-5">
            {videos.length} video{videos.length !== 1 ? 's' : ''} in{' '}
            <strong>{sel.level?.name}</strong> · {sel.cycle?.name} · {sel.curriculum?.name}
          </p>
          {videos.length === 0 ? (
            <p className="text-center text-muted-foreground py-16">No videos in this level yet.</p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
              {videos.map((v) => <VideoCard key={v.id} video={v} />)}
            </div>
          )}
        </div>
      ) : (
        <div>
          <p className="text-sm text-muted-foreground mb-5">
            {step === 'curriculum' && `${curricula.length} curricula available — select one to explore`}
            {step === 'cycle' && `Cycles in ${sel.curriculum?.name}`}
            {step === 'level' && `Levels in ${sel.cycle?.name}`}
          </p>
          {currentItems.length === 0 ? (
            <p className="text-center text-muted-foreground py-16">Nothing here yet.</p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {currentItems.map((item: any) => (
                <button
                  key={item.id}
                  onClick={() => {
                    if (step === 'curriculum') pickCurriculum(item);
                    else if (step === 'cycle') pickCycle(item);
                    else if (step === 'level') pickLevel(item);
                  }}
                  className="text-left p-5 rounded-xl border border-border hover:border-[#009639] hover:bg-[#009639]/5 transition-all group"
                >
                  <div className="font-semibold text-base group-hover:text-[#009639] transition-colors mb-1 leading-tight">
                    {getLabel(item)}
                  </div>
                  {getDesc(item) && (
                    <div className="text-xs text-muted-foreground line-clamp-2 mt-0.5">{getDesc(item)}</div>
                  )}
                  {item._count?.videos !== undefined && (
                    <div className="text-xs text-muted-foreground mt-2 font-medium">{item._count.videos} videos</div>
                  )}
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
