import { Check, X } from "lucide-react";
import { cn } from "@/lib/utils";

interface Props {
  password: string;
}

const requirements = [
  { label: "At least 8 characters", test: (p: string) => p.length >= 8 },
  { label: "At least 1 uppercase letter", test: (p: string) => /[A-Z]/.test(p) },
  { label: "At least 1 number", test: (p: string) => /[0-9]/.test(p) },
  { label: "At least 1 special character (optional)", test: (p: string) => /[^A-Za-z0-9]/.test(p), optional: true },
];

export function getPasswordStrength(password: string): {
  score: number;
  max: number;
  label: string;
  colorClass: string;
} {
  const met = requirements.filter((r) => r.test(password)).length;
  const optionalMet = requirements[3].test(password) ? 1 : 0;
  const score = met;
  const max = requirements.length;

  if (score >= 4) {
    return { score, max, label: "Strong", colorClass: "bg-emerald-500" };
  }
  if (score >= 3) {
    return { score, max, label: "Medium", colorClass: "bg-amber-500" };
  }
  return { score, max, label: "Weak", colorClass: "bg-red-500" };
}

export default function PasswordStrength({ password }: Props) {
  const strength = getPasswordStrength(password);
  const pct = Math.round((strength.score / strength.max) * 100);

  return (
    <div className="space-y-2 rounded-lg border border-border/60 bg-muted/40 p-3">
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-muted-foreground">Password strength</span>
        <span
          className={cn(
            "text-xs font-semibold",
            strength.label === "Strong" && "text-emerald-400",
            strength.label === "Medium" && "text-amber-400",
            strength.label === "Weak" && "text-red-400",
          )}
        >
          {strength.label}
        </span>
      </div>

      <div className="h-1.5 w-full overflow-hidden rounded-full bg-secondary">
        <div
          className={cn("h-full rounded-full transition-all duration-300", strength.colorClass)}
          style={{ width: `${pct}%` }}
        />
      </div>

      <ul className="space-y-1 pt-1">
        {requirements.map((req) => {
          const passed = req.test(password);
          return (
            <li key={req.label} className="flex items-center gap-2 text-xs">
              {passed ? (
                <Check className="h-3.5 w-3.5 text-emerald-400" />
              ) : (
                <X className="h-3.5 w-3.5 text-foreground/30" />
              )}
              <span
                className={cn(
                  passed ? "text-foreground/80" : "text-foreground/40",
                  req.optional && "italic",
                )}
              >
                {req.label}
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
