// بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ

import * as React from "react"
import { cn } from "@/lib/utils"

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string
  error?: string
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, label, error, type = "text", ...props }, ref) => {
    return (
      <div className="w-full">
        {label && <label className="block text-sm font-medium text-[#181F25] mb-2">{label}</label>}
        <input
          ref={ref}
          type={type}
          className={cn(
            "w-full h-[50px] px-4 bg-white border-2 border-[#E5E7EB] rounded-lg text-base text-[#181F25]",
            "focus:border-[#05B34D] focus:ring-2 focus:ring-[#E9FBF1] outline-none transition-all",
            "placeholder:text-[#9CA3AF]",
            error && "border-[#DC2626] focus:border-[#DC2626] focus:ring-[#FEE2E2]",
            className,
          )}
          {...props}
        />
        {error && <p className="mt-1 text-sm text-[#DC2626]">{error}</p>}
      </div>
    )
  },
)

Input.displayName = "Input"

// لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ
