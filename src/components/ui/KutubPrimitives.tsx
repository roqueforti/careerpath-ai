"use client";

import React from "react";
import Link from "next/link";
import { ChevronRight, HelpCircle, Info } from "lucide-react";

type ButtonVariant = "primary" | "secondary" | "outline" | "ghost" | "danger";
type ButtonSize = "sm" | "md" | "lg";

export function Button({
  variant = "primary",
  size = "md",
  className = "",
  loading = false,
  disabled,
  children,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
}) {
  const variants: Record<ButtonVariant, string> = {
    primary:
      "bg-[#2563EB] hover:bg-[#1E40AF] text-white border border-transparent shadow-xs",
    secondary:
      "bg-[#EFF6FF] hover:bg-[#DBEAFE] text-[#1E40AF] border border-[#BFDBFE]",
    outline:
      "bg-white hover:bg-[#F8FAFC] text-[#172033] border border-[#E2E8F0]",
    ghost:
      "bg-transparent hover:bg-[#F1F5F9] text-[#64748B] hover:text-[#172033] border border-transparent",
    danger:
      "bg-[#DC2626] hover:bg-[#B91C1C] text-white border border-transparent shadow-xs",
  };
  const sizes: Record<ButtonSize, string> = {
    sm: "h-9 px-3.5 text-xs rounded-lg gap-1.5",
    md: "h-10 px-4 text-sm rounded-xl gap-2",
    lg: "h-11 px-6 text-sm rounded-xl gap-2",
  };

  return (
    <button
      disabled={disabled || loading}
      className={`inline-flex items-center justify-center font-semibold transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${variants[variant]} ${sizes[size]} ${className}`}
      {...props}
    >
      {loading && (
        <span
          className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-current border-t-transparent"
          aria-hidden="true"
        />
      )}
      {children}
    </button>
  );
}

export function Card({
  surface = "white",
  padding = "md",
  className = "",
  children,
  ...props
}: React.HTMLAttributes<HTMLDivElement> & {
  surface?: "white" | "secondary" | "subtle";
  padding?: "none" | "sm" | "md" | "lg";
}) {
  const surfaces = {
    white: "bg-white border border-[#DCE7F7] shadow-[0_8px_24px_-10px_rgba(37,99,235,0.1)]",
    secondary: "bg-[#EFF6FF] border border-[#DBEAFE]",
    subtle: "bg-[#F4F8FF] border border-[#E2E8F0]",
  };
  const paddings = {
    none: "",
    sm: "p-4",
    md: "p-5 sm:p-6",
    lg: "p-6 sm:p-8",
  };
  return (
    <div
      className={`rounded-2xl ${surfaces[surface]} ${paddings[padding]} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}

type BadgeTone = "neutral" | "primary" | "navy" | "success" | "warning" | "danger";

export function Badge({
  tone = "neutral",
  className = "",
  children,
}: {
  tone?: BadgeTone;
  className?: string;
  children: React.ReactNode;
}) {
  const tones: Record<BadgeTone, string> = {
    neutral: "bg-[#F1F5F9] text-[#475569] border-[#E2E8F0]",
    primary: "bg-[#EFF6FF] text-[#1E40AF] border-[#BFDBFE]",
    navy: "bg-[#172554] text-white border-[#172554]",
    success: "bg-[#CCFBF1]/70 text-[#0F766E] border-[#99F6E4]",
    warning: "bg-[#FEF3C7]/80 text-[#B45309] border-[#FDE68A]",
    danger: "bg-[#FEE2E2] text-[#B91C1C] border-[#FECACA]",
  };

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold leading-tight ${tones[tone]} ${className}`}
    >
      {children}
    </span>
  );
}

