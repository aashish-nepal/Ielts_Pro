import { LocalStorageProvider } from "./local-provider";
import type { StorageProvider } from "./types";

export const storageProvider: StorageProvider = new LocalStorageProvider();

export type { StorageProvider } from "./types";
