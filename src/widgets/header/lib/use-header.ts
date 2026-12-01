import {type RefObject, useEffect, useState} from "react";

const TOUCH_ENTER = 8;
const TOUCH_LEAVE = 2;

export const useHeader = (headerRef?: RefObject<HTMLElement | null>) => {

   const [isScrolled, setIsScrolled] = useState(false);

   useEffect(() => {
        let isTouchInput = false;

        const onTouchInput = () => { isTouchInput = true; };
        const onMouseInput = () => { isTouchInput = false; };

        const onScroll = () => {
            const y = window.scrollY;

            if (isTouchInput) {
                setIsScrolled(prev => (prev ? y > TOUCH_LEAVE : y >= TOUCH_ENTER));
                return;
            }

            const header = headerRef?.current;
            if (!header) return;
            setIsScrolled(header.getBoundingClientRect().top <= 5);
        };

        window.addEventListener("scroll", onScroll, { passive: true });
        window.addEventListener("touchstart", onTouchInput, { passive: true });
        window.addEventListener("wheel", onMouseInput, { passive: true });

        onScroll();
        return () => {
            window.removeEventListener("scroll", onScroll);
            window.removeEventListener("touchstart", onTouchInput);
            window.removeEventListener("wheel", onMouseInput);
        };
    }, [headerRef]);

   return  {isScrolled}
};
