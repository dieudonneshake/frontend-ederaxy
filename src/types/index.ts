export interface User {
  id: string; name: string; email: string;
  role: 'STUDENT'|'TEACHER'|'ADMIN'; status: string;
  profilePhoto?: string; bio?: string;
}

export interface Curriculum {
  id: string; name: string; description?: string;
  country?: string; language: string; isPublic: boolean;
  cycles?: Cycle[]; _count?: { videos: number };
}

export interface Cycle {
  id: string; curriculumId: string; name: string;
  description?: string; order: number; levels?: Level[];
}

export interface Level {
  id: string; cycleId: string; name: string;
  description?: string; ageRange?: string; order: number;
  subjects?: Subject[];
}

export interface Subject {
  id: string; curriculumId: string; levelId?: string;
  name: string; code?: string; order: number; units?: Unit[];
  _count?: { videos: number };
}

export interface Unit {
  id: string; subjectId: string; title: string;
  description?: string; order: number; lessons?: Lesson[];
  _count?: { videos: number };
}

export interface Lesson {
  id: string; unitId: string; title: string; order: number;
}

export interface Video {
  id: string; title: string; description?: string;
  uploadedBy: string; storageUrl?: string; hlsUrl?: string;
  thumbnailPath?: string; durationSeconds?: number; viewsCount: number;
  likesCount: number; status: string; privacy: string;
  curriculumId?: string; levelId?: string; subjectId?: string;
  unitId?: string; lessonId?: string; language: string; tags: string[];
  createdAt: string; uploader?: { id: string; name: string; profilePhoto?: string };
  curriculum?: { id: string; name: string };
  level?: { id: string; name: string };
  subject?: { id: string; name: string };
  unit?: { id: string; title: string };
  lesson?: { id: string; title: string };
  notes?: any[]; quizzes?: any[];
  isLiked?: boolean; watchProgress?: number;
  _count?: { likes: number; comments: number; watchHistory: number };
}

export interface Quiz {
  id: string; videoId: string; generatedBy: string;
  questions: QuizQuestion[]; createdAt: string;
}

export interface QuizQuestion {
  id: string; type: 'multiple_choice'|'true_false'|'short_answer';
  prompt: string; options?: string[];
  correct_answer: string; correct_index?: number; explanation: string;
}

export interface QuizResult {
  id: string; quizId: string; studentId: string;
  answers: Record<string,string>; score: number;
  feedback: Record<string,any>; createdAt: string;
}
