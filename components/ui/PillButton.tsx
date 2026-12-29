import { forwardRef } from "react";

type Variant = "primary" | "secondary" | "ghost";

const variants: Record<Variant, string> = {
  primary: "bg-accent text-white hover:bg-accent/90",
  secondary: "bg-elevated text-text border-[0.5px] border-border hover:border-accent-border",
  ghost: "text-text-secondary hover:text-text hover:bg-elevated",
};

const PillButton = forwardRef<HTMLButtonElement, React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant }>(
  ({ variant = "secondary", className = "", children, ...props }, ref) => {
    return (
      <button
        ref={ref}
        className={`inline-flex items-center justify-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-35 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${variants[variant]} ${className}`}
        {...props}
      >
        {children}
      </button>
    );
  }
);
PillButton.displayName = "PillButton";

export default PillButton;
