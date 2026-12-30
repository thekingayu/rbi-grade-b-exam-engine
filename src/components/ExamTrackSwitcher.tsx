import { motion } from 'motion/react';
import { Landmark, Award, Scale } from 'lucide-react';
import { ExamTrack } from '../types';
import { SPRING_BOUNCY } from './MotionPrimitives';

interface ExamTrackOption {
  id: ExamTrack;
  org: string;
  shortTitle: string;
  title: string;
  subtitle: string;
  accentBg: string;
  accentInk: string;
  barClass: string;
  icon: typeof Landmark;
}

const EXAM_TRACK_OPTIONS: ExamTrackOption[] = [
  {
    id: 'grade-b',
    org: 'RBI',
    shortTitle: 'Grade B',
    title: 'RBI Grade B',
    subtitle: 'Phase I & II · 375 Marks',
    accentBg: 'bg-[#0D47FF]/12 dark:bg-[#ECD5FF]/15',
    accentInk: 'text-[#0D47FF] dark:text-[#ECD5FF]',
    barClass: 'bg-[#0D47FF] dark:bg-[#ECD5FF]',
    icon: Landmark
  },
  {
    id: 'grade-a',
    org: 'RBI',
    shortTitle: 'Grade A',
    title: 'RBI Grade A',
    subtitle: 'Paper 1 & 2 · 240 Marks',
    accentBg: 'bg-[#FFD426]/25 dark:bg-[#FFD426]/18',
    accentInk: 'text-[#9A7000] dark:text-[#FFD426]',
    barClass: 'bg-[#D99B00] dark:bg-[#FFD426]',
    icon: Award
  },
  {
    id: 'sebi-grade-a',
    org: 'SEBI',
    shortTitle: 'Grade A',
    title: 'SEBI Grade A',
    subtitle: 'Phase I & II · 85% + 15%',
    accentBg: 'bg-emerald-500/15 dark:bg-emerald-400/15',
    accentInk: 'text-emerald-700 dark:text-emerald-300',
    barClass: 'bg-emerald-600 dark:bg-emerald-300',
    icon: Scale
  }
];

interface ExamTrackSwitcherProps {
  activeTrack: ExamTrack;
  onSelectTrack: (track: ExamTrack) => void;
  className?: string;
}

export function ExamTrackSwitcher({
  activeTrack,
  onSelectTrack,
  className = ''
}: ExamTrackSwitcherProps) {
  return (
    <div className={`w-full ${className}`}>
      <div
        role="tablist"
        aria-label="Choose exam track"
        className="grid grid-cols-3 gap-1.5 sm:gap-2 p-1.5 rounded-2xl bg-[#F3F0E0] dark:bg-[#1A1A18] border-[1.5px] border-[#E5E1CE] dark:border-[#2E2E2A]"
      >
        {EXAM_TRACK_OPTIONS.map((option) => {
          const isActive = activeTrack === option.id;
          const Icon = option.icon;

          return (
            <button
              key={option.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => onSelectTrack(option.id)}
              className={`relative group flex items-center justify-center sm:justify-start gap-2 sm:gap-3 px-2 sm:px-4 py-2 sm:py-2.5 min-h-[52px] sm:min-h-[58px] rounded-xl text-center sm:text-left transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0D47FF] dark:focus-visible:ring-[#ECD5FF] min-w-0 ${
                isActive
                  ? 'text-[#141413] dark:text-[#FAF8EC]'
                  : 'text-[#5C5A52] dark:text-[#A3A399] hover:text-[#141413] dark:hover:text-[#FAF8EC] hover:bg-[#FAF8EC]/60 dark:hover:bg-[#242421]/60'
              }`}
            >
              {isActive && (
                <motion.div
                  layoutId="workspace-exam-track-active"
                  transition={SPRING_BOUNCY}
                  className="absolute inset-0 rounded-xl bg-[#FFFFFF] dark:bg-[#242421] border-[1.5px] border-[#141413] dark:border-[#ECD5FF]/80 shadow-[2px_2px_0px_#141413] dark:shadow-[2px_2px_0px_#0D47FF] overflow-hidden"
                >
                  <span
                    className={`absolute bottom-0 inset-x-0 h-[3px] ${option.barClass}`}
                    aria-hidden="true"
                  />
                </motion.div>
              )}

              {/* Desktop / Tablet Icon */}
              <span
                className={`relative z-10 hidden sm:flex w-9 h-9 rounded-lg items-center justify-center shrink-0 transition-transform duration-200 ${
                  isActive
                    ? `${option.accentBg} ${option.accentInk} border border-[#141413]/15 dark:border-white/15`
                    : 'bg-[#E5E1CE]/55 dark:bg-[#2A2A26] text-[#66665E] dark:text-[#A3A399] group-hover:scale-105'
                }`}
              >
                <Icon className="w-4 h-4 stroke-[2.2]" />
              </span>

              {/* Mobile Compact Two-Line Label (guaranteed zero overflow even at 320px) */}
              <div className="relative z-10 sm:hidden flex flex-col items-center justify-center min-w-0 leading-tight">
                <span
                  className={`font-mono text-[9px] font-bold uppercase tracking-widest ${
                    isActive ? option.accentInk : 'opacity-70'
                  }`}
                >
                  {option.org}
                </span>
                <span className="font-heading text-[13px] font-extrabold tracking-tight whitespace-nowrap mt-0.5">
                  {option.shortTitle}
                </span>
              </div>

              {/* Tablet / Desktop Label + Meta */}
              <div className="relative z-10 hidden sm:flex flex-col min-w-0 flex-1">
                <span className="font-heading text-sm md:text-[15px] font-extrabold tracking-tight truncate leading-snug">
                  {option.title}
                </span>
                <span
                  className={`hidden md:block font-mono text-[11px] truncate leading-tight mt-0.5 tabular-nums ${
                    isActive
                      ? 'text-[#55554F] dark:text-[#C8C4B8]'
                      : 'text-[#78766D] dark:text-[#8E8C84]'
                  }`}
                >
                  {option.subtitle}
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
