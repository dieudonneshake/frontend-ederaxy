'use client';
import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { videosApi, quizzesApi } from '@/lib/api';
import type { Video, Quiz, QuizResult } from '@/types';
import { Loader2, ThumbsUp, Share2, Bookmark, ChevronDown } from 'lucide-react';
import VideoCard from '@/components/video-card';
import { useAuthStore } from '@/lib/store/auth.store';
import { formatViews, timeAgo, getInitials } from '@/lib/utils';

export default function WatchPage() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuthStore();
  const [video, setVideo] = useState<Video | null>(null);
  const [related, setRelated] = useState<Video[]>([]);
  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<'quiz' | 'summary' | 'notes' | 'related'>('quiz');
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [result, setResult] = useState<QuizResult | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [liked, setLiked] = useState(false);
  const [sumLang, setSumLang] = useState<'en' | 'fr'>('en');

  useEffect(() => {
    if (!id) return;
    Promise.all([
      videosApi.get(id),
      videosApi.list({ limit: 12, sort: 'recent' }),
      quizzesApi.getByVideo(id),
    ]).then(([v, r, q]) => {
      setVideo(v.data.data);
      setRelated((r.data.data.videos ?? []).filter((x: Video) => x.id !== id));
      setQuiz(q.data.data);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, [id]);

  const handleSubmitQuiz = async () => {
    if (!quiz) return;
    setSubmitting(true);
    const res = await quizzesApi.submit(quiz.id, answers);
    setResult(res.data.data.result);
    setSubmitting(false);
  };

  const handleLike = async () => {
    if (!id) return;
    await videosApi.like(id);
    setLiked(!liked);
  };

  if (loading) return <div className="flex justify-center py-20"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;
  if (!video) return <div className="p-8 text-center text-muted-foreground">Video not found.</div>;

  const note = video.notes?.[0];

  return (
    <div className="max-w-4xl mx-auto px-4 py-5">
      {/* Player */}
      <div className="aspect-video bg-black rounded-xl overflow-hidden mb-4 flex items-center justify-center">
        {video.hlsUrl || video.storageUrl ? (
          <video src={video.storageUrl ?? video.hlsUrl} controls className="w-full h-full" />
        ) : (
          <div className="text-center text-white/40">
            <div className="text-6xl mb-3">🎬</div>
            <p className="text-sm">Video processing…</p>
          </div>
        )}
      </div>

      {/* Title & actions */}
      <h1 className="text-xl font-bold mb-2">{video.title}</h1>
      <div className="flex items-center gap-3 flex-wrap mb-3 text-sm text-muted-foreground">
        <span>{formatViews(video.viewsCount)} views</span>
        <span>·</span>
        <span>{timeAgo(video.createdAt)}</span>
        {video.curriculum && <span className="px-2 py-0.5 rounded-full bg-primary/10 text-primary text-xs font-semibold">{video.curriculum.name}</span>}
        {video.level && <span className="px-2 py-0.5 rounded-full bg-secondary text-xs font-medium">{video.level.name}</span>}
        {video.subject && <span className="px-2 py-0.5 rounded-full bg-secondary text-xs font-medium">{video.subject.name}</span>}
      </div>

      <div className="flex items-center gap-2 pb-4 border-b border-border mb-4 flex-wrap">
        <div className="flex bg-secondary rounded-full overflow-hidden">
          <button onClick={handleLike} className={`flex items-center gap-2 px-4 py-2 text-sm font-bold border-r border-border hover:bg-accent transition-colors ${liked ? 'text-primary' : ''}`}>
            <ThumbsUp className="h-4 w-4" /> {formatViews(video.likesCount + (liked ? 1 : 0))}
          </button>
          <button className="px-3 py-2 hover:bg-accent transition-colors"><ChevronDown className="h-4 w-4" /></button>
        </div>
        <button className="flex items-center gap-2 px-4 py-2 bg-secondary rounded-full text-sm font-bold hover:bg-accent transition-colors">
          <Share2 className="h-4 w-4" /> Share
        </button>
        <button className="flex items-center gap-2 px-4 py-2 bg-secondary rounded-full text-sm font-bold hover:bg-accent transition-colors">
          <Bookmark className="h-4 w-4" /> Save
        </button>
      </div>

      {/* Channel */}
      <div className="flex items-center gap-3 mb-4">
        <div className="w-11 h-11 rounded-full bg-primary/20 flex items-center justify-center font-bold text-primary">
          {getInitials(video.uploader?.name ?? 'E')}
        </div>
        <div>
          <p className="font-bold text-sm">{video.uploader?.name}</p>
          <p className="text-xs text-muted-foreground">Educator · {video.curriculum?.name}</p>
        </div>
        <button className="ml-auto px-5 py-2 bg-foreground text-background font-bold text-sm rounded-full hover:opacity-90">Subscribe</button>
      </div>

      {/* Description */}
      {video.description && (
        <div className="bg-secondary rounded-xl p-4 text-sm text-muted-foreground mb-6">{video.description}</div>
      )}

      {/* Tabs */}
      <div className="sticky top-14 bg-background z-10 flex gap-1 border-b border-border mb-4">
        {(['quiz', 'summary', 'notes', 'related'] as const).map(t => (
          <button key={t} onClick={() => setTab(t)} className={`px-4 py-3 text-sm font-bold border-b-2 transition-colors ${tab === t ? 'border-primary text-foreground' : 'border-transparent text-muted-foreground hover:text-foreground'}`}>
            {t === 'quiz' ? 'AI Quiz' : t.charAt(0).toUpperCase() + t.slice(1)}
          </button>
        ))}
      </div>

      {/* Tab content */}
      {tab === 'quiz' && (
        <div>
          {!user || user.role !== 'STUDENT' ? (
            <div className="text-center py-12 text-muted-foreground">Sign in as a student to take quizzes.</div>
          ) : !quiz ? (
            <div className="text-center py-12 text-muted-foreground">No quiz available yet. Upload lesson notes to generate one.</div>
          ) : result ? (
            <div>
              <div className={`rounded-xl p-6 text-center mb-6 ${result.score >= 60 ? 'bg-green-50 dark:bg-green-950/30 border border-green-200' : 'bg-red-50 dark:bg-red-950/30 border border-red-200'}`}>
                <p className={`text-5xl font-black mb-1 ${result.score >= 60 ? 'text-green-700' : 'text-red-700'}`}>{Math.round(result.score)}%</p>
                <p className="text-sm text-muted-foreground">{result.score >= 60 ? 'Great work! You passed.' : 'Review the material and try again.'}</p>
              </div>
              <button onClick={() => { setResult(null); setAnswers({}); }} className="w-full py-2.5 border border-border rounded-full text-sm font-bold hover:bg-secondary">Retake quiz</button>
            </div>
          ) : (
            <div>
              <div className="inline-flex items-center gap-2 text-xs font-bold px-3 py-1.5 rounded-full bg-blue-50 dark:bg-blue-950/30 text-blue-700 mb-5">AI-generated quiz</div>
              {quiz.questions.map((q, i) => (
                <div key={q.id} className="mb-6">
                  <p className="text-xs font-bold text-muted-foreground mb-1.5">Question {i + 1} of {quiz.questions.length}</p>
                  <p className="text-sm font-bold mb-3">{q.prompt}</p>
                  {(q.options ?? []).map((opt, oi) => (
                    <label key={oi} className={`flex items-center gap-3 p-3 rounded-lg border mb-2 cursor-pointer text-sm transition-all ${answers[q.id] === String(oi) ? 'border-primary bg-primary/5 font-semibold' : 'border-border hover:border-primary/50'}`}>
                      <input type="radio" name={q.id} value={String(oi)} checked={answers[q.id] === String(oi)} onChange={() => setAnswers(a => ({ ...a, [q.id]: String(oi) }))} className="accent-primary" />
                      {opt}
                    </label>
                  ))}
                </div>
              ))}
              <button onClick={handleSubmitQuiz} disabled={Object.keys(answers).length < quiz.questions.length || submitting} className="w-full py-3 bg-primary text-white font-bold rounded-full hover:bg-primary/90 disabled:opacity-40 flex items-center justify-center gap-2">
                {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                Submit quiz ({Object.keys(answers).length}/{quiz.questions.length} answered)
              </button>
            </div>
          )}
        </div>
      )}

      {tab === 'summary' && note && (
        <div>
          <div className="flex gap-2 mb-4">
            {(['en','fr'] as const).map(l => (
              <button key={l} onClick={() => setSumLang(l)} className={`px-4 py-1.5 rounded-full text-sm font-bold border transition-all ${sumLang === l ? 'bg-foreground text-background border-foreground' : 'border-border hover:bg-secondary'}`}>
                {l === 'en' ? 'English' : 'Français'}
              </button>
            ))}
          </div>
          <div className="text-sm leading-relaxed text-muted-foreground">
            {sumLang === 'en' ? (note.aiSummaryEn ?? 'AI summary will appear once the notes have been processed.') : (note.aiSummaryFr ?? 'Le résumé IA apparaîtra une fois les notes traitées.')}
          </div>
          {note.keyTerms?.length > 0 && (
            <div className="mt-5">
              <p className="text-xs font-bold text-muted-foreground mb-2">Key terms</p>
              <div className="flex gap-2 flex-wrap">
                {note.keyTerms.map(t => <span key={t} className="text-xs px-2.5 py-1 rounded-full bg-secondary font-medium">{t}</span>)}
              </div>
            </div>
          )}
        </div>
      )}
      {tab === 'summary' && !note && <p className="text-center py-12 text-muted-foreground">No lesson notes uploaded yet.</p>}

      {tab === 'notes' && note && (
        <div>
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm text-muted-foreground font-medium">{note.fileName} · {note.fileType}</span>
            <button className="text-sm text-primary font-semibold hover:underline">Download</button>
          </div>
          <p className="text-sm text-muted-foreground">Notes preview requires direct S3 download link.</p>
        </div>
      )}
      {tab === 'notes' && !note && <p className="text-center py-12 text-muted-foreground">No lesson notes uploaded for this video.</p>}

      {tab === 'related' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
          {related.slice(0, 9).map(v => <VideoCard key={v.id} video={v} />)}
        </div>
      )}
    </div>
  );
}
