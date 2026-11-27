import type {FooterNavColumnProps} from "./footer-nav-column.props";
import {UiButton} from "@/src/shared/ui";
import {useMediaQuery} from "@/src/shared/lib";

export const FooterNavColumn = ({title, links}: FooterNavColumnProps) => {

    const isMobile = useMediaQuery({maxWidth:991})
    const isSmallMobile = useMediaQuery({maxWidth:429})

    return (
        <div style={{minWidth: isSmallMobile ? 'auto' : isMobile ? 112 :  144, width: isMobile ? '33%' : '100%'}}>
            <h2
                className={`${isMobile ? 'fw-medium' : 'fw-bold'} ${isMobile ? 'fs-6' : 'fs-4'} mb-2 text-center`}
                style={{
                    borderBottom: "3px solid var(--gray-200)",
                    padding: isMobile ? '0px 0px 5px' : '10px 10px 7px',
                }}
            >
                {title}
            </h2>
            <ul style={{listStyle: 'none'}} className="d-flex flex-column text-center">
                {links.map((link, index) => (
                    <li key={index} style={{padding: isSmallMobile ? index ? '4px 0px' : '0px 0px 4px' : 10, letterSpacing: '-0.5%'}}>
                        <UiButton variant={'text'} as={'link'}
                            href={link.href}
                            className="text-decoration-none"
                            style={{color: "var(--gray-200)", fontSize: 'clamp(12px,2.75vw,16px)'}}
                        >
                            {link.label}
                        </UiButton>
                    </li>
                ))}
            </ul>
        </div>
    );
};
