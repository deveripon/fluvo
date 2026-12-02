"use client";

import { useEffect } from "react";
import { useVocab } from "./vocab-store";

/**
 * Loads what this phone saved after the first paint, so the prebuilt page and the first client
 * render match exactly. Only Fluvoc's own store is loaded: PLUS-MCQ's stores, their demo data and
 * the server session sync are no longer part of the app (Ripon, 2 Dec 2026: make it super fast,
 * offline first), so nothing here waits on the network.
 */
export function StoreHydrator() {
  useEffect(() => {
    void useVocab.persist.rehydrate();
  }, []);
  return null;
}
