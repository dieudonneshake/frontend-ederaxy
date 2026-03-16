'use client';
import { useEffect, useState } from 'react';
import { adminApi } from '@/lib/api';
import { useAuthStore } from '@/lib/store/auth.store';
import { Loader2, Users, Video, ClipboardList, Clock } from 'lucide-react';

export default function AdminDashboard() {
  const { user } = useAuthStore();
  const [metrics, setMetrics] = useState<any>(null);
  const [users, setUsers] = useState<any[]>([]);
  const [videos, setVideos] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState<'overview'|'users'|'videos'|'curricula'>('overview');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user || user.role !== 'ADMIN') return;
    Promise.all([adminApi.metrics(), adminApi.users(), adminApi.videos()]).then(([m, u, v]) => {
      setMetrics(m.data.data);
      setUsers(u.data.data);
      setVideos(v.data.data);
      setLoading(false);
    });
  }, [user]);

  if (!user || user.role !== 'ADMIN') return <div className="p-8 text-center text-muted-foreground">Admin access required.</div>;
  if (loading) return <div className="flex justify-center py-20"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;

  const pendingTeachers = users.filter(u => u.role === 'TEACHER' && u.status === 'PENDING');

  const handleApprove = async (id: string, status: string) => {
    await adminApi.updateUserStatus(id, status);
    setUsers(prev => prev.map(u => u.id === id ? { ...u, status } : u));
  };

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-6">Admin panel</h1>
      <div className="flex gap-2 mb-6 border-b border-border">
        {(['overview','users','videos','curricula'] as const).map(t => (
          <button key={t} onClick={() => setActiveTab(t)} className={`px-4 py-2.5 text-sm font-semibold border-b-2 transition-colors ${activeTab === t ? 'border-primary text-foreground' : 'border-transparent text-muted-foreground hover:text-foreground'}`}>
            {t.charAt(0).toUpperCase() + t.slice(1)}
          </button>
        ))}
      </div>

      {activeTab === 'overview' && metrics && (
        <div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            <Stat icon={<Users />} label="Total users" value={metrics.totalUsers} />
            <Stat icon={<Video />} label="Videos live" value={metrics.totalVideos} />
            <Stat icon={<ClipboardList />} label="Quizzes taken" value={metrics.totalQuizzes} />
            <Stat icon={<Clock />} label="Pending teachers" value={metrics.pendingTeachers} warn={metrics.pendingTeachers > 0} />
          </div>

          {pendingTeachers.length > 0 && (
            <div className="border border-border rounded-xl overflow-hidden">
              <div className="px-5 py-3 border-b border-border bg-secondary/50">
                <h2 className="font-bold text-sm">Pending teacher approvals</h2>
              </div>
              <table className="w-full text-sm">
                <thead><tr className="border-b border-border"><th className="text-left px-5 py-2.5 text-xs font-bold text-muted-foreground">Name</th><th className="text-left px-5 py-2.5 text-xs font-bold text-muted-foreground">Email</th><th className="px-5 py-2.5"></th></tr></thead>
                <tbody>
                  {pendingTeachers.map(u => (
                    <tr key={u.id} className="border-b border-border last:border-0">
                      <td className="px-5 py-3 font-medium">{u.name}</td>
                      <td className="px-5 py-3 text-muted-foreground">{u.email}</td>
                      <td className="px-5 py-3 text-right">
                        <button onClick={() => handleApprove(u.id, 'APPROVED')} className="text-xs px-3 py-1.5 bg-primary text-white rounded-full font-semibold hover:bg-primary/90 mr-2">Approve</button>
                        <button onClick={() => handleApprove(u.id, 'REJECTED')} className="text-xs px-3 py-1.5 border border-border rounded-full font-semibold hover:bg-secondary">Reject</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {activeTab === 'users' && (
        <div className="border border-border rounded-xl overflow-hidden">
          <table className="w-full text-sm">
            <thead><tr className="border-b border-border bg-secondary/50"><th className="text-left px-5 py-2.5 text-xs font-bold text-muted-foreground">Name</th><th className="text-left px-5 py-2.5 text-xs font-bold text-muted-foreground">Role</th><th className="text-left px-5 py-2.5 text-xs font-bold text-muted-foreground">Status</th></tr></thead>
            <tbody>
              {users.map(u => (
                <tr key={u.id} className="border-b border-border last:border-0">
                  <td className="px-5 py-3"><div className="font-medium">{u.name}</div><div className="text-xs text-muted-foreground">{u.email}</div></td>
                  <td className="px-5 py-3"><span className="text-xs font-bold px-2 py-0.5 rounded-full bg-secondary">{u.role}</span></td>
                  <td className="px-5 py-3"><span className={`text-xs font-bold px-2 py-0.5 rounded-full ${u.status === 'APPROVED' ? 'bg-green-100 text-green-700 dark:bg-green-900/30' : u.status === 'PENDING' ? 'bg-amber-100 text-amber-700' : 'bg-red-100 text-red-700'}`}>{u.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {activeTab === 'videos' && (
        <div className="border border-border rounded-xl overflow-hidden">
          <table className="w-full text-sm">
            <thead><tr className="border-b border-border bg-secondary/50"><th className="text-left px-5 py-2.5 text-xs font-bold text-muted-foreground">Title</th><th className="text-left px-5 py-2.5 text-xs font-bold text-muted-foreground">Teacher</th><th className="text-left px-5 py-2.5 text-xs font-bold text-muted-foreground">Status</th><th className="px-5 py-2.5"></th></tr></thead>
            <tbody>
              {videos.map(v => (
                <tr key={v.id} className="border-b border-border last:border-0">
                  <td className="px-5 py-3 font-medium max-w-xs truncate">{v.title}</td>
                  <td className="px-5 py-3 text-muted-foreground">{v.uploader?.name}</td>
                  <td className="px-5 py-3"><span className="text-xs font-bold px-2 py-0.5 rounded-full bg-secondary">{v.status}</span></td>
                  <td className="px-5 py-3 text-right">
                    <button onClick={() => adminApi.moderateVideo(v.id, 'remove').then(() => setVideos(prev => prev.filter(x => x.id !== v.id)))} className="text-xs text-destructive hover:underline">Remove</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {activeTab === 'curricula' && (
        <div className="text-muted-foreground text-sm">
          <p>Use the Curricula API endpoints to manage curricula, cycles, levels, subjects, units, and lessons.</p>
          <p className="mt-2">Full curriculum management UI coming in the next release.</p>
        </div>
      )}
    </div>
  );
}

function Stat({ icon, label, value, warn }: { icon: React.ReactNode; label: string; value: number; warn?: boolean }) {
  return (
    <div className="bg-secondary rounded-lg p-4">
      <div className="text-muted-foreground mb-2">{icon}</div>
      <p className="text-xs text-muted-foreground font-semibold mb-1">{label}</p>
      <p className={`text-3xl font-black tracking-tight ${warn && value > 0 ? 'text-amber-500' : ''}`}>{value}</p>
    </div>
  );
}
