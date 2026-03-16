'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Search, Bell, Upload, Moon, Sun, Menu } from 'lucide-react';
import { useTheme } from '@/lib/hooks/use-theme';
import { useAuthStore } from '@/lib/store/auth.store';
import { getInitials } from '@/lib/utils';

export default function Header() {
  const router = useRouter();
  const { dark, toggle, mounted } = useTheme();
  const { user, isAuthenticated, logout } = useAuthStore();
  const [query, setQuery] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) router.push(`/search?q=${encodeURIComponent(query.trim())}`);
  };

  const handleLogout = () => {
    logout();
    setMenuOpen(false);
    router.push('/');
  };

  return (
    <header className="sticky top-0 z-30 h-14 flex items-center gap-0 px-4 bg-background border-b border-border">
      {/* Left: hamburger + logo */}
      <div className="flex items-center min-w-[160px]">
        <button className="w-10 h-10 rounded-full flex items-center justify-center hover:bg-secondary mr-1">
          <Menu className="h-5 w-5" />
        </button>
        <Link href="/" className="flex items-center gap-2 px-2">
          <div className="w-7 h-5 bg-[#009639] rounded flex items-center justify-center">
            <svg viewBox="0 0 24 24" fill="white" className="w-3.5 h-3.5">
              <path d="M8 5v14l11-7z" />
            </svg>
          </div>
          <span className="font-black text-[18px] tracking-tight">
            Eder<span className="text-[#009639]">axy</span>
          </span>
        </Link>
      </div>

      {/* Center: search */}
      <form onSubmit={handleSearch} className="flex-1 flex justify-center max-w-xl mx-auto">
        <div className="flex w-full max-w-[480px] h-9">
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search"
            className="flex-1 px-4 text-sm bg-background border border-border border-r-0 rounded-l-full focus:outline-none focus:border-primary"
          />
          <button
            type="submit"
            className="w-14 border border-border rounded-r-full bg-secondary hover:bg-accent flex items-center justify-center"
          >
            <Search className="h-4 w-4 text-muted-foreground" />
          </button>
        </div>
      </form>

      {/* Right: actions */}
      <div className="flex items-center gap-1 min-w-[160px] justify-end">
        {/* Theme toggle — only render after mount to avoid hydration mismatch */}
        {mounted && (
          <button
            onClick={toggle}
            className="w-10 h-10 rounded-full flex items-center justify-center hover:bg-secondary"
            title={dark ? 'Switch to light mode' : 'Switch to dark mode'}
          >
            {dark ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
          </button>
        )}

        {isAuthenticated && user ? (
          <>
            {(user.role === 'TEACHER' || user.role === 'ADMIN') && (
              <Link
                href="/upload"
                className="w-10 h-10 rounded-full flex items-center justify-center hover:bg-secondary"
                title="Upload video"
              >
                <Upload className="h-5 w-5" />
              </Link>
            )}
            <button className="w-10 h-10 rounded-full flex items-center justify-center hover:bg-secondary relative">
              <Bell className="h-5 w-5" />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full border-2 border-background" />
            </button>

            {/* User dropdown */}
            <div className="relative ml-1">
              <button
                onClick={() => setMenuOpen((o) => !o)}
                className="w-8 h-8 rounded-full bg-[#009639] text-white text-xs font-bold flex items-center justify-center"
              >
                {getInitials(user.name)}
              </button>
              {menuOpen && (
                <>
                  <div className="fixed inset-0 z-40" onClick={() => setMenuOpen(false)} />
                  <div className="absolute right-0 top-full mt-1 w-52 bg-card border border-border rounded-xl shadow-lg z-50 overflow-hidden">
                    <div className="p-3 border-b border-border">
                      <p className="text-sm font-semibold truncate">{user.name}</p>
                      <p className="text-xs text-muted-foreground truncate">{user.email}</p>
                      <span className="inline-block mt-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-secondary">
                        {user.role}
                      </span>
                    </div>
                    <Link
                      href="/dashboard"
                      onClick={() => setMenuOpen(false)}
                      className="block px-4 py-2.5 text-sm hover:bg-secondary transition-colors"
                    >
                      Dashboard
                    </Link>
                    {user.role === 'ADMIN' && (
                      <Link
                        href="/admin"
                        onClick={() => setMenuOpen(false)}
                        className="block px-4 py-2.5 text-sm hover:bg-secondary transition-colors"
                      >
                        Admin panel
                      </Link>
                    )}
                    <button
                      onClick={handleLogout}
                      className="w-full text-left px-4 py-2.5 text-sm hover:bg-secondary text-destructive border-t border-border transition-colors"
                    >
                      Sign out
                    </button>
                  </div>
                </>
              )}
            </div>
          </>
        ) : (
          <Link
            href="/login"
            className="flex items-center gap-1.5 px-3 h-9 border-[1.5px] border-blue-500 text-blue-500 rounded-full text-sm font-semibold hover:bg-blue-50 dark:hover:bg-blue-950 transition-colors"
          >
            Sign in
          </Link>
        )}
      </div>
    </header>
  );
}
