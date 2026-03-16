'use client';
import { useEffect, useState } from 'react';
import { quizzesApi, usersApi } from '@/lib/api';
import { useAuthStore } from '@/lib/store/auth.store';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Loader2 } from 'lucide-react';

export default function DashboardPage() {
  const { user } = useAuthStore();
  const [progress, setProgress] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    if (user.role === 'STUDENT') {
      quizzesApi.myProgress().then(r => { setProgress(r.data.data); setLoading(false); });
    } else {
      setLoading(false);
    }
  }, [user]);

  if (!user) return null;

  if (loading) return <div className="flex justify-center py-20"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;

  return (
    <div className="p-6 max-w-4xl">
      <h1 className="text-2xl font-bold mb-6">{user.role === 'STUDENT' ? 'My progress' : 'Dashboard'}</h1>

      {user.role === 'STUDENT' && progress && (
        <>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            {[
              { label: 'Average score', value: `${progress.overallAverage}%` },
              { label: 'Quizzes done', value: progress.totalQuizzes },
              { label: 'Videos watched', value: progress.videosWatched },
              { label: 'Subjects', value: progress.subjectAverages?.length ?? 0 },
            ].map(s => (
              <div key={s.label} className="bg-secondary rounded-lg p-4">
                <p className="text-xs text-muted-foreground font-semibold mb-1">{s.label}</p>
                <p className="text-3xl font-black tracking-tight">{s.value}</p>
              </div>
            ))}
          </div>

          {progress.subjectAverages?.length > 0 && (
            <div className="border border-border rounded-xl p-5 mb-8">
              <h2 className="text-base font-bold mb-4">Progress by subject</h2>
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={progress.subjectAverages} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                  <XAxis dataKey="subject" tick={{ fontSize: 12 }} />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 12 }} />
                  <Tooltip formatter={(v) => [`${v}%`, 'Average']} />
                  <Bar dataKey="average" fill="#009639" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
            {/* Recent Activities */}
            <div>
              <h2 className="text-lg font-bold mb-4">Recent activities</h2>
              <div className="space-y-4">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="flex items-start gap-3 pb-4 border-b border-border last:border-0">
                    <div className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center flex-shrink-0 mt-0.5">
                      <span className="text-xs">📚</span>
                    </div>
                    <div>
                      <p className="text-sm font-semibold">Watched Introduction to Polynomials</p>
                      <p className="text-xs text-muted-foreground mt-0.5">{i} day{i > 1 ? 's' : ''} ago · Mathematics</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Badges and Achievements */}
            <div>
              <h2 className="text-lg font-bold mb-4">Badges & achievements</h2>
              <div className="grid grid-cols-2 gap-3">
                <div className="border border-border rounded-lg p-3 text-center bg-secondary/30">
                  <div className="text-3xl mb-2">🔥</div>
                  <p className="text-xs font-bold">3-Day Streak</p>
                </div>
                <div className="border border-border rounded-lg p-3 text-center bg-secondary/30">
                  <div className="text-3xl mb-2">🏆</div>
                  <p className="text-xs font-bold">Math Whiz</p>
                </div>
                <div className="border border-border rounded-lg p-3 text-center bg-secondary/30 opacity-50 grayscale">
                  <div className="text-3xl mb-2">⭐</div>
                  <p className="text-xs font-bold">Perfect Score</p>
                </div>
                <div className="border border-border rounded-lg p-3 text-center bg-secondary/30 opacity-50 grayscale">
                  <div className="text-3xl mb-2">📚</div>
                  <p className="text-xs font-bold">10 Videos Watched</p>
                </div>
              </div>
            </div>
          </div>
        </>
      )}

      {user.role !== 'STUDENT' && (
        <div className="text-muted-foreground">
          <p>Teacher and admin analytics coming soon. In the meantime, manage your videos from the upload page.</p>
        </div>
      )}
    </div>
  );
}
