import type { ComponentProps } from "react";
import { Input } from "@/components/shadcn/input";

/** The browser's file chooser without its own button: open it with `ref.current.click()`. */
export function FilePicker({
  onPick,
  ...props
}: Omit<ComponentProps<typeof Input>, "type" | "onChange" | "className"> & { onPick: (file?: File) => void }) {
  return (
    <Input
      {...props}
      type="file"
      tabIndex={-1}
      className="hidden"
      onChange={(event) => {
        onPick(event.target.files?.[0]);
        // The same file can be chosen again.
        event.target.value = "";
      }}
    />
  );
}
