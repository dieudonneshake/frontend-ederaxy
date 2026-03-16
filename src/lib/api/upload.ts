import apiClient from './client';

export const uploadApi = {
  initVideo: (fileName: string, contentType: string, fileSize: number) =>
    apiClient.post('/upload/video/init', { fileName, contentType, fileSize }).then(r => r.data.data),

  initThumbnail: (fileName: string, contentType: string) =>
    apiClient.post('/upload/thumbnail/init', { fileName, contentType }).then(r => r.data.data),

  initNotes: (fileName: string, contentType: string) =>
    apiClient.post('/upload/notes/init', { fileName, contentType }).then(r => r.data.data),

  getPartUrl: (key: string, uploadId: string, partNumber: number) =>
    apiClient.post('/upload/multipart/part-url', { key, uploadId, partNumber }).then(r => r.data.data),

  completeMultipart: (key: string, uploadId: string, parts: any[]) =>
    apiClient.post('/upload/multipart/complete', { key, uploadId, parts }).then(r => r.data.data),

  abortMultipart: (key: string, uploadId: string) =>
    apiClient.post('/upload/multipart/abort', { key, uploadId }),

  // Direct PUT to S3 presigned URL
  uploadToS3: (url: string, file: File | Blob, onProgress?: (pct: number) => void) =>
    new Promise<void>((resolve, reject) => {
      const xhr = new XMLHttpRequest();
      xhr.open('PUT', url);
      xhr.setRequestHeader('Content-Type', file instanceof File ? file.type : 'application/octet-stream');
      if (onProgress) xhr.upload.onprogress = (e) => { if (e.lengthComputable) onProgress(Math.round(e.loaded / e.total * 100)); };
      xhr.onload = () => (xhr.status === 200 ? resolve() : reject(new Error(`S3 upload failed: ${xhr.status}`)));
      xhr.onerror = () => reject(new Error('Network error during upload'));
      xhr.send(file);
    }),
};
