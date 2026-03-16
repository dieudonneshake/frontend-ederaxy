import { Suspense } from 'react';
import SearchResults from './search-results';

export default function SearchPage() {
  return (
    <Suspense fallback={
      <div className="p-6">
        <div className="h-7 w-48 bg-secondary rounded animate-pulse mb-6" />
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
          {Array.from({ length: 10 }).map((_, i) => (
            <div key={i} className="space-y-3">
              <div className="aspect-video bg-secondary rounded-xl animate-pulse" />
              <div className="h-4 bg-secondary rounded animate-pulse" />
              <div className="h-3 w-2/3 bg-secondary rounded animate-pulse" />
            </div>
          ))}
        </div>
      </div>
    }>
      <SearchResults />
    </Suspense>
  );
}
