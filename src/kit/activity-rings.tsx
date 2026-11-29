import { useState } from 'react';
import { sfx } from '../lib/sfx';
import { DotIcon } from './dots';
import type { KitMeta } from './registry';

const TARGET_CALORIES = 650;
const TARGET_EXERCISE = 30;
const TARGET_STAND = 12;

export default function ActivityRings() {
  const [cal, setCal] = useState(480);
  const [exercise, setExercise] = useState(24);
  const [stand, setStand] = useState(9);

  const boost = () => {
    sfx.pop();
    setCal((c) => (c >= 800 ? 250 : c + 75));
    setExercise((e) => (e >= 45 ? 12 : e + 5));
    setStand((s) => (s >= 14 ? 5 : s + 1));
  };

  return (
    <div className="w-[260px] p-4 rounded-[26px] bg-[#0c0c0e] border border-white/10 shadow-2xl flex flex-col gap-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <DotIcon name="heart" className="size-4 text-red-500" />
          <span className="font-mono text-[10px] tracking-widest uppercase text-white/50">Activity Rings</span>
        </div>
        <button
          onClick={boost}
          className="px-2.5 py-0.5 rounded-full bg-red-500/20 hover:bg-red-500/30 text-red-400 font-mono text-[9px] uppercase tracking-wider transition-all"
        >
          +Workout
        </button>
      </div>

      {/* 3 Concentric Rings */}
      <div className="flex items-center justify-between">
        <div className="relative size-[100px] shrink-0">
          <svg className="size-full -rotate-90" viewBox="0 0 100 100">
            {/* Move (Red) */}
            <circle cx="50" cy="50" r="42" fill="none" stroke="rgba(255, 31, 44, 0.15)" strokeWidth="7" />
            <circle
              cx="50"
              cy="50"
              r="42"
              fill="none"
              stroke="#ff1f2c"
              strokeWidth="7"
              strokeLinecap="round"
              strokeDasharray={2 * Math.PI * 42}
              strokeDashoffset={2 * Math.PI * 42 * (1 - cal / TARGET_CALORIES)}
              style={{ transition: 'stroke-dashoffset 0.8s cubic-bezier(0.34, 1.5, 0.55, 1)' }}
            />

            {/* Exercise (Green) */}
            <circle cx="50" cy="50" r="32" fill="none" stroke="rgba(0, 212, 106, 0.15)" strokeWidth="7" />
            <circle
              cx="50"
              cy="50"
              r="32"
              fill="none"
              stroke="#00d46a"
              strokeWidth="7"
              strokeLinecap="round"
              strokeDasharray={2 * Math.PI * 32}
              strokeDashoffset={2 * Math.PI * 32 * (1 - exercise / TARGET_EXERCISE)}
              style={{ transition: 'stroke-dashoffset 0.8s cubic-bezier(0.34, 1.5, 0.55, 1)' }}
            />

            {/* Stand (Cyan) */}
            <circle cx="50" cy="50" r="22" fill="none" stroke="rgba(56, 189, 248, 0.15)" strokeWidth="7" />
            <circle
              cx="50"
              cy="50"
              r="22"
              fill="none"
              stroke="#38bdf8"
              strokeWidth="7"
              strokeLinecap="round"
              strokeDasharray={2 * Math.PI * 22}
              strokeDashoffset={2 * Math.PI * 22 * (1 - stand / TARGET_STAND)}
              style={{ transition: 'stroke-dashoffset 0.8s cubic-bezier(0.34, 1.5, 0.55, 1)' }}
            />
          </svg>
        </div>

        {/* Readouts */}
        <div className="flex flex-col gap-2 font-mono text-[10px]">
          <div>
            <div className="flex items-center gap-1.5 text-red-500 font-semibold">
              <span className="size-1.5 rounded-full bg-red-500" />
              <span>MOVE</span>
            </div>
            <span className="font-dot text-[14px] text-white/90">{cal}</span>
            <span className="text-white/40">/{TARGET_CALORIES}CAL</span>
          </div>

          <div>
            <div className="flex items-center gap-1.5 text-emerald-400 font-semibold">
              <span className="size-1.5 rounded-full bg-emerald-400" />
              <span>EXERCISE</span>
            </div>
            <span className="font-dot text-[14px] text-white/90">{exercise}</span>
            <span className="text-white/40">/{TARGET_EXERCISE}MIN</span>
          </div>

          <div>
            <div className="flex items-center gap-1.5 text-cyan-400 font-semibold">
              <span className="size-1.5 rounded-full bg-cyan-400" />
              <span>STAND</span>
            </div>
            <span className="font-dot text-[14px] text-white/90">{stand}</span>
            <span className="text-white/40">/{TARGET_STAND}HRS</span>
          </div>
        </div>
      </div>
    </div>
  );
}

/* @meta */
export const meta: KitMeta = {
  id: 'activity-rings',
  title: 'Triple Activity Rings',
  group: 'widget',
  desc: 'iOS Health concentric progress rings tracking Move, Exercise and Stand metrics with reactive fluid spring transitions.',
  android: `@Composable
fun ActivityRings() {
    // 3 Concentric circles
}`,
  ios: `struct ActivityRings: View {
    // Apple Fitness activity rings
}`
};
