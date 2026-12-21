import type { MotionOptions, MotionController } from "./motion-runtime";

export interface StackedMetadataPill {
  kind: "date" | "category" | "tag";
  label: string;
  fullText?: string;
}

export interface StackedMetadataRowItem {
  title: string;
  path: string;
  href?: string;
  pills: StackedMetadataPill[];
  sticky?: boolean;
  isEncrypted?: boolean;
  ariaLabel?: string;
}

export type StackedMetadataOptions = MotionOptions & {
  heading?: string;
  items?: StackedMetadataRowItem[];
  theme?: "light" | "dark";
  expanded?: number;
  onExpandChange?: (index: number) => void;
  onNavigate?: (path: string, event: MouseEvent) => void;
};

export function mountStackedMetadata(
  target: HTMLElement,
  options?: StackedMetadataOptions,
): Omit<MotionController, "update"> & { update(options: StackedMetadataOptions): void };
