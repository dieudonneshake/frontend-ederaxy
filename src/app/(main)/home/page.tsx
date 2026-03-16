'use client';
import { useEffect, useState, useCallback } from 'react';
import { videosApi } from '@/lib/api';
import VideoCard from '@/components/video-card';
import type { Video } from '@/types';
import { Loader2 } from 'lucide-react';
import { useAuthStore } from '@/lib/store/auth.store';

export default function HomePage() {
  const { user, isAuthenticated } = useAuthStore();
  const [videos, setVideos] = useState<Video[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setError('');
    setLoading(true);
    try {
      const res = await videosApi.list({ sort: 'recent', limit: 24 });
      setVideos(res.data.data?.videos ?? []);
    } catch {
      setError('Could not load videos. Make sure the backend is running on port 4000.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  return (
    <div className="p-6">
      {/* Horizontal Filter Bar */}
      <div className="flex items-center gap-2 mb-6 overflow-x-auto pb-2 scrollbar-hide">
        <button className="px-4 py-1.5 rounded-full bg-secondary text-foreground text-sm font-semibold whitespace-nowrap hover:bg-accent transition-colors">
          All
        </button>
        {['Curriculum', 'Level', 'Subject', 'Unit'].map((filter) => (
          <button
            key={filter}
            className="px-4 py-1.5 rounded-full bg-secondary text-muted-foreground text-sm font-medium whitespace-nowrap hover:bg-accent hover:text-foreground transition-colors"
          >
            {filter}
          </button>
        ))}
        {/* Active filter example */}
        <button className="px-4 py-1.5 rounded-full bg-[#009639] text-white text-sm font-semibold whitespace-nowrap transition-colors">
          Mathematics
        </button>
        <button className="px-2 py-1.5 rounded-full text-muted-foreground hover:text-foreground ml-2 text-sm">
          Clear
        </button>
      </div>

      {isAuthenticated && user && (
        <div className="mb-6 p-4 rounded-xl bg-[#009639]/8 border-l-4 border-[#009639]">
          <p className="font-bold text-sm">Welcome back, {user.name}</p>
          <p className="text-xs text-muted-foreground mt-0.5">
            {user.role === 'STUDENT'
              ? 'Continue where you left off — browse your curricula below.'
              : user.role === 'TEACHER'
              ? 'Ready to upload a new lesson? Hit the upload button in the top bar.'
              : 'Platform overview available in the admin panel.'}
          </p>
        </div>
      )}

      <h2 className="text-xl font-bold mb-5 tracking-tight">
        {isAuthenticated && user?.role === 'STUDENT' ? 'Recommended for you' : 'Featured lessons'}
      </h2>

      {loading ? (
        <div className="flex items-center justify-center h-64">
          <Loader2 className="h-8 w-8 animate-spin text-[#009639]" />
        </div>
      ) : error ? (
        <div className="text-center py-16">
          <p className="text-destructive font-medium mb-4">{error}</p>
          <button
            onClick={load}
            className="px-5 py-2 bg-[#009639] text-white rounded-full text-sm font-semibold hover:bg-[#007a2f] transition-colors"
          >
            Retry
          </button>
        </div>
      ) : videos.length === 0 ? (
        <div className="text-center py-20 text-muted-foreground">
          <p className="text-lg font-semibold mb-1">No videos yet</p>
          <p className="text-sm">Upload the first lesson to get started.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
          {videos.map((v) => (
            <VideoCard key={v.id} video={v} />
          ))}
        </div>
      )}
    </div>
  );
}
