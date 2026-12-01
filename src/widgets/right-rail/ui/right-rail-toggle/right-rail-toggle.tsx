'use client';

import {clsx} from 'clsx';
import type {RightRailToggleProps} from './right-rail-toggle.props';
import {UiButton} from "@/src/shared/ui";

export const RightRailToggle = ({
                                    isOpen,
                                    onToggle,
                                    className,
                                }: RightRailToggleProps) => {
    return (
        <UiButton
                variant={'text'}
            className={clsx(className)}
            onClick={onToggle}
            aria-label={isOpen ? 'Hide aside bar' : 'Show aside bar'}
        >
            <svg
                style={{transform: isOpen ? 'rotate(-0deg)' : 'rotate(180deg)'}}
                width={24}
                height={24}
                viewBox="0 0 24 24"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
            >
                <path d="M1.5 4.5V19.5C1.5 19.8978 1.65804 20.2794 1.93934 20.5607C2.22064 20.842 2.60218 21 3 21H21C21.3978 21 21.7794 20.842 22.0607 20.5607C22.342 20.2794 22.5 19.8978 22.5 19.5V4.5C22.5 4.10218 22.342 3.72064 22.0607 3.43934C21.7794 3.15804 21.3978 3 21 3H3C2.60218 3 2.22064 3.15804 1.93934 3.43934C1.65804 3.72064 1.5 4.10218 1.5 4.5ZM16.5 4.5H21V19.5H16.5V4.5ZM3 4.5H15V19.5H3V12.75H10.6275L7.9425 15.4425L9 16.5L13.5 12L9 7.5L7.9425 8.5575L10.6275 11.25H3V4.5Z" fill="currentColor"/>
            </svg>
        </UiButton>
    );
};
