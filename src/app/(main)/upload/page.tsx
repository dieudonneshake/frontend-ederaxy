'use client';
import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useRouter } from 'next/navigation';
import { curriculaApi, videosApi, uploadApi } from '@/lib/api';
import { useAuthStore } from '@/lib/store/auth.store';
import type { Curriculum, Cycle, Level, Subject, Unit, Lesson } from '@/types';
import { Upload, FileVideo, FileText, Image, CheckCircle2, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

const schema = z.object({
  title: z.string().min(3, 'Title must be at least 3 characters'),
  description: z.string().optional(),
  curriculumId: z.string().uuid('Select a curriculum'),
  cycleId: z.string().uuid('Select a cycle'),
  levelId: z.string().uuid('Select a level'),
  subjectId: z.string().uuid('Select a subject').optional(),
  unitId: z.string().uuid('Select a unit').optional(),
  lessonId: z.string().uuid('Select a lesson').optional(),
  language: z.string().default('en'),
  privacy: z.enum(['PUBLIC', 'PRIVATE', 'UNLISTED']).default('PUBLIC'),
  tags: z.string().optional(),
});

type FormData = z.infer<typeof schema>;

type UploadStep = { label: string; icon: string; status: 'pending' | 'active' | 'done' | 'error' };

export default function UploadPage() {
  const router = useRouter();
  const { user } = useAuthStore();
  const { register, handleSubmit, watch, formState: { errors } } = useForm<FormData>({ resolver: zodResolver(schema) });

  const [curricula, setCurricula] = useState<Curriculum[]>([]);
  const [cycles, setCycles] = useState<Cycle[]>([]);
  const [levels, setLevels] = useState<Level[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [units, setUnits] = useState<Unit[]>([]);
  const [lessons, setLessons] = useState<Lesson[]>([]);

  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [thumbFile, setThumbFile] = useState<File | null>(null);
  const [notesFile, setNotesFile] = useState<File | null>(null);
  const [thumbPreview, setThumbPreview] = useState('');

  const [isUploading, setIsUploading] = useState(false);
  const [steps, setSteps] = useState<UploadStep[]>([
    { label: 'Uploading video to S3', icon: '☁️', status: 'pending' },
    { label: 'Uploading thumbnail', icon: '🖼️', status: 'pending' },
    { label: 'Uploading lesson notes', icon: '📄', status: 'pending' },
    { label: 'AI processing notes', icon: '🤖', status: 'pending' },
    { label: 'Saving to database', icon: '💾', status: 'pending' },
  ]);
  const [videoProgress, setVideoProgress] = useState(0);
  const [done, setDone] = useState(false);
  const [createdVideoId, setCreatedVideoId] = useState('');

  const curriculumId = watch('curriculumId');
  const cycleId = watch('cycleId');
  const levelId = watch('levelId');
  const subjectId = watch('subjectId');
  const unitId = watch('unitId');

  useEffect(() => { curriculaApi.list().then((r) => setCurricula(r.data.data)); }, []);
  useEffect(() => { if (curriculumId) curriculaApi.getCycles(curriculumId).then((r) => { setCycles(r.data.data); setLevels([]); setSubjects([]); setUnits([]); setLessons([]); }); }, [curriculumId]);
  useEffect(() => { if (cycleId) curriculaApi.getLevels(cycleId).then((r) => { setLevels(r.data.data); setSubjects([]); setUnits([]); setLessons([]); }); }, [cycleId]);
  useEffect(() => { if (levelId) curriculaApi.getUnits && curriculaApi.list().then(() => {}); }, [levelId]);

  const setStepStatus = (idx: number, status: UploadStep['status']) => {
    setSteps((prev) => prev.map((s, i) => i === idx ? { ...s, status } : s));
  };

  const onSubmit = async (data: FormData) => {
    if (!videoFile) return alert('Please select a video file');
    setIsUploading(true);

    try {
      // Step 1: Create video record
      const createRes = await videosApi.create({
        title: data.title,
        description: data.description,
        curriculumId: data.curriculumId,
        cycleId: data.cycleId,
        levelId: data.levelId,
        subjectId: data.subjectId,
        unitId: data.unitId,
        lessonId: data.lessonId,
        language: data.language,
        privacy: data.privacy,
        tags: data.tags ? data.tags.split(',').map(t => t.trim()) : [],
      });
      const videoId = createRes.data.data.id;
      setCreatedVideoId(videoId);

      // Step 1: Upload video
      setStepStatus(0, 'active');
      const vPresign = await uploadApi.presignVideo(videoFile.type);
      await uploadApi.uploadToS3(vPresign.data.data.uploadUrl, videoFile, setVideoProgress);
      setStepStatus(0, 'done');

      // Step 2: Upload thumbnail if provided
      setStepStatus(1, 'active');
      let thumbKey = '';
      if (thumbFile) {
        const tPresign = await uploadApi.presignThumbnail(thumbFile.type);
        await uploadApi.uploadToS3(tPresign.data.data.uploadUrl, thumbFile);
        thumbKey = tPresign.data.data.key;
      }
      setStepStatus(1, 'done');

      // Step 3: Upload notes if provided
      setStepStatus(2, 'active');
      let notesKey = '';
      if (notesFile) {
        const nPresign = await uploadApi.presignNotes(notesFile.type);
        await uploadApi.uploadToS3(nPresign.data.data.uploadUrl, notesFile);
        notesKey = nPresign.data.data.key;
      }
      setStepStatus(2, 'done');

      // Step 4: Complete upload record
      setStepStatus(3, 'active');
      await videosApi.completeUpload(videoId, {
        s3Key: vPresign.data.data.key,
        storageUrl: vPresign.data.data.publicUrl,
        thumbnailKey: thumbKey || undefined,
        fileSize: videoFile.size,
        mimeType: videoFile.type,
      });

      // Process notes via AI
      if (notesKey) {
        await videosApi.processNotes(videoId, {
          s3Key: notesKey,
          fileName: notesFile!.name,
          fileType: notesFile!.type,
          fileSize: notesFile!.size,
          textExtracted: '',
        });
      }
      setStepStatus(3, 'done');

      // Step 5: Done
      setStepStatus(4, 'active');
      await new Promise(r => setTimeout(r, 500));
      setStepStatus(4, 'done');
      setDone(true);

    } catch (err: any) {
      console.error(err);
      alert(`Upload failed: ${err.response?.data?.message ?? err.message}`);
      setIsUploading(false);
    }
  };

  if (!user || (user.role !== 'TEACHER' && user.role !== 'ADMIN')) {
    return <div className="p-8 text-center"><p className="text-muted-foreground">Teacher access required.</p></div>;
  }

  if (done) return (
    <div className="max-w-lg mx-auto mt-20 text-center px-4">
      <CheckCircle2 className="h-16 w-16 text-green-600 mx-auto mb-4" />
      <h2 className="text-2xl font-bold mb-2">Upload complete!</h2>
      <p className="text-muted-foreground mb-6">Your video is live. AI quiz and summary are being generated in the background.</p>
      <div className="flex gap-3 justify-center">
        <button onClick={() => router.push(`/watch/${createdVideoId}`)} className="px-5 py-2.5 bg-primary text-white font-semibold rounded-pill hover:bg-primary/90">View video</button>
        <button onClick={() => { setDone(false); setIsUploading(false); setVideoFile(null); setThumbFile(null); setNotesFile(null); setThumbPreview(''); setVideoProgress(0); setSteps(s => s.map(x => ({ ...x, status: 'pending' }))); }} className="px-5 py-2.5 border border-border rounded-pill font-semibold hover:bg-secondary">Upload another</button>
      </div>
    </div>
  );

  if (isUploading) return (
    <div className="max-w-md mx-auto mt-20 px-4">
      <h2 className="text-xl font-bold mb-6">Processing your upload...</h2>
      {steps.map((s, i) => (
        <div key={i} className="flex items-center gap-3 py-3 border-b border-border last:border-0">
          <div className={cn('w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0',
            s.status === 'done' ? 'bg-green-100 text-green-700 dark:bg-green-900/30' :
            s.status === 'active' ? 'bg-amber-100 text-amber-700 dark:bg-amber-900/30' :
            'bg-secondary text-muted-foreground'
          )}>
            {s.status === 'done' ? '✓' : s.status === 'active' ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : i + 1}
          </div>
          <span className="flex-1 text-sm font-medium">{s.icon} {s.label}</span>
          {s.status === 'active' && i === 0 && <span className="text-xs text-muted-foreground">{videoProgress}%</span>}
          {s.status === 'done' && <span className="text-xs text-green-600">100%</span>}
        </div>
      ))}
    </div>
  );

  return (
    <div className="max-w-2xl mx-auto p-6">
      <h1 className="text-2xl font-bold mb-6">Upload a video lesson</h1>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">

        {/* Title & Description */}
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-semibold mb-1.5">Video title <span className="text-destructive">*</span></label>
            <input {...register('title')} className="w-full px-3 py-2.5 border border-border rounded-md bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/40" placeholder="e.g. Introduction to Photosynthesis" />
            {errors.title && <p className="text-xs text-destructive mt-1">{errors.title.message}</p>}
          </div>
          <div>
            <label className="block text-sm font-semibold mb-1.5">Description</label>
            <textarea {...register('description')} rows={3} className="w-full px-3 py-2.5 border border-border rounded-md bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/40 resize-none" placeholder="What will students learn?" />
          </div>
        </div>

        {/* Curriculum hierarchy */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-semibold mb-1.5">Curriculum <span className="text-destructive">*</span></label>
            <select {...register('curriculumId')} className="w-full px-3 py-2.5 border border-border rounded-md bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/40">
              <option value="">Select curriculum</option>
              {curricula.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
            {errors.curriculumId && <p className="text-xs text-destructive mt-1">{errors.curriculumId.message}</p>}
          </div>
          <div>
            <label className="block text-sm font-semibold mb-1.5">Cycle <span className="text-destructive">*</span></label>
            <select {...register('cycleId')} disabled={!cycles.length} className="w-full px-3 py-2.5 border border-border rounded-md bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/40 disabled:opacity-50">
              <option value="">Select cycle</option>
              {cycles.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-semibold mb-1.5">Level / Grade <span className="text-destructive">*</span></label>
            <select {...register('levelId')} disabled={!levels.length} className="w-full px-3 py-2.5 border border-border rounded-md bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/40 disabled:opacity-50">
              <option value="">Select level</option>
              {levels.map(l => <option key={l.id} value={l.id}>{l.name}{l.ageRange ? ` (${l.ageRange})` : ''}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-semibold mb-1.5">Subject</label>
            <select {...register('subjectId')} disabled={!subjects.length} className="w-full px-3 py-2.5 border border-border rounded-md bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/40 disabled:opacity-50">
              <option value="">Select subject</option>
              {subjects.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-semibold mb-1.5">Unit</label>
            <select {...register('unitId')} disabled={!units.length} className="w-full px-3 py-2.5 border border-border rounded-md bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/40 disabled:opacity-50">
              <option value="">Select unit</option>
              {units.map(u => <option key={u.id} value={u.id}>{u.title}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-semibold mb-1.5">Lesson</label>
            <select {...register('lessonId')} disabled={!lessons.length} className="w-full px-3 py-2.5 border border-border rounded-md bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/40 disabled:opacity-50">
              <option value="">Select lesson</option>
              {lessons.map(l => <option key={l.id} value={l.id}>{l.title}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-semibold mb-1.5">Language</label>
            <select {...register('language')} className="w-full px-3 py-2.5 border border-border rounded-md bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/40">
              <option value="en">English</option>
              <option value="fr">French</option>
              <option value="rw">Kinyarwanda</option>
              <option value="sw">Swahili</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-semibold mb-1.5">Privacy</label>
            <select {...register('privacy')} className="w-full px-3 py-2.5 border border-border rounded-md bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/40">
              <option value="PUBLIC">Public</option>
              <option value="UNLISTED">Unlisted</option>
              <option value="PRIVATE">Private</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-sm font-semibold mb-1.5">Tags (comma separated)</label>
          <input {...register('tags')} className="w-full px-3 py-2.5 border border-border rounded-md bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/40" placeholder="biology, photosynthesis, s1" />
        </div>

        {/* File uploads */}
        <div className="space-y-4">
          <DropZone label="Video file *" accept="video/*" icon={<FileVideo className="h-6 w-6" />} hint="MP4 · MOV · AVI · Max 5 GB" file={videoFile} onChange={setVideoFile} />
          <DropZone label="Thumbnail (optional)" accept="image/jpeg,image/png,image/webp" icon={<Image className="h-6 w-6" />} hint="JPEG · PNG · WebP · Max 5 MB" file={thumbFile} preview={thumbPreview} onChange={(f) => { setThumbFile(f); if (f) setThumbPreview(URL.createObjectURL(f)); }} />
          <DropZone label="Lesson notes — AI will generate quiz & summary" accept=".pdf,.docx" icon={<FileText className="h-6 w-6" />} hint="PDF · DOCX · Max 20 MB" file={notesFile} onChange={setNotesFile} />
        </div>

        <button type="submit" disabled={!videoFile} className="w-full py-3 bg-primary text-white font-bold rounded-pill hover:bg-primary/90 disabled:opacity-40 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2">
          <Upload className="h-4 w-4" /> Upload & process with AI
        </button>
      </form>
    </div>
  );
}

function DropZone({ label, accept, icon, hint, file, preview, onChange }: { label: string; accept: string; icon: React.ReactNode; hint: string; file: File | null; preview?: string; onChange: (f: File | null) => void }) {
  return (
    <div>
      <label className="block text-sm font-semibold mb-1.5">{label}</label>
      <label className={cn('flex flex-col items-center justify-center border-2 border-dashed rounded-xl p-7 cursor-pointer transition-all', file ? 'border-primary bg-primary/5' : 'border-border hover:border-primary hover:bg-primary/5')}>
        <input type="file" accept={accept} className="hidden" onChange={(e) => onChange(e.target.files?.[0] ?? null)} />
        {preview ? <img src={preview} alt="" className="h-20 object-cover rounded mb-2" /> : <div className="text-muted-foreground mb-2">{icon}</div>}
        <span className="text-sm font-semibold">{file ? file.name : 'Drop file here or click to browse'}</span>
        {!file && <span className="text-xs text-muted-foreground mt-1">{hint}</span>}
        {file && <span className="text-xs text-primary mt-1">✓ {(file.size / 1024 / 1024).toFixed(1)} MB</span>}
      </label>
    </div>
  );
}
