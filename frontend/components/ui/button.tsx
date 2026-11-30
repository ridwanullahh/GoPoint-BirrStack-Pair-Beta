// بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ

import * as React from "react"
import { cn } from "@/lib/utils"

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "outline" | "ghost" | "danger"
  size?: "sm" | "md" | "lg"
  loading?: boolean
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "primary", size = "md", loading, disabled, children, ...props }, ref) => {
    const baseStyles =
      "inline-flex items-center justify-center rounded-lg font-semibold transition-all active:scale-95 disabled:opacity-50 disabled:pointer-events-none"

    const variants = {
      primary: "bg-[#05B34D] text-white hover:bg-[#04A043] shadow-sm",
      secondary: "bg-white text-[#05B34D] border-2 border-[#05B34D] hover:bg-[#E9FBF1]",
      outline: "bg-transparent text-[#181F25] border-2 border-[#E5E7EB] hover:bg-[#F3F4F6]",
      ghost: "bg-transparent text-[#181F25] hover:bg-[#F3F4F6]",
      danger: "bg-[#DC2626] text-white hover:bg-[#B91C1C] shadow-sm",
    }

    const sizes = {
      sm: "h-[44px] px-4 text-sm",
      md: "h-[50px] px-6 text-base",
      lg: "h-[60px] px-8 text-lg",
    }

    return (
      <button
        ref={ref}
        className={cn(baseStyles, variants[variant], sizes[size], className)}
        disabled={disabled || loading}
        {...props}
      >
        {loading ? (
          <>
            <div className="w-5 h-5 border-2 border-current border-t-transparent rounded-full animate-spin mr-2" />
            Loading...
          </>
        ) : (
          children
        )}
      </button>
    )
  },
)

Button.displayName = "Button"

// لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ
