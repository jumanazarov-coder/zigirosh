'use client';

import React, { useState } from 'react';
import { Minus, Plus } from 'lucide-react';

interface TactileStepperProps {
  value: number;
  onChange: (nextValue: number) => void;
  rawValue?: string;
  onRawChange?: (nextRaw: string) => void;
  min?: number;
  max?: number;
  step?: number;
  size?: 'sm' | 'md' | 'lg';
  fullWidth?: boolean;
  decrementLabel?: string;
  incrementLabel?: string;
  inputAriaLabel?: string;
  inputId?: string;
  allowEmpty?: boolean;
}

export function TactileStepper({
  value,
  onChange,
  rawValue,
  onRawChange,
  min = 0,
  max = 9999,
  step = 1,
  size = 'md',
  fullWidth = false,
  decrementLabel = 'Kamaytiriş',
  incrementLabel = 'Köpaytiriş',
  inputAriaLabel = 'Miqdor',
  inputId,
  allowEmpty = false,
}: TactileStepperProps) {
  const [minusPulse, setMinusPulse] = useState(0);
  const [plusPulse, setPlusPulse] = useState(0);
  const [dir, setDir] = useState<'up' | 'down' | null>(null);
  const [animSeq, setAnimSeq] = useState(0);
  const [editingDraft, setEditingDraft] = useState<string | null>(null);

  const isControlledRaw = typeof rawValue === 'string' && typeof onRawChange === 'function';
  const displayValue = isControlledRaw
    ? rawValue
    : editingDraft !== null
      ? editingDraft
      : String(value);

  const sizeStyles = {
    sm: {
      shell: 'h-10 p-1 gap-1.5',
      btn: 'h-8 w-8',
      icon: 'h-3.5 w-3.5',
      input: 'w-10 text-sm',
    },
    md: {
      shell: 'h-11 p-1 gap-2',
      btn: 'h-9 w-9',
      icon: 'h-4 w-4',
      input: 'w-14 text-base',
    },
    lg: {
      shell: 'h-12 p-1.5 gap-3',
      btn: 'h-9 w-9',
      icon: 'h-4 w-4',
      input: 'w-14 text-lg',
    },
  }[size];

  const handleStep = (delta: number) => {
    const base = isControlledRaw ? Number.parseInt(rawValue || '0', 10) || 0 : value;
    const next = Math.max(min, Math.min(max, base + delta));
    setEditingDraft(null);
    if (delta < 0) {
      setMinusPulse((n) => n + 1);
      setDir('down');
    } else {
      setPlusPulse((n) => n + 1);
      setDir('up');
    }
    setAnimSeq((n) => n + 1);
    if (isControlledRaw) {
      onRawChange(String(next));
    }
    onChange(next);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const digitsOnly = e.target.value.replace(/\D/g, '');
    if (isControlledRaw) {
      onRawChange(digitsOnly);
      const parsed = Number.parseInt(digitsOnly, 10);
      if (Number.isFinite(parsed)) {
        onChange(Math.min(max, parsed));
      } else if (allowEmpty) {
        onChange(0);
      }
      return;
    }

    setEditingDraft(digitsOnly);
    if (digitsOnly === '') return;
    const parsed = Number.parseInt(digitsOnly, 10);
    if (Number.isFinite(parsed)) {
      const clamped = Math.max(min, Math.min(max, parsed));
      onChange(clamped);
    }
  };

  const handleBlur = () => {
    if (isControlledRaw) {
      if (!allowEmpty && (!rawValue || (Number.parseInt(rawValue, 10) || 0) < min)) {
        onRawChange(String(min));
        onChange(min);
      }
      return;
    }
    if (editingDraft === '') {
      setEditingDraft(null);
      return;
    }
    if (editingDraft !== null) {
      const parsed = Number.parseInt(editingDraft, 10);
      const finalVal = Number.isFinite(parsed) ? Math.max(min, Math.min(max, parsed)) : value;
      onChange(finalVal);
      setEditingDraft(null);
    }
  };

  const atMin = !isControlledRaw && value <= min;
  const atMax = (isControlledRaw ? Number.parseInt(rawValue || '0', 10) || 0 : value) >= max;

  return (
    <div
      className={`inline-flex items-center justify-between rounded-full border border-[#D4A017]/35 bg-[#120F0D] shadow-[inset_0_1px_0_rgba(255,248,237,0.06)] transition-colors focus-within:border-[#D4A017]/80 ${
        sizeStyles.shell
      } ${fullWidth ? 'w-full' : ''}`}
    >
      <button
        type="button"
        aria-label={decrementLabel}
        disabled={atMin}
        onClick={() => handleStep(-step)}
        className={`relative flex shrink-0 items-center justify-center rounded-full border border-[#D4A017]/25 bg-[#241C16] text-[#F5C144] transition-all duration-150 hover:border-[#D4A017]/60 hover:bg-[#31261D] active:scale-90 disabled:opacity-40 ${sizeStyles.btn}`}
      >
        {minusPulse > 0 && (
          <span
            key={minusPulse}
            aria-hidden="true"
            className="tactile-ring pointer-events-none absolute inset-0 rounded-full border border-[#F5C144]/70 bg-[#D4A017]/20"
          />
        )}
        <Minus className={`relative z-10 ${sizeStyles.icon}`} strokeWidth={2.4} />
      </button>

      <div
        key={animSeq}
        className={`flex min-w-0 flex-1 items-center justify-center ${
          dir === 'up' ? 'tactile-num-up' : dir === 'down' ? 'tactile-num-down' : ''
        }`}
      >
        <input
          id={inputId}
          type="text"
          inputMode="numeric"
          pattern="[0-9]*"
          aria-label={inputAriaLabel}
          value={displayValue}
          onFocus={() => {
            if (!isControlledRaw) setEditingDraft(String(value));
          }}
          onChange={handleInputChange}
          onBlur={handleBlur}
          className={`bg-transparent text-center font-extrabold tracking-tight text-[#FAF6F0] focus:outline-none ${sizeStyles.input}`}
        />
      </div>

      <button
        type="button"
        aria-label={incrementLabel}
        disabled={atMax}
        onClick={() => handleStep(step)}
        className={`relative flex shrink-0 items-center justify-center rounded-full border border-[#D4A017]/25 bg-[#241C16] text-[#F5C144] transition-all duration-150 hover:border-[#D4A017]/60 hover:bg-[#31261D] active:scale-90 disabled:opacity-40 ${sizeStyles.btn}`}
      >
        {plusPulse > 0 && (
          <span
            key={plusPulse}
            aria-hidden="true"
            className="tactile-ring pointer-events-none absolute inset-0 rounded-full border border-[#F5C144]/70 bg-[#D4A017]/20"
          />
        )}
        <Plus className={`relative z-10 ${sizeStyles.icon}`} strokeWidth={2.4} />
      </button>
    </div>
  );
}
