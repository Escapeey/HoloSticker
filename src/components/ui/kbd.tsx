import { cn } from "@/lib/utils"

function Kbd({ className, ...props }: React.ComponentProps<"kbd">) {
  return (
    <kbd
      data-slot="kbd"
      className={cn(
        "pointer-events-none inline-flex h-5 min-w-5 items-center justify-center rounded-md bg-background neu-surface px-1 font-sans text-[11px] font-medium text-muted-foreground shadow-neu-raised-sm select-none",
        className,
      )}
      {...props}
    />
  )
}

export { Kbd }
