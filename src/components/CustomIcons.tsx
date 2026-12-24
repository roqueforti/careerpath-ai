"use client";

import React from "react";
import {
  Bot,
  Briefcase,
  Compass,
  FileCheck,
  GraduationCap,
  Rocket,
  Target,
  User,
  UserCheck,
} from "lucide-react";

export function CuteStudentAvatar({
  className = "w-8 h-8",
  showBadge = true,
}: {
  className?: string;
  showBadge?: boolean;
}) {
  return (
    <div
      className={`relative inline-flex items-center justify-center rounded-xl bg-[#EFF6FF] border border-[#BFDBFE] text-[#0640E5] shrink-0 ${className}`}
    >
      <User className="h-[52%] w-[52%]" strokeWidth={1.75} aria-hidden="true" />
      {showBadge && (
        <span
          className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-[#047857] ring-2 ring-white"
          aria-hidden="true"
        />
      )}
    </div>
  );
}

export function CuteMentorAvatar({ className = "w-10 h-10" }: { className?: string }) {
  return (
    <div
      className={`inline-flex items-center justify-center rounded-xl bg-[#081C54] text-[#DBEAFE] shrink-0 ${className}`}
    >
      <UserCheck className="h-[52%] w-[52%]" strokeWidth={1.75} aria-hidden="true" />
    </div>
  );
}

export function CuteBotMascot({ className = "w-10 h-10" }: { className?: string }) {
  return (
    <div
      className={`inline-flex items-center justify-center rounded-xl bg-[#0640E5] text-white shrink-0 ${className}`}
    >
      <Bot className="h-[52%] w-[52%]" strokeWidth={1.75} aria-hidden="true" />
    </div>
  );
}

export function IconCoolRocket({ className = "w-4 h-4" }: { className?: string }) {
  return <Rocket className={className} strokeWidth={1.75} aria-hidden="true" />;
}

export function IconCoolCompass({ className = "w-4 h-4" }: { className?: string }) {
  return <Compass className={className} strokeWidth={1.75} aria-hidden="true" />;
}

export function IconCoolShip({ className = "w-4 h-4" }: { className?: string }) {
  return <GraduationCap className={className} strokeWidth={1.75} aria-hidden="true" />;
}

export function IconCoolPassport({ className = "w-4 h-4" }: { className?: string }) {
  return <FileCheck className={className} strokeWidth={1.75} aria-hidden="true" />;
}

export function IconCoolTarget({ className = "w-4 h-4" }: { className?: string }) {
  return <Target className={className} strokeWidth={1.75} aria-hidden="true" />;
}

export function IconCoolAI({ className = "w-4 h-4" }: { className?: string }) {
  return <Briefcase className={className} strokeWidth={1.75} aria-hidden="true" />;
}
