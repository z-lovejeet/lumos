import * as React from "react"
import { Button as ButtonPrimitive } from "@base-ui/react/button"
import { CircleNotch } from "@phosphor-icons/react/ssr"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

const buttonVariants = cva(
  "group/button inline-flex shrink-0 items-center justify-center rounded-full border border-transparent bg-clip-padding text-sm font-semibold whitespace-nowrap transition-all duration-200 outline-none select-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/40 active:not-aria-[haspopup]:translate-y-px active:not-aria-[haspopup]:scale-[0.985] disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default:
          "bg-primary text-primary-foreground clay-pill hover:bg-[color-mix(in_srgb,var(--primary)_90%,var(--foreground))]",
        outline:
          "rounded-xl border-border bg-card text-foreground shadow-xs hover:bg-muted/70 hover:border-primary/35 aria-expanded:bg-muted aria-expanded:text-foreground",
        secondary:
          "rounded-xl bg-secondary text-secondary-foreground border-border/60 hover:bg-[color-mix(in_srgb,var(--secondary)_92%,var(--foreground))] aria-expanded:bg-secondary",
        ghost:
          "rounded-xl text-foreground hover:bg-muted/80 aria-expanded:bg-muted",
        destructive:
          "rounded-xl bg-destructive/12 text-destructive border-destructive/25 hover:bg-destructive/20 focus-visible:border-destructive/40 focus-visible:ring-destructive/20",
        link: "text-primary underline-offset-4 hover:underline",
      },
      size: {
        default:
          "h-9 gap-1.5 px-4 has-data-[icon=inline-end]:pr-3 has-data-[icon=inline-start]:pl-3",
        xs: "h-6 gap-1 rounded-lg px-2 text-xs in-data-[slot=button-group]:rounded-lg has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 [&_svg:not([class*='size-'])]:size-3",
        sm: "h-8 gap-1.5 rounded-xl px-3 text-xs in-data-[slot=button-group]:rounded-lg has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2 [&_svg:not([class*='size-'])]:size-3.5",
        lg: "h-11 gap-2 px-6 text-sm has-data-[icon=inline-end]:pr-5 has-data-[icon=inline-start]:pl-5",
        icon: "size-9 rounded-xl",
        "icon-xs":
          "size-6 rounded-lg in-data-[slot=button-group]:rounded-lg [&_svg:not([class*='size-'])]:size-3",
        "icon-sm":
          "size-7 rounded-lg in-data-[slot=button-group]:rounded-lg",
        "icon-lg": "size-10 rounded-xl",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

export interface ButtonProps
  extends React.ComponentProps<typeof ButtonPrimitive> {
  variant?: VariantProps<typeof buttonVariants>["variant"];
  size?: VariantProps<typeof buttonVariants>["size"];
  isLoading?: boolean;
}

function Button({
  className,
  variant = "default",
  size = "default",
  isLoading,
  children,
  ...props
}: ButtonProps) {
  return (
    <ButtonPrimitive
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }), "relative overflow-hidden")}
      disabled={isLoading || props.disabled}
      {...props}
    >
      <span
        className={cn(
          "inline-flex items-center gap-1.5 transition-all duration-200",
          isLoading ? "opacity-0 -translate-y-4" : "opacity-100 translate-y-0"
        )}
      >
        {children}
      </span>
      {isLoading && (
        <span className="absolute inset-0 flex items-center justify-center">
          <CircleNotch className="size-4 animate-spin" />
        </span>
      )}
    </ButtonPrimitive>
  )
}

export { Button, buttonVariants }
