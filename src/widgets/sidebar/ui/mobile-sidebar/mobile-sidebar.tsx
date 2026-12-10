'use client'
import type {MobileSidebarProps} from "./mobile-sidebar.props";
import {Logo, UiButton} from "@/src/shared/ui";
import {Cross2Icon, TextAlignJustifyIcon} from "@radix-ui/react-icons";
import * as Dialog from "@radix-ui/react-dialog";
import styles from "./mobile-sidebar.module.scss";
import {SidebarContent, useSidebarNavigation} from "@/src/widgets/sidebar";
import {useMobileNavState} from "@/src/shared/model";

export const MobileSidebar = ({}: MobileSidebarProps) => {

    const {isOpen, open, close} = useMobileNavState();
    const navigationItems = useSidebarNavigation()

    return (
        <Dialog.Root open={isOpen} onOpenChange={(next) => next ? open() : close()}>
            <Dialog.Trigger asChild>
                <UiButton variant={'outline-primary'}
                          type="button"
                          className={`btn btn-link flex-shrink-0 d-lg-none me-3 z-3`}
                          aria-label="Открыть меню"
                >
                    <TextAlignJustifyIcon width={42} height={38}/>
                </UiButton>
            </Dialog.Trigger>

            <Dialog.Portal>
                <Dialog.Overlay className={styles.overlay}/>

                <Dialog.Content className={styles.content}>
                    <div
                        className={`d-flex align-items-center justify-content-between px-3 py-2 border border-bottom-secondary border-bottom-1`}>
                        <Dialog.Title asChild onClick={close}>
                            <Logo className={'fw-bold'} title={'Sonora'} />
                        </Dialog.Title>

                        <Dialog.Close asChild>
                            <button
                                type="button"
                                style={{lineHeight:0}}
                                className={`border-0 d-flex align-items-start bg-transparent fs-2 p-1`}
                                aria-label="Закрыть меню"
                            >
                                <Cross2Icon width={26} height={26} />
                            </button>
                        </Dialog.Close>
                    </div>

                    <div className={`flex-1 overflow-y-auto px-3 py-2`}>
                        <SidebarContent
                            logo={""}
                            navigationItems={navigationItems}
                            onNavigate={close}
                        />
                    </div>
                </Dialog.Content>
            </Dialog.Portal>
        </Dialog.Root>
    );

};
