import Link from 'next/link';
import Image from 'next/image';
import type { Video } from '@/types';
import { formatDuration, formatViews, timeAgo, getInitials } from '@/lib/utils';

interface Props { video: Video; }

export default function VideoCard({ video }: Props) {
  const uploader = video.uploader;

  return (
    <Link href={`/watch/${video.id}`} className="group block">
      {/* Thumbnail */}
      <div className="relative aspect-video rounded-xl overflow-hidden bg-secondary mb-3">
        {video.thumbnailPath ? (
          <Image
            src={video.thumbnailPath}
            alt={video.title}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            className="object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center text-4xl text-muted-foreground/30 select-none">
            🎬
          </div>
        )}
        {/* Duration badge */}
        {video.durationSeconds != null && (
          <span className="absolute bottom-2 right-2 bg-black/80 text-white text-[11px] font-bold px-1.5 py-0.5 rounded">
            {formatDuration(video.durationSeconds)}
          </span>
        )}
        {/* Hover play overlay */}
        <div className="absolute inset-0 bg-black/10 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
          <div className="w-12 h-12 rounded-full bg-black/60 flex items-center justify-center">
            <svg viewBox="0 0 24 24" fill="white" className="w-5 h-5 ml-0.5">
              <path d="M8 5v14l11-7z" />
            </svg>
          </div>
        </div>
      </div>

      {/* Info row */}
      <div className="flex gap-3">
        {/* Channel avatar */}
        <div className="w-9 h-9 rounded-full bg-[#009639]/15 flex items-center justify-center text-xs font-bold text-[#009639] flex-shrink-0 mt-0.5">
          {uploader ? getInitials(uploader.name) : 'E'}
        </div>
        {/* Meta */}
        <div className="flex-1 min-w-0">
          <h3 className="text-sm font-bold line-clamp-2 group-hover:text-[#009639] transition-colors leading-snug">
            {video.title}
          </h3>
          <p className="text-xs text-muted-foreground mt-0.5 truncate">{uploader?.name}</p>
          <p className="text-xs text-muted-foreground">
            {formatViews(video.viewsCount)} views · {timeAgo(video.createdAt)}
          </p>
          {/* Curriculum / level / subject chips */}
          {(video.curriculum || video.level || video.subject) && (
            <div className="flex gap-1.5 mt-1.5 flex-wrap">
              {video.curriculum && (
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#009639]/10 text-[#27500a] dark:text-[#a5d6a7] font-semibold">
                  {video.curriculum.name}
                </span>
              )}
              {video.level && (
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-secondary text-muted-foreground font-medium">
                  {video.level.name}
                </span>
              )}
              {video.subject && (
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-secondary text-muted-foreground font-medium">
                  {video.subject.name}
                </span>
              )}
            </div>
          )}
        </div>
      </div>
    </Link>
  );
}
