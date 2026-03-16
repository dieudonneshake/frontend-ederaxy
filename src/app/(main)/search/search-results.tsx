'use client';
import { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { videosApi } from '@/lib/api';
import VideoCard from '@/components/video-card';
import type { Video } from '@/types';
import { Loader2, SearchX } from 'lucide-react';

export default function SearchResults() {
  const searchParams = useSearchParams();
  const q = searchParams.get('q') ?? '';
  const [videos, setVideos] = useState<Video[]>([]);
  const [loading, setLoading] = useState(false);
  const [total, setTotal] = useState(0);

  useEffect(() => {
    if (!q.trim()) return;
    setLoading(true);
    videosApi.list({ search: q, limit: 40 })
      .then((r) => {
        setVideos(r.data.data?.videos ?? []);
        setTotal(r.data.data?.total ?? 0);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [q]);

  return (
    <div className="p-6">
      <h1 className="text-xl font-bold mb-5 tracking-tight">
        {loading
          ? `Searching for "${q}"…`
          : `${total} result${total !== 1 ? 's' : ''} for "${q}"`}
      </h1>

      {loading ? (
        <div className="flex justify-center py-20">
          <Loader2 className="h-8 w-8 animate-spin text-[#009639]" />
        </div>
      ) : videos.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-24 text-muted-foreground">
          <SearchX className="h-14 w-14 mb-4 opacity-30" />
          <p className="text-lg font-semibold">No results for &quot;{q}&quot;</p>
          <p className="text-sm mt-1">Try different keywords or browse curricula</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
          {videos.map((v) => <VideoCard key={v.id} video={v} />)}
        </div>
      )}
    </div>
  );
}
