"use client";

import { useCallback, useEffect, useRef, useState } from "react";

type Option = { id: string; text: string };
type Question = { question_id: string; prompt: string; options: Option[]; marks: number; position: number };

function timeLabel(seconds: number) {
  const minutes = Math.floor(seconds / 60).toString().padStart(2, "0");
  const remainder = (seconds % 60).toString().padStart(2, "0");
  return `${minutes}:${remainder}`;
}

export function ExamRunner({ attemptId, expiresAt, questions, savedAnswers }: {
  attemptId: string;
  expiresAt: string;
  questions: Question[];
  savedAnswers: Record<string, string>;
}) {
  const [answers, setAnswers] = useState(savedAnswers);
  const [index, setIndex] = useState(0);
  const [seconds, setSeconds] = useState(() => Math.max(0, Math.floor((Date.parse(expiresAt) - Date.now()) / 1000)));
  const [saving, setSaving] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [finished, setFinished] = useState(false);
  const [message, setMessage] = useState("");
  const autoSubmitStarted = useRef(false);
  const current = questions[index];

  const submit = useCallback(async (automatic = false) => {
    if (submitting || finished) return;
    setSubmitting(true);
    setMessage(automatic ? "Time is up. Submitting your answers…" : "Submitting your examination…");
    try {
      const response = await fetch(`/api/exams/${attemptId}/submit`, { method: "POST" });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error ?? "Submission failed.");
      setFinished(true);
      setMessage("Your examination was submitted. The server will calculate the result, then an administrator will verify any qualifying score.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Submission failed. Try again while your session is active.");
      setSubmitting(false);
    }
  }, [attemptId, finished, submitting]);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setSeconds(Math.max(0, Math.floor((Date.parse(expiresAt) - Date.now()) / 1000)));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [expiresAt]);

  useEffect(() => {
    if (seconds === 0 && !finished && !autoSubmitStarted.current) {
      autoSubmitStarted.current = true;
      void submit(true);
    }
  }, [seconds, finished, submit]);

  async function choose(optionId: string) {
    if (!current || finished || seconds === 0) return;
    setAnswers((previous) => ({ ...previous, [current.question_id]: optionId }));
    setSaving(true);
    setMessage("Saving answer…");
    try {
      const response = await fetch(`/api/exams/${attemptId}/answers`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ questionId: current.question_id, selectedOptionId: optionId }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error ?? "Answer could not be saved.");
      setMessage("Answer saved");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Answer could not be saved.");
    } finally {
      setSaving(false);
    }
  }

  if (!questions.length) return <div className="portal-alert">No active questions are available for this examination.</div>;
  if (finished) return <section className="exam-finished"><span className="section-label">SUBMISSION RECEIVED</span><h2>That’s in.</h2><p>{message}</p><a href="/candidate" className="text-link">Return to your portal <span className="arrow">→</span></a></section>;

  return <section className="exam-shell">
    <div className="exam-topline"><span>FRONTEND TECH PACK · ONLINE EXAM</span><span className={seconds < 300 ? "exam-timer exam-timer-low" : "exam-timer"}>TIME LEFT <b>{timeLabel(seconds)}</b></span></div>
    <div className="exam-progress"><span style={{ width: `${((index + 1) / questions.length) * 100}%` }} /></div>
    <div className="exam-workspace">
      <aside className="exam-sidebar"><span className="section-label">QUESTIONS</span><div className="question-nav">{questions.map((question, questionIndex) => <button type="button" key={question.question_id} aria-label={`Question ${questionIndex + 1}${answers[question.question_id] ? ", answered" : ""}`} aria-current={questionIndex === index ? "step" : undefined} className={`${questionIndex === index ? "is-current " : ""}${answers[question.question_id] ? "is-answered" : ""}`} onClick={() => setIndex(questionIndex)}>{String(questionIndex + 1).padStart(2, "0")}</button>)}</div><p className="exam-save-status" aria-live="polite">{saving ? "Saving…" : message || "Your answers save as you go."}</p></aside>
      <div className="exam-question"><div className="question-meta"><span>QUESTION {String(index + 1).padStart(2, "0")} / {String(questions.length).padStart(2, "0")}</span><span>{current.marks} MARK{Number(current.marks) === 1 ? "" : "S"}</span></div><h1>{current.prompt}</h1><fieldset disabled={saving || seconds === 0}><legend>Choose one answer</legend>{current.options.map((option) => <label className={`answer-option ${answers[current.question_id] === option.id ? "selected" : ""}`} key={option.id}><input type="radio" name={current.question_id} checked={answers[current.question_id] === option.id} onChange={() => void choose(option.id)} /><span className="answer-radio" /><span>{option.text}</span></label>)}</fieldset><div className="exam-controls"><button type="button" className="exam-back" disabled={index === 0} onClick={() => setIndex((value) => value - 1)}>← Previous</button><span>{Object.keys(answers).length} of {questions.length} answered</span>{index < questions.length - 1 ? <button type="button" className="exam-next" onClick={() => setIndex((value) => value + 1)}>Next question →</button> : <button type="button" className="exam-next" disabled={submitting} onClick={() => void submit(false)}>Submit exam →</button>}</div></div>
    </div>
    <p className="exam-security-note">Your score is calculated on the server after submission. A qualifying score remains subject to administrator verification.</p>
  </section>;
}
