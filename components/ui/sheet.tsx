"use client";

// shadcn/ui の Sheet をもとに、デザインの「下から出るパネル」に合わせて調整したもの
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { cn } from "@/lib/utils";

export const Sheet = DialogPrimitive.Root;
export const SheetTrigger = DialogPrimitive.Trigger;
export const SheetClose = DialogPrimitive.Close;
export const SheetTitle = DialogPrimitive.Title;
export const SheetDescription = DialogPrimitive.Description;

type SheetContentProps = React.ComponentProps<typeof DialogPrimitive.Content>;

/** 画面の下から出るパネル。背景を押すか Esc で閉じる */
export function SheetContent({
  className,
  children,
  ...props
}: SheetContentProps) {
  return (
    <DialogPrimitive.Portal>
      <DialogPrimitive.Overlay className="animate-scrim-in fixed inset-0 z-40 bg-ink/50" />
      <DialogPrimitive.Content
        className={cn(
          "animate-sheet-up fixed inset-x-0 bottom-0 z-50 mx-auto flex max-h-[90dvh] w-full max-w-[480px] flex-col overflow-y-auto rounded-t-[22px] border-t-2 border-ink bg-paper focus:outline-none",
          className,
        )}
        {...props}
      >
        {children}
      </DialogPrimitive.Content>
    </DialogPrimitive.Portal>
  );
}
