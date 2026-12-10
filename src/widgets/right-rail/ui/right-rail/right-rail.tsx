'use client';

import {useRef} from 'react';
import type {RightRailProps} from './right-rail.props';
import styles from './right-rail.module.scss';
import {useSidebarState} from '@/src/shared/model';
import {useRightRailTarget} from '../../model';
import {usePlayerBarInset} from '../../lib';
import {clsx} from 'clsx';
import {useMediaQuery} from '@/src/shared/lib';
import {RightRailToggle} from '../right-rail-toggle';
import {MobileRightRail} from '../mobile-right-rail';

const BREAKPOINT = {maxWidth: 1550};

export const RightRail = ({
                              className = '',
                              style,
                              width = 400,
                          }: RightRailProps) => {
    const isCompact = useMediaQuery(BREAKPOINT);

    if (isCompact) {
        return <MobileRightRail className={className} style={style} width={width} />;
    }

    return <DesktopRightRail className={className} style={style} width={width} />;
};

const DesktopRightRail = ({
                              className = '',
                              style,
                              width = 400,
                          }: RightRailProps) => {
    const {isOpen, toggle} = useSidebarState();
    const {setNode} = useRightRailTarget();
    const railRef = useRef<HTMLElement>(null);

    usePlayerBarInset(railRef);

    return (
        <aside
            ref={railRef}
            className={clsx(
                styles['rail'],
                isOpen ? styles['rail-expanded'] : styles['rail-collapsed'],
                className,
            )}
            style={{
                width: isOpen ? width : 0,
                ...style,
            }}
        >
            <div className={clsx({
                [styles['action-wrapper-expanded']]: isOpen,
            }, styles['action-wrapper'])}>
                <RightRailToggle isOpen={isOpen} onToggle={toggle} />
            </div>

            <div className={styles['content']} style={{width}} ref={setNode}/>
        </aside>
    );
};
