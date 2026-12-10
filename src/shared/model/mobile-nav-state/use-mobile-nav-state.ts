'use client';

import {useSyncExternalStore} from "react";

// Global mobile navigation drawer state. Lives in shared/model so both the
// sidebar widget and the fullscreen player can control the same drawer.
const listeners = new Set<() => void>();

let isOpen = false;

const subscribe = (listener: () => void) => {
    listeners.add(listener);
    return () => { listeners.delete(listener); };
};

const getSnapshot = () => isOpen;
const getServerSnapshot = () => false;

const write = (next: boolean) => {
    if (isOpen === next) return;
    isOpen = next;
    listeners.forEach((listener) => listener());
};

const open = () => write(true);
const close = () => write(false);
const toggle = () => write(!isOpen);

export const useMobileNavState = () => ({
    isOpen: useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot),
    open,
    close,
    toggle,
});
