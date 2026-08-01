import { useSyncExternalStore } from "react";

let isGameStarted = false;
const listeners = new Set<() => void>();

export function setIsGameStarted(bool: boolean) {
    isGameStarted = bool;
    console.log("Game started > " + isGameStarted);
    listeners.forEach(l => l());
}

export function useIsGameStarted() {
    console.log("Game started called");
    return useSyncExternalStore(
        (callback) => {
            listeners.add(callback);
            return () => listeners.delete(callback);
        },
        () => isGameStarted
    );
}