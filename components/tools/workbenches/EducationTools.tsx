'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { Bell, BellOff, Play, Pause, RotateCcw, SkipForward, Plus, Trash2 } from 'lucide-react';
import type { Dictionary } from '@/lib/i18n/types';
import {
  convertUnits,
  evaluateScientificExpression,
  UNIT_FACTORS,
  type UnitDomain,
} from '@/lib/tools/engines/education';

interface MathProblem {
  prompt: string;
  answer: number;
}

type DifficultyTier = 'easy' | 'medium' | 'hard';

function createMathProblem(difficulty: DifficultyTier): MathProblem {
  if (difficulty === 'easy') {
    const a = Math.floor(Math.random() * 14) + 3;
    const b = Math.floor(Math.random() * 12) + 2;
    const c = Math.floor(Math.random() * 9) + 2;
    return { prompt: `${a} × ${b} + ${c} = ?`, answer: a * b + c };
  }
  if (difficulty === 'medium') {
    const a = Math.floor(Math.random() * 12) + 2;
    const b = Math.floor(Math.random() * 15) + 3;
    const x = Math.floor(Math.random() * 12) + 2;
    const rhs = a * x + b;
    return { prompt: `${a}x + ${b} = ${rhs}, x = ?`, answer: x };
  }
  const exp = Math.floor(Math.random() * 2) + 3;
  const base = Math.floor(Math.random() * 6) + 2;
  const offset = Math.floor(Math.random() * 10) + 1;
  return { prompt: `${base}^${exp} - ${offset} = ?`, answer: Math.pow(base, exp) - offset };
}

export function EducationWorkbench({ slug, dict }: { slug: string; dict: Dictionary }) {
  // Scientific Calculator
  const [expr, setExpr] = useState('sin(30) + sqrt(144) * 2');
  const [angleMode, setAngleMode] = useState<'DEG' | 'RAD'>('DEG');
  const [calcHistory, setCalcHistory] = useState<Array<{ expr: string; result: string }>>([]);

  // Unit Converter
  const [unitDomain, setUnitDomain] = useState<UnitDomain>('length');
  const [unitVal, setUnitVal] = useState(10);
  const [fromUnit, setFromUnit] = useState('km');
  const [toUnit, setToUnit] = useState('mi');

  // Physics Calculator
  const [physMode, setPhysMode] = useState<'kinematics' | 'energy' | 'ohm'>('kinematics');
  const [physA, setPhysA] = useState(12); // velocity / mass / voltage
  const [physB, setPhysB] = useState(4); // time / heightOrVel / resistance

  // Math Practice (deterministic initial problem prevents SSR/CSR mismatch)
  const [difficulty, setDifficulty] = useState<DifficultyTier>('medium');
  const [problem, setProblem] = useState<MathProblem>({ prompt: '4x + 7 = 31, x = ?', answer: 6 });
  const [userAnswer, setUserAnswer] = useState('');
  const [score, setScore] = useState({ correct: 0, total: 0 });
  const [streak, setStreak] = useState(0);
  const [feedback, setFeedback] = useState<string | null>(null);

  // Study Planner
  const [blocks, setBlocks] = useState([
    { id: '1', subject: 'Linear Algebra', minutes: 45, done: false },
    { id: '2', subject: 'Algorithms & Complexity', minutes: 60, done: false },
  ]);
  const [newSubject, setNewSubject] = useState('');
  const [newMinutes, setNewMinutes] = useState(30);
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [timerActive, setTimerActive] = useState(false);

  // Pomodoro Timer
  const [pomoFocusMin, setPomoFocusMin] = useState(25);
  const [pomoShortMin, setPomoShortMin] = useState(5);
  const [pomoLongMin, setPomoLongMin] = useState(15);
  const [pomoPhase, setPomoPhase] = useState<'focus' | 'short' | 'long'>('focus');
  const [pomoSeconds, setPomoSeconds] = useState(25 * 60);
  const [pomoRunning, setPomoRunning] = useState(false);
  const [pomoRounds, setPomoRounds] = useState(0);
  const [pomoChime, setPomoChime] = useState(true);

  const playChime = useCallback(() => {
    if (!pomoChime || typeof window === 'undefined') return;
    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(660, ctx.currentTime);
      gain.gain.setValueAtTime(0.08, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.45);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.45);
    } catch {
      // Audio unavailable
    }
  }, [pomoChime]);

  useEffect(() => {
    if (!timerActive) return;
    const id = setInterval(() => {
      setSecondsLeft((s) => {
        if (s <= 1) {
          setTimerActive(false);
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [timerActive]);

  useEffect(() => {
    if (!pomoRunning) return;
    const id = setInterval(() => {
      setPomoSeconds((s) => {
        if (s <= 1) {
          setPomoRunning(false);
          playChime();
          if (pomoPhase === 'focus') {
            const nextRounds = pomoRounds + 1;
            setPomoRounds(nextRounds);
            const nextPhase = nextRounds % 4 === 0 ? 'long' : 'short';
            setPomoPhase(nextPhase);
            return (nextPhase === 'long' ? pomoLongMin : pomoShortMin) * 60;
          }
          setPomoPhase('focus');
          return pomoFocusMin * 60;
        }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [pomoRunning, pomoPhase, pomoRounds, pomoFocusMin, pomoShortMin, pomoLongMin, playChime]);

  if (slug === 'scientific-calculator') {
    const evalRes = evaluateScientificExpression(expr, angleMode);
    const buttons = ['7', '8', '9', '/', '4', '5', '6', '*', '1', '2', '3', '-', '0', '.', '(', ')', '+', '^', 'sin(', 'cos(', 'sqrt(', 'log(', 'pi', 'e'];

    const commitHistory = () => {
      if (evalRes.ok && evalRes.formatted) {
        setCalcHistory((prev) => [{ expr, result: evalRes.formatted! }, ...prev].slice(0, 8));
      }
    };

    return (
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="text-xs text-[var(--text-muted)]">{dict.workbench.angleModeLabel}:</span>
              <div className="inline-flex rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-0.5">
                {(['DEG', 'RAD'] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setAngleMode(m)}
                    className={`h-8 px-3 font-mono text-xs font-semibold rounded-md ${
                      angleMode === m ? 'bg-[var(--text-primary)] text-[var(--bg-canvas)]' : 'text-[var(--text-secondary)]'
                    }`}
                  >
                    {m}
                  </button>
                ))}
              </div>
            </div>
            <button
              type="button"
              onClick={() => setExpr('')}
              className="text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            >
              {dict.toolActions.clear}
            </button>
          </div>

          <div className="space-y-1">
            <label className="block text-xs text-[var(--text-muted)]">{dict.workbench.expressionLabel}</label>
            <input
              dir="ltr"
              type="text"
              value={expr}
              onChange={(e) => setExpr(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') commitHistory();
              }}
              className="h-12 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-4 font-mono text-base text-left"
            />
          </div>

          <div dir="ltr" className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-4 py-3 flex items-center justify-between">
            <span className="text-xs text-[var(--text-muted)]">=</span>
            <span className={`font-mono text-2xl font-bold tabular-nums ${evalRes.ok ? 'text-[var(--accent-primary)]' : 'text-rose-600 text-sm'}`}>
              {evalRes.ok ? evalRes.formatted : evalRes.error}
            </span>
          </div>

          <div dir="ltr" className="grid grid-cols-6 gap-2">
            {buttons.map((b) => (
              <button
                key={b}
                type="button"
                onClick={() => setExpr((prev) => prev + b)}
                className="h-10 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] font-mono text-xs font-medium hover:border-[var(--accent-primary)]"
              >
                {b}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={commitHistory}
            className="h-10 w-full rounded-lg bg-[var(--accent-primary)] text-xs font-semibold text-white"
          >
            {dict.workbench.saveToTape}
          </button>
        </div>

        <div className="lg:col-span-5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-4 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[var(--text-secondary)]">{dict.workbench.tapeHeading}</span>
            {calcHistory.length > 0 ? (
              <button
                type="button"
                onClick={() => setCalcHistory([])}
                className="text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              >
                {dict.workbench.clearTape}
              </button>
            ) : null}
          </div>
          {calcHistory.length === 0 ? (
            <p className="text-xs text-[var(--text-muted)]">{dict.workbench.tapeEmpty}</p>
          ) : (
            <div className="divide-y divide-[var(--border-hairline)]">
              {calcHistory.map((item, idx) => (
                <button
                  key={`${item.expr}-${idx}`}
                  type="button"
                  onClick={() => setExpr(item.expr)}
                  className="w-full py-2 text-start hover:opacity-80"
                >
                  <div dir="ltr" className="font-mono text-xs text-[var(--text-muted)] truncate text-start">{item.expr}</div>
                  <div dir="ltr" className="font-mono text-sm font-semibold tabular-nums text-start">{item.result}</div>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  }

  if (slug === 'unit-converter') {
    const unitOptions =
      unitDomain === 'temperature' ? ['C', 'F', 'K'] : Object.keys(UNIT_FACTORS[unitDomain]);
    const safeFrom = unitOptions.includes(fromUnit) ? fromUnit : unitOptions[0]!;
    const safeTo = unitOptions.includes(toUnit) ? toUnit : unitOptions[1] ?? unitOptions[0]!;
    const converted = convertUnits(unitDomain, unitVal, safeFrom, safeTo);

    const domainLabels: Record<UnitDomain, string> = {
      length: dict.workbench.domainLength,
      mass: dict.workbench.domainMass,
      temperature: dict.workbench.domainTemperature,
      data: dict.workbench.domainData,
      speed: dict.workbench.domainSpeed,
      energy: dict.workbench.domainEnergy,
      pressure: dict.workbench.domainPressure,
    };

    return (
      <div className="space-y-5">
        <div className="space-y-1.5">
          <span className="block text-xs text-[var(--text-muted)]">{dict.workbench.domainLabel}</span>
          <div className="flex flex-wrap gap-1.5">
            {(['length', 'mass', 'temperature', 'data', 'speed', 'energy', 'pressure'] as UnitDomain[]).map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => {
                  setUnitDomain(d);
                  const opts = d === 'temperature' ? ['C', 'F', 'K'] : Object.keys(UNIT_FACTORS[d]);
                  setFromUnit(opts[0]!);
                  setToUnit(opts[1] ?? opts[0]!);
                }}
                className={`h-9 rounded-lg border px-3 text-xs font-medium ${
                  unitDomain === d
                    ? 'border-[var(--text-primary)] bg-[var(--text-primary)] text-[var(--bg-canvas)]'
                    : 'border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-[var(--text-secondary)]'
                }`}
              >
                {domainLabels[d]}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
          <div>
            <label className="block text-xs text-[var(--text-muted)] mb-1">{dict.workbench.valueLabel}</label>
            <input
              dir="ltr"
              type="number"
              value={unitVal}
              onChange={(e) => setUnitVal(Number(e.target.value) || 0)}
              className="h-11 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 font-mono text-base tabular-nums"
            />
          </div>
          <div>
            <label className="block text-xs text-[var(--text-muted)] mb-1">{dict.workbench.fromUnit}</label>
            <select
              dir="ltr"
              value={safeFrom}
              onChange={(e) => setFromUnit(e.target.value)}
              className="h-11 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 font-mono text-sm"
            >
              {unitOptions.map((u) => (
                <option key={u} value={u}>{u}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs text-[var(--text-muted)] mb-1">{dict.workbench.toUnit}</label>
            <select
              dir="ltr"
              value={safeTo}
              onChange={(e) => setToUnit(e.target.value)}
              className="h-11 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 font-mono text-sm"
            >
              {unitOptions.map((u) => (
                <option key={u} value={u}>{u}</option>
              ))}
            </select>
          </div>
        </div>

        <div dir="ltr" className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-5 font-mono text-2xl font-bold tabular-nums text-[var(--accent-primary)] text-start">
          {unitVal} {safeFrom} = {Number(converted.toPrecision(8))} {safeTo}
        </div>
      </div>
    );
  }

  if (slug === 'physics-calculator') {
    const ohmInvalid = physMode === 'ohm' && physB <= 0;
    const resultValue =
      physMode === 'kinematics'
        ? physA * physB
        : physMode === 'ohm'
          ? physB > 0
            ? physA / physB
            : 0
          : 0.5 * physA * physB * physB;

    const powerValue = physMode === 'ohm' && !ohmInvalid ? physA * resultValue : null;

    const labels =
      physMode === 'kinematics'
        ? { a: dict.workbench.velocityMs, b: dict.workbench.timeS, out: dict.workbench.displacement, unit: 'm' }
        : physMode === 'ohm'
          ? { a: dict.workbench.voltageV, b: dict.workbench.resistanceOhm, out: dict.workbench.currentA, unit: 'A' }
          : { a: dict.workbench.massKg, b: dict.workbench.velocityMs, out: dict.workbench.kineticEnergy, unit: 'J' };

    return (
      <div className="space-y-5">
        <div className="space-y-1.5">
          <span className="block text-xs text-[var(--text-muted)]">{dict.workbench.physicsModeLabel}</span>
          <div className="flex flex-wrap gap-2">
            {([
              ['kinematics', dict.workbench.physicsKinematics],
              ['energy', dict.workbench.physicsEnergy],
              ['ohm', dict.workbench.physicsOhms],
            ] as const).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setPhysMode(id)}
                className={`h-9 rounded-lg border px-3 text-xs font-medium ${
                  physMode === id
                    ? 'border-[var(--text-primary)] bg-[var(--text-primary)] text-[var(--bg-canvas)]'
                    : 'border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-[var(--text-secondary)]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs text-[var(--text-muted)] mb-1">{labels.a}</label>
            <input
              dir="ltr"
              type="number"
              value={physA}
              onChange={(e) => setPhysA(Number(e.target.value) || 0)}
              className="h-10 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 font-mono text-sm tabular-nums"
            />
          </div>
          <div>
            <label className="block text-xs text-[var(--text-muted)] mb-1">{labels.b}</label>
            <input
              dir="ltr"
              type="number"
              value={physB}
              onChange={(e) => setPhysB(Number(e.target.value) || 0)}
              className="h-10 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 font-mono text-sm tabular-nums"
            />
          </div>
        </div>

        <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-5 space-y-2">
          <div className="text-xs text-[var(--text-muted)]">{labels.out}</div>
          {ohmInvalid ? (
            <div className="text-sm font-semibold text-rose-600 dark:text-rose-400">
              {dict.workbench.divisionByZeroError}
            </div>
          ) : (
            <div className="flex flex-wrap items-baseline gap-6">
              <div dir="ltr" className="font-mono text-3xl font-bold tabular-nums text-[var(--accent-primary)]">
                {Number(resultValue.toPrecision(7))} <span className="text-base text-[var(--text-secondary)]">{labels.unit}</span>
              </div>
              {powerValue !== null ? (
                <div className="text-sm font-mono tabular-nums text-[var(--text-secondary)]">
                  {dict.workbench.powerW}: <span dir="ltr" className="font-semibold text-[var(--text-primary)]">{Number(powerValue.toPrecision(6))} W</span>
                </div>
              ) : null}
            </div>
          )}
        </div>
      </div>
    );
  }

  if (slug === 'math-practice-generator') {
    const checkAnswer = (e: React.FormEvent) => {
      e.preventDefault();
      const num = Number(userAnswer);
      const isRight = userAnswer.trim() !== '' && !Number.isNaN(num) && Math.abs(num - problem.answer) < 0.001;
      setScore((s) => ({ correct: s.correct + (isRight ? 1 : 0), total: s.total + 1 }));
      setStreak((s) => (isRight ? s + 1 : 0));
      setFeedback(
        isRight
          ? `${dict.workbench.correctFeedback} (${problem.answer})`
          : `${dict.workbench.answerPrefix}: ${problem.answer}`
      );
      setUserAnswer('');
      setProblem(createMathProblem(difficulty));
    };

    const diffLabels: Record<DifficultyTier, string> = {
      easy: dict.workbench.diffEasy,
      medium: dict.workbench.diffMedium,
      hard: dict.workbench.diffHard,
    };

    return (
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs text-[var(--text-muted)]">{dict.workbench.difficultyLabel}:</span>
            {(['easy', 'medium', 'hard'] as DifficultyTier[]).map((tier) => (
              <button
                key={tier}
                type="button"
                onClick={() => {
                  setDifficulty(tier);
                  setProblem(createMathProblem(tier));
                  setFeedback(null);
                }}
                className={`h-9 rounded-lg border px-3 text-xs font-medium ${
                  difficulty === tier
                    ? 'border-[var(--text-primary)] bg-[var(--text-primary)] text-[var(--bg-canvas)]'
                    : 'border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-[var(--text-secondary)]'
                }`}
              >
                {diffLabels[tier]}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-4 font-mono text-xs tabular-nums text-[var(--text-secondary)]">
            <span>
              {dict.workbench.scoreLabel}: <span className="ltr-isolate">{score.correct} / {score.total}</span>
            </span>
            <span>
              {dict.workbench.streakLabel}: <span className="ltr-isolate">{streak}</span>
            </span>
          </div>
        </div>

        <form onSubmit={checkAnswer} className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-6 space-y-4">
          <div dir="ltr" className="font-mono text-2xl font-bold text-[var(--text-primary)] text-start">
            {problem.prompt}
          </div>
          <div className="flex flex-wrap gap-3">
            <input
              dir="ltr"
              type="number"
              step="any"
              value={userAnswer}
              onChange={(e) => setUserAnswer(e.target.value)}
              placeholder={dict.workbench.answerPrefix}
              className="h-10 w-52 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 font-mono text-sm tabular-nums"
            />
            <button
              type="submit"
              className="h-10 rounded-lg bg-[var(--accent-primary)] px-5 text-xs font-semibold text-white"
            >
              {dict.workbench.verifyAnswer}
            </button>
            <button
              type="button"
              onClick={() => {
                setProblem(createMathProblem(difficulty));
                setFeedback(null);
              }}
              className="h-10 rounded-lg border border-[var(--border-hairline)] px-4 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            >
              {dict.workbench.nextProblem}
            </button>
          </div>
          {feedback ? <div className="font-mono text-xs text-[var(--accent-secondary)]">{feedback}</div> : null}
        </form>
      </div>
    );
  }

  if (slug === 'pomodoro-timer') {
    const phaseMinutes =
      pomoPhase === 'focus' ? pomoFocusMin : pomoPhase === 'short' ? pomoShortMin : pomoLongMin;
    const totalPhaseSec = Math.max(60, phaseMinutes * 60);
    const progressPct = Math.min(100, Math.max(0, Math.round(((totalPhaseSec - pomoSeconds) / totalPhaseSec) * 100)));
    const pMins = String(Math.floor(pomoSeconds / 60)).padStart(2, '0');
    const pSecs = String(pomoSeconds % 60).padStart(2, '0');

    const switchPhase = (next: 'focus' | 'short' | 'long') => {
      setPomoRunning(false);
      setPomoPhase(next);
      setPomoSeconds((next === 'focus' ? pomoFocusMin : next === 'short' ? pomoShortMin : pomoLongMin) * 60);
    };

    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-0.5">
            {([
              ['focus', dict.workbench.pomodoroFocusLabel],
              ['short', dict.workbench.pomodoroShortBreakLabel],
              ['long', dict.workbench.pomodoroLongBreakLabel],
            ] as const).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => switchPhase(key)}
                className={`h-8 rounded-md px-3 text-xs font-medium whitespace-nowrap ${
                  pomoPhase === key
                    ? 'bg-[var(--text-primary)] text-[var(--bg-canvas)]'
                    : 'text-[var(--text-secondary)]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-3">
            <span className="font-mono text-xs font-semibold tabular-nums text-[var(--text-secondary)]">
              {dict.workbench.pomodoroRoundsLabel}: {pomoRounds}
            </span>
            <button
              type="button"
              onClick={() => setPomoChime((v) => !v)}
              aria-label="Audio chime"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-[var(--text-secondary)]"
            >
              {pomoChime ? <Bell className="h-3.5 w-3.5 text-[var(--accent-primary)]" /> : <BellOff className="h-3.5 w-3.5" />}
            </button>
          </div>
        </div>

        <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-8 flex flex-col items-center justify-center space-y-5">
          <div dir="ltr" className="font-mono text-6xl font-bold tabular-nums tracking-tight text-[var(--text-primary)]">
            {pMins}:{pSecs}
          </div>

          <div className="w-full max-w-md h-2 rounded-full bg-[var(--bg-surface-muted)] overflow-hidden">
            <div
              className="h-full bg-[var(--accent-primary)] transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2.5">
            <button
              type="button"
              onClick={() => setPomoRunning((v) => !v)}
              className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-[var(--accent-primary)] px-5 text-xs font-semibold text-white"
            >
              {pomoRunning ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
              <span>{pomoRunning ? dict.workbench.pauseTimer : dict.workbench.startTimer}</span>
            </button>
            <button
              type="button"
              onClick={() => switchPhase(pomoPhase)}
              className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-[var(--border-hairline)] px-4 text-xs font-medium"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>{dict.workbench.resetTimer}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                if (pomoPhase === 'focus') {
                  const nextR = pomoRounds + 1;
                  setPomoRounds(nextR);
                  switchPhase(nextR % 4 === 0 ? 'long' : 'short');
                } else {
                  switchPhase('focus');
                }
              }}
              aria-label="Next phase"
              className="inline-flex h-10 items-center justify-center rounded-lg border border-[var(--border-hairline)] px-3 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            >
              <SkipForward className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[
            { label: `${dict.workbench.pomodoroFocusLabel} (min)`, val: pomoFocusMin, set: setPomoFocusMin, phase: 'focus' as const },
            { label: `${dict.workbench.pomodoroShortBreakLabel} (min)`, val: pomoShortMin, set: setPomoShortMin, phase: 'short' as const },
            { label: `${dict.workbench.pomodoroLongBreakLabel} (min)`, val: pomoLongMin, set: setPomoLongMin, phase: 'long' as const },
          ].map((cfg) => (
            <div key={cfg.phase} className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-3.5">
              <label className="block text-xs text-[var(--text-muted)] mb-1">{cfg.label}</label>
              <input
                dir="ltr"
                type="number"
                min={1}
                max={90}
                value={cfg.val}
                onChange={(e) => {
                  const n = Math.min(90, Math.max(1, Number(e.target.value) || 1));
                  cfg.set(n);
                  if (pomoPhase === cfg.phase && !pomoRunning) {
                    setPomoSeconds(n * 60);
                  }
                }}
                className="h-9 w-full rounded border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 font-mono text-sm tabular-nums"
              />
            </div>
          ))}
        </div>
      </div>
    );
  }

  // Study Planner
  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      <div className="lg:col-span-5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-6 flex flex-col items-center justify-center space-y-4">
        <div className="text-xs font-medium text-[var(--text-muted)]">{dict.workbench.studyTimerLabel}</div>
        <div dir="ltr" className="font-mono text-5xl font-bold tabular-nums tracking-tight">
          {mins}:{secs}
        </div>
        {secondsLeft === 0 ? (
          <div className="rounded-md bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
            {dict.workbench.timerCompleted}
          </div>
        ) : null}
        <div className="flex flex-wrap items-center justify-center gap-2">
          <button
            type="button"
            onClick={() => {
              if (secondsLeft === 0) setSecondsLeft(25 * 60);
              setTimerActive((v) => !v);
            }}
            className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-[var(--accent-primary)] px-4 text-xs font-semibold text-white"
          >
            {timerActive ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            <span>{timerActive ? dict.workbench.pauseTimer : dict.workbench.startTimer}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setTimerActive(false);
              setSecondsLeft(25 * 60);
            }}
            className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-[var(--border-hairline)] px-3 text-xs font-medium"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>{dict.workbench.resetTimer}</span>
          </button>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-1.5 pt-1">
          {[
            { label: dict.workbench.preset25Min, sec: 25 * 60 },
            { label: dict.workbench.preset5Min, sec: 5 * 60 },
            { label: dict.workbench.preset15Min, sec: 15 * 60 },
          ].map((preset) => (
            <button
              key={preset.sec}
              type="button"
              onClick={() => {
                setTimerActive(false);
                setSecondsLeft(preset.sec);
              }}
              className="rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2.5 py-1 text-xs text-[var(--text-secondary)] hover:border-[var(--border-strong)]"
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      <div className="lg:col-span-7 space-y-4">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!newSubject.trim()) return;
            setBlocks((prev) => [
              ...prev,
              { id: String(Date.now()), subject: newSubject.trim(), minutes: newMinutes, done: false },
            ]);
            setNewSubject('');
          }}
          className="flex flex-wrap gap-2"
        >
          <input
            dir="auto"
            type="text"
            value={newSubject}
            onChange={(e) => setNewSubject(e.target.value)}
            placeholder={dict.workbench.studyTaskPlaceholder}
            className="h-10 flex-1 min-w-[180px] rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-sm"
          />
          <input
            dir="ltr"
            type="number"
            min={10}
            max={180}
            value={newMinutes}
            onChange={(e) => setNewMinutes(Number(e.target.value) || 25)}
            className="h-10 w-24 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 font-mono text-sm tabular-nums"
          />
          <button
            type="submit"
            className="inline-flex h-10 items-center gap-1 rounded-lg bg-[var(--text-primary)] px-4 text-xs font-semibold text-[var(--bg-canvas)]"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>{dict.toolActions.addItem}</span>
          </button>
        </form>

        <div className="divide-y divide-[var(--border-hairline)] rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)]">
          {blocks.map((b) => (
            <div key={b.id} className="flex items-center justify-between gap-3 px-4 py-3 text-sm">
              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={b.done}
                  onChange={() =>
                    setBlocks((prev) => prev.map((x) => (x.id === b.id ? { ...x, done: !x.done } : x)))
                  }
                  className="accent-[var(--accent-primary)]"
                />
                <span dir="auto" className={b.done ? 'line-through text-[var(--text-muted)]' : 'font-medium'}>
                  {b.subject}
                </span>
              </label>
              <div className="flex items-center gap-3">
                <span dir="ltr" className="font-mono text-xs tabular-nums text-[var(--text-muted)]">{b.minutes} min</span>
                <button
                  type="button"
                  onClick={() => setBlocks((prev) => prev.filter((x) => x.id !== b.id))}
                  aria-label={dict.toolActions.remove}
                  className="text-[var(--text-muted)] hover:text-rose-600"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
