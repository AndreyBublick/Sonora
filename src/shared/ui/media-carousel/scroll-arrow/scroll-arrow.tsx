import {ChevronLeftIcon, ChevronRightIcon} from "@radix-ui/react-icons";
import {ScrollArrowProps} from "@/src/shared/ui/media-carousel/scroll-arrow/scroll-arrow.props";

export const ScrollArrow = ({ direction, disabled, onClick, className = '', size = 40 }: ScrollArrowProps) => {

    const iconSize = Math.round(size * 0.5)

    const commonPropsIcons = {
        width:iconSize,
        height:iconSize
    }

   return <button
        type="button"
        className={`d-flex flex-shrink-0 justify-content-center align-items-center rounded-1 ${className}`}
        onClick={onClick}
        disabled={disabled}
        aria-label={direction === "left" ? "Previous" : "Next"}
        style={{
            width: size,
            height: size,
            border: "none",
            cursor: disabled ? "not-allowed" : "pointer",
            opacity: disabled ? 0.3 : 1,
            background:'var(--gray-700)'
        }}
    >
        {direction === "left" ? <ChevronLeftIcon {...commonPropsIcons} /> : <ChevronRightIcon {...commonPropsIcons} />}
    </button>
};