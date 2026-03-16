import { useState, useCallback } from 'react';
import { uploadApi } from '../api/upload';
import { videosApi } from '../api/videos';

export type UploadStep = 'idle'|'uploading-video'|'uploading-thumbnail'|'uploading-notes'|'processing'|'done'|'error';

export function useUpload() {
  const [step, setStep] = useState<UploadStep>('idle');
  const [videoProgress, setVideoProgress] = useState(0);
  const [thumbProgress, setThumbProgress] = useState(0);
  const [notesProgress, setNotesProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [createdVideoId, setCreatedVideoId] = useState<string | null>(null);

  const upload = useCallback(async (videoFile: File, thumbnailFile: File | null, notesFile: File | null, metadata: any) => {
    setStep('idle'); setError(null); setVideoProgress(0);
    try {
      setStep('uploading-video');
      const vi = await uploadApi.initVideo(videoFile.name, videoFile.type, videoFile.size);
      await uploadApi.uploadToS3(vi.url, videoFile, setVideoProgress);
      let thumbnailKey: string | undefined;
      if (thumbnailFile) {
        setStep('uploading-thumbnail');
        const ti = await uploadApi.initThumbnail(thumbnailFile.name, thumbnailFile.type);
        await uploadApi.uploadToS3(ti.url, thumbnailFile, setThumbProgress);
        thumbnailKey = ti.key;
      }
      let notesKey: string | undefined;
      if (notesFile) {
        setStep('uploading-notes');
        const ni = await uploadApi.initNotes(notesFile.name, notesFile.type);
        await uploadApi.uploadToS3(ni.url, notesFile, setNotesProgress);
        notesKey = ni.key;
      }
      setStep('processing');
      const video = await videosApi.completeUpload({ s3Key: vi.key, thumbnailKey, notesKey, fileSize: videoFile.size, mimeType: videoFile.type, ...metadata });
      setCreatedVideoId(video.id); setStep('done');
      return video;
    } catch (err: any) {
      setError(err?.response?.data?.message ?? err.message ?? 'Upload failed');
      setStep('error'); throw err;
    }
  }, []);

  const reset = () => { setStep('idle'); setError(null); setVideoProgress(0); setThumbProgress(0); setNotesProgress(0); setCreatedVideoId(null); };
  return { upload, reset, step, videoProgress, thumbProgress, notesProgress, error, createdVideoId };
}