export function ProgressBar({
  value,
  max = 100,
  tone = "primary",
  size = "md",
  showLabel = false,
  className = "",
}: {
  value: number;
  max?: number;
  tone?: "primary" | "success" | "warning";
  size?: "sm" | "md";
  showLabel?: boolean;
  className?: string;
}) {
  const pct = Math.min(100, Math.max(0, max > 0 ? Math.round((value / max) * 100) : 0));
  const barColors = {
    primary: "bg-[#2563EB]",
    success: "bg-[#0D9488]",
    warning: "bg-[#D97706]",
  };
  const heights = {
    sm: "h-1.5",
    md: "h-2.5",
  };

  return (
    <div className={`space-y-1.5 ${className}`}>
      {showLabel && (
        <div className="flex items-center justify-between text-xs">
          <span className="font-medium text-[#64748B]">Progres</span>
          <span className="font-mono font-semibold text-[#172033] tabular-nums">{pct}%</span>
        </div>
      )}
      <div className={`w-full overflow-hidden rounded-full bg-[#E2E8F0] ${heights[size]}`}>
        <div
          className={`h-full rounded-full transition-[width] duration-500 ${barColors[tone]}`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}

export const fieldBaseClass =
  "w-full min-h-[42px] rounded-xl border border-[#E2E8F0] bg-white px-3.5 py-2.5 text-sm text-[#172033] placeholder:text-[#94A3B8] transition-colors focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/15 focus:outline-none disabled:bg-[#F8FAFC] disabled:text-[#64748B]";

export function Breadcrumb({
  items,
  className = "",
}: {
  items: Array<{ label: string; href?: string }>;
  className?: string;
}) {
  return (
    <nav aria-label="Breadcrumb" className={`flex items-center flex-wrap gap-1.5 text-xs text-[#64748B] ${className}`}>
      {items.map((item, idx) => {
        const last = idx === items.length - 1;
        return (
          <React.Fragment key={`${item.label}-${idx}`}>
            {idx > 0 && <ChevronRight className="h-3.5 w-3.5 text-[#94A3B8]" aria-hidden="true" />}
            {item.href && !last ? (
              <Link href={item.href} className="hover:text-[#2563EB] font-medium transition-colors">
                {item.label}
              </Link>
            ) : (
              <span className={last ? "font-semibold text-[#172033]" : ""}>{item.label}</span>
            )}
          </React.Fragment>
        );
      })}
    </nav>
  );
}

export function PageHeader({
  breadcrumb,
  badge,
  title,
  description,
  actions,
  className = "",
}: {
  breadcrumb?: Array<{ label: string; href?: string }>;
  badge?: React.ReactNode;
  title: string;
  description?: string;
  actions?: React.ReactNode;
  className?: string;
}) {
  return (
    <header className={`space-y-3 ${className}`}>
      {breadcrumb && breadcrumb.length > 0 && <Breadcrumb items={breadcrumb} />}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1.5 max-w-3xl">
          {badge && <div className="pb-0.5">{badge}</div>}
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#172033]">
            {title}
          </h1>
          {description && (
            <p className="text-sm text-[#64748B] leading-relaxed">{description}</p>
          )}
        </div>
        {actions && <div className="flex flex-wrap items-center gap-2.5 shrink-0">{actions}</div>}
      </div>
    </header>
  );
}

export function Tabs({
  items,
  activeId,
  onChange,
  className = "",
}: {
  items: Array<{ id: string; label: string; count?: number; icon?: React.ReactNode }>;
  activeId: string;
  onChange: (id: string) => void;
  className?: string;
}) {
  return (
    <div
      role="tablist"
      className={`inline-flex flex-wrap items-center gap-1 rounded-xl border border-[#E2E8F0] bg-[#F1F5F9] p-1 ${className}`}
    >
      {items.map((item) => {
        const active = item.id === activeId;
        return (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(item.id)}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
              active
                ? "bg-white text-[#172033] shadow-xs"
                : "text-[#64748B] hover:text-[#172033]"
            }`}
          >
            {item.icon}
            <span>{item.label}</span>
            {typeof item.count === "number" && (
              <span
                className={`rounded-full px-1.5 py-0.5 text-[11px] font-mono ${
                  active ? "bg-[#EFF6FF] text-[#2563EB]" : "bg-[#E2E8F0] text-[#64748B]"
                }`}
              >
                {item.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

export function Tooltip({
  content,
  children,
}: {
  content: string;
  children?: React.ReactNode;
}) {
  return (
    <span className="relative group inline-flex items-center">
      {children ?? (
        <button
          type="button"
          aria-label={content}
          className="text-[#64748B] hover:text-[#2563EB] cursor-help"
        >
          <HelpCircle className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      )}
      <span
        role="tooltip"
        className="pointer-events-none opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 transition-opacity absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-56 rounded-lg bg-[#172554] px-3 py-2 text-[11px] font-medium text-white shadow-lg z-40 leading-relaxed"
      >
        {content}
      </span>
    </span>
  );
}

export function EducationalCallout({
  title,
  description,
  className = "",
}: {
  title: string;
  description: string;
  className?: string;
}) {
  return (
    <div
      className={`rounded-2xl border border-[#DBEAFE] bg-[#EFF6FF] px-4 py-3.5 flex items-start gap-3 ${className}`}
    >
      <div className="h-8 w-8 rounded-lg bg-white border border-[#DBEAFE] text-[#2563EB] flex items-center justify-center shrink-0 mt-0.5">
        <Info className="h-4 w-4" aria-hidden="true" />
      </div>
      <div className="space-y-0.5">
        <div className="text-xs font-bold text-[#172554]">{title}</div>
        <p className="text-xs text-[#475569] leading-relaxed">{description}</p>
      </div>
    </div>
  );
}

export function EmptyState({
  icon,
  title,
  description,
  action,
  className = "",
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
  action?: React.ReactNode;
  className?: string;
}) {
  return (
    <Card className={`text-center py-12 px-6 space-y-3 ${className}`}>
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#EFF6FF] text-[#2563EB] border border-[#DBEAFE]">
        {icon}
      </div>
      <div className="space-y-1 max-w-md mx-auto">
        <h3 className="text-base font-bold text-[#172033]">{title}</h3>
        <p className="text-xs sm:text-sm text-[#64748B] leading-relaxed">{description}</p>
      </div>
      {action && <div className="pt-2 flex justify-center">{action}</div>}
    </Card>
  );
}
