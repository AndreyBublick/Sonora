'use client';

import {useEffect, useLayoutEffect} from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import {clsx} from 'clsx';
import type {RightRailProps} from '../right-rail/right-rail.props';
import styles from './mobile-right-rail.module.scss';
import {useSidebarState} from '@/src/shared/model';
import {useRightRailTarget} from '../../model/right-rail-context';
import {RightRailToggle} from '../right-rail-toggle';

const useIsomorphicLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

export const MobileRightRail = ({
                                    className = '',
                                    style,
                                    width = 400,
                                }: RightRailProps) => {
    const {isOpen, toggle, open, close} = useSidebarState();
    const {setNode} = useRightRailTarget();

    useIsomorphicLayoutEffect(() => {
        close();
    }, [close]);

    return (
        <Dialog.Root open={isOpen} onOpenChange={(next) => (next ? open() : close())}>
            <Dialog.Portal>
                <Dialog.Overlay className={styles['overlay']}/>

                <Dialog.Content
                    aria-describedby={undefined}
                    className={clsx(styles['panel'], className)}
                    style={style}
                >
                    <Dialog.Title className={'visually-hidden'}>Right rail</Dialog.Title>

                    <div className={clsx({
                        [styles['action-wrapper-expanded']]: isOpen,
                    }, styles['action-wrapper'])}>
                        <RightRailToggle isOpen={isOpen} onToggle={toggle}/>
                    </div>

                    <div className={styles['content']} style={{maxWidth: width}} ref={setNode}/>
                </Dialog.Content>
            </Dialog.Portal>
        </Dialog.Root>
    );
};
