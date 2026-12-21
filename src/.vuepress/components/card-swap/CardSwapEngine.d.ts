import type { MotionOptions, MotionController } from "./motion-runtime";

export interface CardSwapItem {
  title: string;
  src: string;
}

export interface CardSwapSelectRequest {
  index: number;
  nonce: number;
}

export type CardSwapOptions = MotionOptions & {
  cards?: CardSwapItem[];
  auto?: boolean;
  every?: number;
  onActiveChange?: (index: number) => void;
  selectRequest?: CardSwapSelectRequest;
};

export function mountCardSwap(
  target: HTMLElement,
  options?: CardSwapOptions,
): Omit<MotionController, "update"> & { update(options: CardSwapOptions): void };
