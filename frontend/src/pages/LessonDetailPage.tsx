import { useEffect, useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import LoadingSpinner from "../components/LoadingSpinner";
import api from "../lib/api";
import { Lesson } from "../types";
import ReactMarkdown from "react-markdown";
import { useAuth } from "../state/AuthContext";

type QuizQuestion = {
  question: string;
  options: string[];
  correctIndex: number;
};

type Quiz = {
  questions: QuizQuestion[];
};

export default function LessonDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();

  const [lesson, setLesson] = useState<Lesson | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [quizAnswers, setQuizAnswers] = useState<number[]>([]);
  const [scoreText, setScoreText] = useState<string>("");

  const quiz = useMemo(() => {
    const q = (lesson?.quiz as Quiz | undefined) ?? undefined;
    return q;
  }, [lesson]);

  useEffect(() => {
    if (!id) return;
    let cancelled = false;
    const run = async () => {
      setLoading(true);
      try {
        const res = await api.get<Lesson>(`/lessons/${id}`);
        if (cancelled) return;
        setLesson(res.data);

        if (res.data.quiz && Array.isArray((res.data.quiz as Quiz).questions)) {
          const len = (res.data.quiz as Quiz).questions.length;
          setQuizAnswers(new Array(len).fill(-1));
        }

        // Engagement tracking: lesson view
        if (user?.id) {
          await api.post("/engagement/lesson-view", { lessonId: res.data.id });
        }
      } catch {
        if (!cancelled) setLesson(null);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    run();
    return () => {
      cancelled = true;
    };
  }, [id, user?.id]);

  const canSubmit = useMemo(() => {
    if (!quiz) return false;
    return quiz.questions.every((_, idx) => quizAnswers[idx] !== -1);
  }, [quiz, quizAnswers]);

  const onSubmitQuiz = async () => {
    if (!lesson) return;
    if (!quiz) return;
    if (!user) {
      setScoreText("Please login to submit the quiz and save progress.");
      return;
    }
    setSubmitting(true);
    setScoreText("");
    try {
      const res = await api.post<{ score: number; maxScore: number }>(
        `/lessons/${lesson.id}/quiz/submit`,
        { answers: quizAnswers },
      );
      const { score, maxScore } = res.data;
      setScoreText(`Quiz completed! Score: ${score}/${maxScore}`);
    } catch (e: any) {
      setScoreText(e?.response?.data?.message ?? "Quiz submission failed.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-white dark:bg-slate-950">
      <Navbar />
      <main className="max-w-6xl mx-auto px-4 py-10">
        {loading ? (
          <LoadingSpinner text="Loading lesson..." />
        ) : !lesson ? (
          <div className="text-slate-600 dark:text-slate-300">Lesson not found.</div>
        ) : (
          <>
            <div className="mb-6">
              <div className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                {lesson.topic ?? "General"} {lesson.level ? `• ${lesson.level}` : ""}
              </div>
              <h1 className="mt-2 text-3xl font-extrabold">{lesson.title}</h1>
            </div>

            <div className="grid gap-6 lg:grid-cols-2">
              <section className="rounded-2xl border border-slate-200 dark:border-slate-800 p-5 bg-white dark:bg-slate-900/40">
                <h2 className="font-bold mb-3">Lesson content</h2>
                <div className="prose dark:prose-invert max-w-none">
                  <ReactMarkdown>{lesson.contentMarkdown}</ReactMarkdown>
                </div>
              </section>

              <section className="rounded-2xl border border-slate-200 dark:border-slate-800 p-5 bg-white dark:bg-slate-900/40">
                <h2 className="font-bold mb-3">Quick quiz</h2>

                {!quiz || !Array.isArray(quiz.questions) || quiz.questions.length === 0 ? (
                  <div className="text-sm text-slate-600 dark:text-slate-300">No quiz for this lesson.</div>
                ) : (
                  <div className="space-y-5">
                    {quiz.questions.map((q, idx) => (
                      <div key={idx} className="rounded-xl border border-slate-200 dark:border-slate-800 p-4">
                        <div className="font-semibold text-sm">{idx + 1}. {q.question}</div>
                        <div className="mt-3 space-y-2">
                          {q.options.map((opt, optIdx) => (
                            <label key={optIdx} className="flex items-start gap-3 cursor-pointer text-sm">
                              <input
                                type="radio"
                                name={`q-${idx}`}
                                value={optIdx}
                                checked={quizAnswers[idx] === optIdx}
                                onChange={() => {
                                  const next = [...quizAnswers];
                                  next[idx] = optIdx;
                                  setQuizAnswers(next);
                                }}
                              />
                              <span className="text-slate-700 dark:text-slate-200">{opt}</span>
                            </label>
                          ))}
                        </div>
                      </div>
                    ))}

                    <div className="flex flex-col gap-3">
                      <button
                        type="button"
                        onClick={onSubmitQuiz}
                        disabled={!canSubmit || submitting}
                        className="px-4 py-2 rounded-lg bg-emerald-600 text-white font-semibold hover:bg-emerald-700 disabled:opacity-60 disabled:cursor-not-allowed"
                      >
                        {submitting ? "Submitting..." : "Submit quiz"}
                      </button>
                      {scoreText ? (
                        <div className="text-sm text-slate-700 dark:text-slate-200 font-semibold">{scoreText}</div>
                      ) : null}
                    </div>
                  </div>
                )}
              </section>
            </div>
          </>
        )}
      </main>
      <Footer />
    </div>
  );
}

