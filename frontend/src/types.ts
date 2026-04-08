export type Lesson = {
  id: string;
  title: string;
  slug: string;
  topic?: string | null;
  level?: string | null;
  contentMarkdown: string;
  quiz?: unknown;
};

export type Project = {
  id: string;
  title: string;
  topic?: string | null;
  descriptionMarkdown: string;
  instructionsMarkdown: string;
};

export type Resource = {
  id: string;
  title: string;
  url: string;
  description?: string | null;
  topic?: string | null;
};

