export interface User {
  id: string;
  email: string;
  name: string;
  preferredLanguage: string;
  fieldOfStudy: string;
  createdAt: string;
}

export interface Document {
  id: string;
  userId: string;
  title: string;
  originalContent: string;
  simplifiedContent: string;
  language: string;
  createdAt: string;
  type: 'pdf' | 'text' | 'code';
}

export interface Translation {
  id: string;
  userId: string;
  originalText: string;
  translatedText: string;
  fromLanguage: string;
  toLanguage: string;
  context: string;
  createdAt: string;
}

export interface Analytics {
  id: string;
  userId: string;
  action: string;
  metadata: Record<string, any>;
  createdAt: string;
}

export interface Language {
  code: string;
  name: string;
  nativeName: string;
}

export interface FieldOfStudy {
  code: string;
  name: string;
}