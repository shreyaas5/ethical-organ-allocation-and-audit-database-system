import { cn } from "@/lib/utils";

type Variant = "success" | "destructive" | "warning" | "info" | "muted";

const variants: Record<Variant, string> = {
  success: "bg-success/15 text-success border-success/30",
  destructive: "bg-destructive/15 text-destructive border-destructive/30",
  warning: "bg-warning/15 text-warning border-warning/30",
  info: "bg-accent/15 text-accent border-accent/30",
  muted: "bg-muted text-muted-foreground border-border",
};

export function StatusBadge({ variant = "muted", children, className }: { variant?: Variant; children: React.ReactNode; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium",
        variants[variant],
        className
      )}
    >
      <span className={cn("h-1.5 w-1.5 rounded-full", {
        "bg-success": variant === "success",
        "bg-destructive": variant === "destructive",
        "bg-warning": variant === "warning",
        "bg-accent": variant === "info",
        "bg-muted-foreground": variant === "muted",
      })} />
      {children}
    </span>
  );
}
