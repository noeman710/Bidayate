import { localBackend } from "./local";
import type { Backend } from "./types";

/** The one place that chooses the backend. Point this at your own implementation of `Backend`. */
export const backend: Backend = localBackend;
