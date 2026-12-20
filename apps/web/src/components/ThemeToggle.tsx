"use client";

import { useTheme } from "@/components/ThemeProvider";
import type { ThemePreference } from "@/lib/theme";

const OPTIONS: { value: ThemePreference; label: string; icon: string }[] = [
  { value: "light",  label: "Light theme",  icon: "☀" },
  { value: "system", label: "System theme", icon: "⊙" },
  { value: "dark",   label: "Dark theme",   icon: "☽" },
];

export default function ThemeToggle() {
  const { preference, setPreference } = useTheme();

  return (
    <div aria-label="Theme preference" className="theme-toggle" role="group">
      {OPTIONS.map((opt) => (
        <button
          aria-label={opt.label}
          aria-pressed={preference === opt.value}
          className={`theme-btn${preference === opt.value ? " theme-btn--active" : ""}`}
          key={opt.value}
          onClick={() => setPreference(opt.value)}
          title={opt.label}
          type="button"
        >
          <span aria-hidden="true">{opt.icon}</span>
        </button>
      ))}
    </div>
  );
}
