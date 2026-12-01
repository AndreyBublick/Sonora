'use client';

import {useSyncExternalStore} from 'react';
import {ClientOnlyBoundaryProps} from "./client-only-boundary.props";


const subscribe = () => () => {};

const getSnapshot = () => true;

const getServerSnapshot = () => false;

export const ClientOnlyBoundary = ({
                                       children,
                                       fallback = null,
                                   }: ClientOnlyBoundaryProps) => {
    const isClient = useSyncExternalStore(
        subscribe,
        getSnapshot,
        getServerSnapshot
    );

    if (!isClient) {
        return <>{fallback}</>;
    }

    return <>{children}</>;
};