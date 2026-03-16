'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuthStore } from '@/lib/store/auth.store';

type Role = 'STUDENT' | 'TEACHER';

export default function SignupPage() {
  const router = useRouter();
  const { register, isLoading } = useAuthStore();
  const [role, setRole] = useState<Role>('STUDENT');
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault(); setError('');
    try {
      await register({ ...form, role });
      if (role === 'TEACHER') {
        router.push('/login?msg=pending');
      } else {
        router.push('/home');
      }
    } catch (err: any) {
      setError(err?.response?.data?.message ?? 'Registration failed');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 mb-4">
            <div className="w-8 h-6 bg-primary rounded flex items-center justify-center">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="white"><path d="M8 5v14l11-7z"/></svg>
            </div>
            <span className="text-2xl font-bold">Eder<span className="text-primary">axy</span></span>
          </div>
          <h1 className="text-2xl font-bold">Create account</h1>
        </div>

        <div className="flex gap-2 mb-6 p-1 bg-secondary rounded-full">
          {(['STUDENT','TEACHER'] as Role[]).map(r => (
            <button key={r} type="button" onClick={() => setRole(r)}
              className={'flex-1 py-2 text-sm font-semibold rounded-full transition-all ' + (role === r ? 'bg-background shadow' : 'text-muted-foreground')}>
              {r === 'STUDENT' ? 'Student' : 'Teacher'}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {error && <div className="bg-destructive/10 border border-destructive/20 text-destructive text-sm p-3 rounded-lg">{error}</div>}
          {[
            { label: 'Full name', key: 'name', type: 'text', placeholder: 'John Doe' },
            { label: 'Email', key: 'email', type: 'email', placeholder: 'you@example.com' },
            { label: 'Password', key: 'password', type: 'password', placeholder: '8+ characters' },
          ].map(f => (
            <div key={f.key}>
              <label className="block text-sm font-medium mb-1.5">{f.label}</label>
              <input type={f.type} required value={(form as any)[f.key]}
                onChange={e => setForm(prev => ({ ...prev, [f.key]: e.target.value }))}
                className="w-full px-3 py-2.5 border border-border rounded-lg bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                placeholder={f.placeholder} />
            </div>
          ))}
          {role === 'TEACHER' && (
            <p className="text-xs text-muted-foreground bg-amber-50 dark:bg-amber-950 border border-amber-200 dark:border-amber-800 p-3 rounded-lg">
              Teacher accounts require admin approval before you can upload content.
            </p>
          )}
          <button type="submit" disabled={isLoading}
            className="w-full py-2.5 bg-primary text-primary-foreground font-semibold rounded-full text-sm hover:opacity-90 disabled:opacity-50">
            {isLoading ? 'Creating account...' : 'Create account'}
          </button>
        </form>
        <p className="text-center text-sm text-muted-foreground mt-6">
          Already have an account?{' '}
          <Link href="/login" className="text-primary font-semibold hover:underline">Sign in</Link>
        </p>
      </div>
    </div>
  );
}
