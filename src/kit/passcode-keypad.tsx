import { useState } from 'react';
import { Delete, Fingerprint, Lock, ShieldCheck } from 'lucide-react';
import { sfx } from '../lib/sfx';
import { Mono } from '../components/Glass';
import { ACC, FAINT, GREEN, LINE } from './tokens';
import type { KitMeta } from './registry';

const CORRECT_PIN = '1234';

const KEYS = [
  { num: '1', sub: ' ' },
  { num: '2', sub: 'ABC' },
  { num: '3', sub: 'DEF' },
  { num: '4', sub: 'GHI' },
  { num: '5', sub: 'JKL' },
  { num: '6', sub: 'MNO' },
  { num: '7', sub: 'PQRS' },
  { num: '8', sub: 'TUV' },
  { num: '9', sub: 'WXYZ' },
  { num: 'bio', sub: 'FACE ID' },
  { num: '0', sub: '+' },
  { num: 'del', sub: 'DELETE' },
];

export default function PasscodeKeypad() {
  const [pin, setPin] = useState('');
  const [status, setStatus] = useState<'idle' | 'success' | 'error'>('idle');

  const pressKey = (key: string) => {
    if (status !== 'idle') return;

    if (key === 'del') {
      if (pin.length > 0) {
        setPin((p) => p.slice(0, -1));
        sfx.del();
      }
      return;
    }

    if (key === 'bio') {
      sfx.unlock();
      setStatus('success');
      setPin(CORRECT_PIN);
      setTimeout(() => {
        setStatus('idle');
        setPin('');
      }, 1600);
      return;
    }

    if (pin.length < 4) {
      const next = pin + key;
      setPin(next);
      sfx.click(800 + next.length * 100);

      if (next.length === 4) {
        if (next === CORRECT_PIN) {
          sfx.success();
          setStatus('success');
          setTimeout(() => {
            setStatus('idle');
            setPin('');
          }, 1600);
        } else {
          sfx.error();
          setStatus('error');
          navigator.vibrate?.([40, 60, 40]);
          setTimeout(() => {
            setStatus('idle');
            setPin('');
          }, 800);
        }
      }
    }
  };

  return (
    <div className="w-[260px] p-5 rounded-[28px] bg-[#0c0c0e] border border-white/10 shadow-2xl flex flex-col items-center gap-5">
      {/* Lock status header */}
      <div className="flex flex-col items-center gap-1.5">
        <span
          className="size-8 rounded-full flex items-center justify-center transition-all duration-300"
          style={{
            background:
              status === 'success'
                ? 'color-mix(in srgb, #00d46a 20%, transparent)'
                : status === 'error'
                ? 'color-mix(in srgb, var(--accent) 20%, transparent)'
                : FAINT,
            color:
              status === 'success' ? GREEN : status === 'error' ? ACC : 'var(--fg)',
          }}
        >
          {status === 'success' ? (
            <ShieldCheck size={16} />
          ) : (
            <Lock size={15} />
          )}
        </span>
        <Mono className="!text-[8px] opacity-45">
          {status === 'success' ? 'UNLOCKED' : status === 'error' ? 'WRONG PIN' : 'ENTER PIN'}
        </Mono>
      </div>

      {/* 4 PIN Indicators */}
      <div
        className={`flex items-center gap-3.5 transition-transform ${
          status === 'error' ? 'animate-[k-shake_0.4s_ease-in-out]' : ''
        }`}
      >
        {Array.from({ length: 4 }).map((_, i) => {
          const filled = i < pin.length;
          return (
            <span
              key={i}
              className="size-3.5 rounded-full transition-all duration-200"
              style={{
                background:
                  status === 'success'
                    ? GREEN
                    : status === 'error'
                    ? ACC
                    : filled
                    ? 'var(--fg)'
                    : 'transparent',
                boxShadow:
                  filled && status === 'idle'
                    ? '0 0 8px rgba(255,255,255,0.6)'
                    : status === 'success'
                    ? `0 0 10px ${GREEN}`
                    : status === 'error'
                    ? `0 0 10px ${ACC}`
                    : `inset 0 0 0 1.5px ${LINE}`,
                transform: filled ? 'scale(1.15)' : 'scale(1)',
              }}
            />
          );
        })}
      </div>

      {/* 3x4 iOS-style Numeric Keypad */}
      <div className="grid grid-cols-3 gap-2.5 w-full pt-1">
        {KEYS.map((k) => {
          const isBio = k.num === 'bio';
          const isDel = k.num === 'del';

          return (
            <button
              key={k.num}
              onClick={() => pressKey(k.num)}
              aria-label={isBio ? 'Face ID' : isDel ? 'Delete' : k.num}
              className="h-[52px] rounded-2xl flex flex-col items-center justify-center border transition-all active:scale-90 select-none group"
              style={{
                background: isBio || isDel ? 'transparent' : 'rgba(255,255,255,0.04)',
                borderColor: isBio || isDel ? 'transparent' : 'rgba(255,255,255,0.08)',
                boxShadow: isBio || isDel ? 'none' : '0 2px 8px rgba(0,0,0,0.3)',
              }}
            >
              {isBio ? (
                <Fingerprint size={20} className="text-white/60 group-hover:text-white" />
              ) : isDel ? (
                <Delete size={18} className="text-white/60 group-hover:text-white" />
              ) : (
                <>
                  <span className="font-dot text-[18px] leading-none text-white/90">
                    {k.num}
                  </span>
                  <span className="font-mono text-[7px] text-white/40 tracking-wider mt-0.5">
                    {k.sub}
                  </span>
                </>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

/* @meta */
export const meta: KitMeta = {
  id: 'passcode-keypad',
  title: 'Passcode Keypad',
  group: 'inputs',
  desc: 'Interactive 3×4 iOS keypad with alphanumeric sub-labels, 4-dot PIN verification, shake-on-error, and mechanical click sound.',
  android: `@Composable
fun PasscodeKeypad(onUnlock: () -> Unit) {
    // 3x4 numeric keypad with PIN verification
}`,
  ios: `struct PasscodeKeypad: View {
    // iOS Passcode pad
}`
};
