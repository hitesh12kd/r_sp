"use client";

import * as React from "react";
import { motion, type HTMLMotionProps } from "framer-motion";
import { cn } from "@/lib/utils";

type ButtonVariant = "champagne" | "rose" | "glass" | "ghost";
type ButtonSize = "sm" | "md" | "lg";

interface ButtonProps extends Omit<HTMLMotionProps<"button">, "ref"> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
}

const variantClasses: Record<ButtonVariant, string> = {
  champagne:
    "bg-[linear-gradient(135deg,#e6cfa3_0%,#d4b27d_55%,#c59e6a_100%)] text-[#1a1026] shadow-[0_10px_32px_rgba(223,196,150,0.22),inset_0_1px_0_rgba(255,250,238,0.6)] hover:brightness-105 border border-[#f3e4c6]/45",
  rose:
    "bg-[linear-gradient(135deg,rgba(190,114,138,0.38)_0%,rgba(125,52,82,0.52)_100%)] text-[#f7f2ec] border border-[#d48ca0]/45 shadow-[0_12px_32px_rgba(165,86,112,0.22),inset_0_1px_0_rgba(255,255,255,0.12)] hover:border-[#e6aab9]/65 hover:brightness-110 backdrop-blur-md",
  glass:
    "bg-[#1c112d]/60 text-[#f7f2ec] border border-[#dfc496]/28 hover:border-[#dfc496]/55 hover:bg-[#24163a]/70 backdrop-blur-md shadow-[0_8px_24px_rgba(7,3,15,0.38)]",
  ghost:
    "bg-transparent text-[#d9cfc7] hover:text-[#f7f2ec] border border-transparent hover:bg-white/5",
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: "min-h-10 px-4 py-2 text-xs tracking-[0.14em] uppercase rounded-full",
  md: "min-h-12 px-6 py-3 text-sm tracking-[0.06em] rounded-full",
  lg: "min-h-[54px] px-8 py-3.5 text-sm sm:text-[15px] tracking-[0.05em] rounded-full",
};

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant = "champagne",
      size = "md",
      fullWidth = false,
      type = "button",
      disabled,
      children,
      ...props
    },
    ref
  ) => {
    return (
      <motion.button
        ref={ref}
        type={type}
        disabled={disabled}
        whileHover={disabled ? undefined : { y: -1 }}
        whileTap={disabled ? undefined : { scale: 0.98 }}
        transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
        className={cn(
          "inline-flex cursor-pointer select-none items-center justify-center gap-2 font-medium transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#dfc496]/70 focus-visible:ring-offset-2 focus-visible:ring-offset-[#110a1d] disabled:cursor-not-allowed disabled:opacity-55",
          variantClasses[variant],
          sizeClasses[size],
          fullWidth && "w-full",
          className
        )}
        {...props}
      >
        {children}
      </motion.button>
    );
  }
);

Button.displayName = "Button";
