import React, { useState } from 'react';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  Flame,
  GraduationCap,
  Lock,
  Trophy,
  XCircle,
} from 'lucide-react';
import { BUILT_IN_QUESTS } from '../data/questsData';
import { AchievementBadge, QuestData } from '../types';
import { getLevelInfo } from '../utils/finance';

interface QuestsTabProps {
  xp: number;
  streakDays: number;
  completedQuestIds: string[];
  badges: AchievementBadge[];
  onCompleteQuest: (quest: QuestData, correctCount: number) => void;
}

export const QuestsTab: React.FC<QuestsTabProps> = ({
  xp,
  streakDays,
  completedQuestIds,
  badges,
  onCompleteQuest,
}) => {
  const [activeQuest, setActiveQuest] = useState<QuestData | null>(null);
  const [currentQIndex, setCurrentQIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [correctCount, setCorrectCount] = useState(0);
  const [isFinished, setIsFinished] = useState(false);

  const levelInfo = getLevelInfo(xp);

  const handleStartQuest = (quest: QuestData) => {
    setActiveQuest(quest);
    setCurrentQIndex(0);
    setSelectedOption(null);
    setCorrectCount(0);
    setIsFinished(false);
  };

  const handleAnswer = (optionIdx: number) => {
    if (selectedOption !== null || !activeQuest) return;
    setSelectedOption(optionIdx);
    const currentQ = activeQuest.questions[currentQIndex];
    if (optionIdx === currentQ.correctIndex) {
      setCorrectCount((prev) => prev + 1);
    }
  };

  const handleNextQuestion = () => {
    if (!activeQuest) return;
    if (currentQIndex + 1 < activeQuest.questions.length) {
      setCurrentQIndex((prev) => prev + 1);
      setSelectedOption(null);
    } else {
      setIsFinished(true);
      onCompleteQuest(activeQuest, correctCount);
    }
  };

  const handleExitQuest = () => {
    setActiveQuest(null);
    setIsFinished(false);
  };

  // Active Interactive Quiz Runner View
  if (activeQuest) {
    return (
      <div className="max-w-2xl mx-auto space-y-5">
        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={handleExitQuest}
            className="min-h-[44px] px-3.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 transition-colors cursor-pointer"
          >
            Back to All Quests
          </button>
          <span className="text-xs font-medium text-slate-500 tabular-nums">
            {activeQuest.duration} · +{activeQuest.xpReward} XP
          </span>
        </div>

        <section className="rounded-3xl bg-white border border-slate-200/80 p-5 sm:p-7 space-y-5">
          <div>
            <p className="text-xs font-semibold text-emerald-700">3-Minute Money Quest</p>
            <h1 className="mt-1 font-display text-xl sm:text-2xl font-bold text-slate-900">
              {activeQuest.title}
            </h1>
          </div>

          {!isFinished ? (
            <div className="space-y-5">
              {/* Scenario Box */}
              <div className="rounded-2xl bg-slate-50 border border-slate-200/70 p-4">
                <p className="text-xs font-semibold text-slate-500 mb-1">Campus Scenario</p>
                <p className="text-sm text-slate-800 leading-relaxed">{activeQuest.scenario}</p>
              </div>

              {/* Question Progress */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs font-medium text-slate-500 tabular-nums">
                  <span>
                    Question {currentQIndex + 1} of {activeQuest.questions.length}
                  </span>
                  <span>{correctCount} correct so far</span>
                </div>
                <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-emerald-600 transition-all duration-300"
                    style={{
                      width: `${((currentQIndex + 1) / activeQuest.questions.length) * 100}%`,
                    }}
                  />
                </div>
              </div>

              {/* Active Question */}
              {(() => {
                const q = activeQuest.questions[currentQIndex];
                return (
                  <div className="space-y-3">
                    <h2 className="font-display text-base sm:text-lg font-bold text-slate-900">
                      {q.prompt}
                    </h2>

                    <div className="space-y-2.5">
                      {q.options.map((opt, idx) => {
                        const isPicked = selectedOption === idx;
                        const isCorrect = idx === q.correctIndex;
                        const hasAnswered = selectedOption !== null;

                        let styleClass =
                          'border-slate-200 bg-white hover:bg-slate-50 text-slate-800';
                        if (hasAnswered) {
                          if (isCorrect) {
                            styleClass =
                              'border-emerald-500 bg-emerald-50 text-emerald-950 font-medium';
                          } else if (isPicked && !isCorrect) {
                            styleClass = 'border-rose-400 bg-rose-50 text-rose-950';
                          } else {
                            styleClass = 'border-slate-200 bg-slate-50/50 text-slate-400';
                          }
                        }

                        return (
                          <button
                            key={idx}
                            type="button"
                            disabled={hasAnswered}
                            onClick={() => handleAnswer(idx)}
                            className={`w-full min-h-[48px] rounded-xl border p-3.5 text-left text-sm flex items-center justify-between gap-3 transition-colors cursor-pointer ${styleClass}`}
                          >
                            <span>{opt}</span>
                            {hasAnswered && isCorrect && (
                              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                            )}
                            {hasAnswered && isPicked && !isCorrect && (
                              <XCircle className="w-5 h-5 text-rose-600 shrink-0" />
                            )}
                          </button>
                        );
                      })}
                    </div>

                    {selectedOption !== null && (
                      <div className="pt-2 space-y-3">
                        <div className="rounded-xl bg-slate-900 text-slate-100 p-4 text-xs sm:text-sm leading-relaxed">
                          <span className="font-semibold text-emerald-400 mr-1.5">
                            {selectedOption === q.correctIndex ? 'Spot on:' : 'Quick tip:'}
                          </span>
                          {q.explanation}
                        </div>

                        <button
                          type="button"
                          onClick={handleNextQuestion}
                          className="w-full min-h-[46px] rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
                        >
                          <span>
                            {currentQIndex + 1 < activeQuest.questions.length
                              ? 'Next Question'
                              : 'Claim XP & Finish Quest'}
                          </span>
                          <ArrowRight className="w-4 h-4" />
                        </button>
                      </div>
                    )}
                  </div>
                );
              })()}
            </div>
          ) : (
            <div className="space-y-5 pt-2">
              <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-5 text-center space-y-2">
                <Trophy className="w-10 h-10 text-emerald-600 mx-auto" />
                <h2 className="font-display text-xl font-bold text-slate-900">
                  Quest Complete! {correctCount}/{activeQuest.questions.length} Correct
                </h2>
                <p className="text-sm text-emerald-900 font-medium tabular-nums">
                  Earned +{activeQuest.xpReward} XP · Daily Streak active!
                </p>
              </div>

              <div className="rounded-2xl bg-slate-50 border border-slate-200/80 p-4 space-y-1">
                <p className="text-xs font-semibold text-slate-500">Rule of Thumb</p>
                <p className="text-sm font-medium text-slate-900 leading-relaxed">
                  {activeQuest.takeaway}
                </p>
              </div>

              <button
                type="button"
                onClick={handleExitQuest}
                className="w-full min-h-[46px] rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-semibold text-sm transition-colors cursor-pointer"
              >
                Back to Quests &amp; Badges
              </button>
            </div>
          )}
        </section>
      </div>
    );
  }

  // Quests Hub View
  return (
    <div className="space-y-8">
      {/* Level & Streak Banner */}
      <section
        aria-label="XP Progress and Streak"
        className="rounded-3xl bg-slate-900 text-white p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-5"
      >
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 text-xs font-medium text-emerald-300">
            <GraduationCap className="w-4 h-4" />
            <span>3-Minute Financial Literacy Quests</span>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight">
            Level {levelInfo.level} · {levelInfo.title}
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 tabular-nums">
            {xp} XP earned · {Math.max(0, levelInfo.nextLevelAt - xp)} XP to Level{' '}
            {levelInfo.level + 1}
          </p>
          <div className="pt-1 max-w-sm">
            <div className="h-2 rounded-full bg-slate-800 overflow-hidden">
              <div
                className="h-full rounded-full bg-emerald-400 transition-all duration-300"
                style={{ width: `${levelInfo.progressPct}%` }}
              />
            </div>
          </div>
        </div>

        <div className="flex items-center gap-4 bg-white/10 rounded-2xl px-4 py-3 shrink-0 tabular-nums">
          <Flame className="w-7 h-7 text-amber-400" />
          <div>
            <p className="font-display text-xl font-bold text-white leading-tight">
              {streakDays} Days
            </p>
            <p className="text-xs text-slate-300">Active Learning Streak</p>
          </div>
        </div>
      </section>

      {/* Quest Cards Grid */}
      <section aria-label="Available Quests" className="space-y-4">
        <div className="flex items-baseline justify-between">
          <h2 className="font-display text-lg font-bold text-slate-900">
            Interactive Money Quests
          </h2>
          <span className="text-xs text-slate-500 tabular-nums">
            {completedQuestIds.length} / {BUILT_IN_QUESTS.length} completed
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {BUILT_IN_QUESTS.map((quest) => {
            const isCompleted = completedQuestIds.includes(quest.id);
            return (
              <article
                key={quest.id}
                className="rounded-2xl bg-white border border-slate-200/80 p-5 flex flex-col justify-between gap-4"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-500 tabular-nums">
                    <span>
                      {quest.duration} · +{quest.xpReward} XP
                    </span>
                    {isCompleted && (
                      <span className="text-emerald-700 font-semibold flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Completed
                      </span>
                    )}
                  </div>
                  <h3 className="font-display font-bold text-base text-slate-900">
                    {quest.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                    {quest.focus}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => handleStartQuest(quest)}
                  className={`min-h-[44px] w-full rounded-xl text-sm font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                    isCompleted
                      ? 'border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-800'
                      : 'bg-emerald-600 hover:bg-emerald-700 text-white'
                  }`}
                >
                  <span>{isCompleted ? 'Review Quest' : 'Start 3-Min Quest'}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </article>
            );
          })}
        </div>
      </section>

      {/* Achievement Badges */}
      <section aria-label="Milestone Badges" className="space-y-4">
        <div className="flex items-baseline justify-between">
          <h2 className="font-display text-lg font-bold text-slate-900">Milestone Badges</h2>
          <span className="text-xs text-slate-500 tabular-nums">
            {badges.filter((b) => b.unlocked).length} / {badges.length} unlocked
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {badges.map((badge) => (
            <div
              key={badge.id}
              className={`rounded-2xl border p-4 flex items-start gap-3 ${
                badge.unlocked
                  ? 'bg-white border-emerald-200/80'
                  : 'bg-slate-50/80 border-slate-200/70 opacity-75'
              }`}
            >
              <span
                className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                  badge.unlocked
                    ? 'bg-emerald-50 text-emerald-600'
                    : 'bg-slate-200/70 text-slate-400'
                }`}
              >
                {badge.unlocked ? <Award className="w-5 h-5" /> : <Lock className="w-4 h-4" />}
              </span>
              <div>
                <p className="text-sm font-semibold text-slate-900">{badge.title}</p>
                <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">
                  {badge.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
