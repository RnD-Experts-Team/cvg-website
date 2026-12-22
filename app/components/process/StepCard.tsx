import React from "react";

interface StepCardProps {
  stepId: number;
  title: string;
  description: string;
}

const StepCard: React.FC<StepCardProps> = ({ stepId, title, description }) => {
  return (
    <div className="bg-[#F68620]/90 backdrop-blur-sm rounded-[14px] py-8 px-6 sm:px-8 flex flex-col items-center text-center w-full h-full hover:-translate-y-2 transition-transform duration-300">
      <span className="text-white font-extrabold text-3xl sm:text-4xl mb-3">{String(stepId).padStart(2, "0")}</span>
      <h3 className="text-white font-semibold text-lg sm:text-xl mb-3 text-balance">{title}</h3>
      {/* Full description, never truncated: the card grows with the text */}
      <p className="text-white/95 text-sm sm:text-base leading-relaxed whitespace-pre-line break-words">{description}</p>
    </div>
  );
};

/* ─── Skeleton matching the step card layout ──────────────────────────── */

export const StepCardSkeleton: React.FC = () => (
  <div className="bg-[#F68620]/30 backdrop-blur-sm rounded-[10px] py-7 px-4 flex flex-col items-center text-center w-full min-h-[220px] sm:min-h-[279px] process-card">
    <div className="h-10 w-12 bg-white/20 rounded animate-pulse mb-3" />
    <div className="h-5 w-3/4 bg-white/20 rounded animate-pulse mb-2" />
    <div className="h-4 w-full bg-white/15 rounded animate-pulse" />
    <div className="h-4 w-5/6 bg-white/15 rounded animate-pulse mt-1" />
  </div>
);

export default StepCard;
