"use client";

import React, { useState } from "react";
import {
  Sparkles,
  ChevronLeft,
  ChevronRight,
  Plus,
  Loader2,
  HelpCircle,
  Copy,
  Check,
  Info,
  AlertCircle,
  X,
} from "lucide-react";

type Question = {
  id: number;
  question: string;
  options: string[];
  correctAnswer: number;
};

type QuizEntry = {
  title: string;
  content: string;
  summary: string;
  questions: Question[];
};

export default function QuizApp() {
  const [history, setHistory] = useState<QuizEntry[]>([]);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [status, setStatus] = useState<"idle" | "loading" | "result">("idle");
  const [currentQuiz, setCurrentQuiz] = useState<QuizEntry | null>(null);
  const [selectedAnswers, setSelectedAnswers] = useState<
    Record<number, number>
  >({});

  const copyToClipboard = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      setError("Failed to copy text.");
    }
  };

  const handleGenerate = async () => {
    if (!title.trim() || !content.trim()) {
      setError("Please fill in both the title and content.");
      return;
    }
    setStatus("loading");
    setError(null);

    try {
      const response = await fetch("src/app/api/generate/route.ts", {
        method: "POST",
        body: JSON.stringify({ title, content }),
        headers: { "Content-Type": "application/json" },
      });

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData.error || `Server Error: ${response.status}`);
      }

      const data = await response.json();
      const newEntry: QuizEntry = {
        title,
        content,
        summary: data.summary,
        questions: data.questions || [],
      };

      setHistory([newEntry, ...history]);
      setCurrentQuiz(newEntry);
      setSelectedAnswers({});
      setStatus("result");
    } catch (err: unknown) {
      console.error("Generation Error:", err);
      setError(
        err instanceof Error ? err.message : "An unexpected error occurred"
      );
      setStatus("idle");
    }
  };
  const startNew = () => {
    setTitle("");
    setContent("");
    setCurrentQuiz(null);
    setSelectedAnswers({});
    setStatus("idle");
    setError(null);
  };

  const loadHistoryItem = (item: QuizEntry) => {
    setCurrentQuiz(item);
    setSelectedAnswers({});
    setStatus("result");
    setError(null);
  };

  const handleOptionSelect = (questionId: number, optionIndex: number) => {
    setSelectedAnswers((prev) => ({ ...prev, [questionId]: optionIndex }));
  };

  return (
    <div className="flex h-screen w-full bg-[#F8F9FA] text-gray-800 font-sans overflow-hidden">
      {/* ERROR NOTIFICATION */}
      {error && (
        <div className="fixed bottom-6 right-6 z-50 animate-in fade-in slide-in-from-bottom-5">
          <div className="bg-white border-l-4 border-gray-100 shadow-xl rounded-r-lg p-4 flex items-center gap-4 border border-gray-100">
            <AlertCircle className="text-red-500" size={20} />
            <div className="max-w-xs">
              <p className="text-xs font-bold text-gray-400 uppercase tracking-tighter">
                Error
              </p>
              <p className="text-sm text-gray-700 font-medium">{error}</p>
            </div>
            <button
              onClick={() => setError(null)}
              className="ml-2 text-gray-400 hover:text-gray-600"
            >
              <X size={16} />
            </button>
          </div>
        </div>
      )}

      {/* SIDEBAR */}
      <aside
        className={`${
          isSidebarOpen ? "w-72" : "w-0"
        } bg-white border-r border-gray-200 flex flex-col transition-all duration-300 relative shrink-0`}
      >
        <div
          className={`flex flex-col h-full ${
            !isSidebarOpen && "invisible opacity-0"
          }`}
        >
          <div className="p-4 border-b border-gray-100 flex justify-between items-center">
            <h2 className="font-bold text-lg">History</h2>
            <button
              onClick={() => setIsSidebarOpen(false)}
              className="p-1 hover:bg-gray-100 rounded border border-gray-100"
            >
              <ChevronLeft size={18} className="text-gray-400" />
            </button>
          </div>
          <div className="p-4">
            <button
              onClick={startNew}
              className="w-full flex items-center justify-center gap-2 py-2 border-2 border-dashed border-gray-200 rounded-lg text-gray-500 hover:border-gray-900 transition-all text-sm font-semibold"
            >
              <Plus size={16} /> New Quiz
            </button>
          </div>
          <nav className="flex-1 overflow-y-auto p-4 pt-0 space-y-2">
            {history.map((item, index) => (
              <button
                key={index}
                onClick={() => loadHistoryItem(item)}
                className={`w-full text-left text-sm p-3 rounded-xl transition-all border ${
                  currentQuiz?.title === item.title
                    ? "bg-indigo-600 text-white shadow-md"
                    : "bg-white text-gray-600 hover:bg-gray-50"
                }`}
              >
                <div className="font-bold truncate">{item.title}</div>
                <div className="text-xs opacity-70 truncate">
                  Summary available
                </div>
              </button>
            ))}
          </nav>
        </div>
      </aside>

      {/* MAIN VIEW */}
      <div className="flex-1 flex flex-col h-full overflow-hidden relative">
        {!isSidebarOpen && (
          <button
            onClick={() => setIsSidebarOpen(true)}
            className="absolute left-6 top-6 z-20 p-2 bg-white border border-gray-200 rounded-full shadow-lg hover:scale-110 transition-all"
          >
            <ChevronRight size={20} />
          </button>
        )}

        <main className="flex-1 p-6 lg:p-12 overflow-y-auto flex flex-col items-center">
          {status === "idle" && (
            <div className="w-full h-full flex flex-col bg-white rounded-3xl border border-gray-200 shadow-sm p-10 lg:p-16 max-w-5xl">
              <div className="flex items-center gap-4 mb-4">
                <div className="p-3 bg-indigo-600 rounded-2xl shadow-lg">
                  <Sparkles className="text-white" size={28} />
                </div>
                <h2 className="text-4xl font-extrabold tracking-tight">
                  Create Quiz
                </h2>
              </div>
              <div className="flex-1 flex flex-col space-y-10">
                <div className="flex flex-col">
                  <label className="text-xs font-black mb-3 uppercase tracking-widest text-gray-400">
                    Title
                  </label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Article title..."
                    className="w-full pb-4 text-2xl border-b-2 border-gray-100 focus:border-indigo-600 focus:outline-none bg-transparent transition-all"
                  />
                </div>
                <div className="flex-1 flex flex-col">
                  <label className="text-xs font-black mb-3 uppercase tracking-widest text-gray-400">
                    Content
                  </label>
                  <textarea
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    placeholder="Paste text here..."
                    className="flex-1 w-full p-8 text-xl border border-gray-100 rounded-3xl focus:ring-12 focus:ring-indigo-50 focus:outline-none transition-all resize-none bg-gray-50/50"
                  />
                </div>
                <div className="flex justify-end">
                  <button
                    onClick={handleGenerate}
                    disabled={!title || !content}
                    className="px-14 py-5 rounded-2xl font-bold text-xl bg-indigo-600 text-white shadow-xl hover:bg-indigo-700 active:scale-95 transition-all disabled:bg-gray-300"
                  >
                    Generate
                  </button>
                </div>
              </div>
            </div>
          )}

          {status === "loading" && (
            <div className="flex-1 flex flex-col items-center justify-center space-y-6">
              <Loader2 className="animate-spin text-indigo-600" size={64} />
              <p className="text-2xl font-bold text-gray-800">
                Building your quiz...
              </p>
            </div>
          )}

          {status === "result" && currentQuiz && (
            <div className="w-full max-w-5xl space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
              {/* SUMMARY SECTION */}
              <div className="bg-white p-10 rounded-3xl border border-gray-200 shadow-sm">
                <div className="flex justify-between items-start mb-6">
                  <span className="font-bold uppercase tracking-widest text-xs text-indigo-600 flex items-center gap-2">
                    <Info size={16} /> Summary
                  </span>
                  <button
                    onClick={() => copyToClipboard(currentQuiz.summary)}
                    className="flex items-center gap-2 text-sm font-bold text-gray-400 hover:text-indigo-600 transition-colors"
                  >
                    {copied ? <Check size={16} /> : <Copy size={16} />}
                    {copied ? "Copied" : "Copy"}
                  </button>
                </div>
                <h3 className="text-3xl font-black mb-4">
                  {currentQuiz.title}
                </h3>
                <p className="text-gray-600 leading-relaxed text-xl">
                  {currentQuiz.summary}
                </p>
              </div>

              {/* QUIZ SECTION */}
              <div className="bg-white p-10 rounded-3xl border border-gray-200 shadow-sm">
                <span className="font-bold uppercase tracking-widest text-xs text-amber-500 flex items-center gap-2 mb-8">
                  <HelpCircle size={16} /> Multiple Choice Quiz
                </span>
                <div className="space-y-12">
                  {currentQuiz?.questions?.map((q) => (
                    <div key={q.id} className="space-y-4">
                      <p className="text-xl font-bold text-gray-800">
                        {q.id}. {q.question}
                      </p>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        {q.options.map((option, idx) => {
                          const isSelected = selectedAnswers[q.id] === idx;
                          const isCorrect = idx === q.correctAnswer;
                          const hasAnswered =
                            selectedAnswers[q.id] !== undefined;

                          let btnStyle =
                            "bg-gray-50 border-gray-200 text-gray-700 hover:border-indigo-300";
                          if (hasAnswered) {
                            if (isCorrect)
                              btnStyle =
                                "bg-green-100 border-green-500 text-green-700";
                            else if (isSelected)
                              btnStyle =
                                "bg-red-100 border-red-500 text-red-700";
                            else
                              btnStyle =
                                "bg-gray-50 border-gray-100 text-gray-400 opacity-50";
                          } else if (isSelected) {
                            btnStyle =
                              "bg-indigo-50 border-indigo-600 text-indigo-700";
                          }
                          return (
                            <button
                              key={idx}
                              disabled={hasAnswered}
                              onClick={() => handleOptionSelect(q.id, idx)}
                              className={`w-full p-4 text-left rounded-xl border-2 font-medium transition-all ${btnStyle}`}
                            >
                              {option}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
                <button
                  onClick={startNew}
                  className="mt-12 w-full py-5 bg-gray-900 text-white rounded-2xl font-bold text-lg hover:bg-black transition-all"
                >
                  Start New Session
                </button>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
