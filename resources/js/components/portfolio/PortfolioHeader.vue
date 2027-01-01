<script setup lang="ts">
import { useEventListener, useResizeObserver } from '@vueuse/core';
import { Menu, X } from 'lucide-vue-next';
import { onBeforeUnmount, onMounted, ref } from 'vue';

const props = defineProps<{ project?: boolean }>();

const links = [
    { label: 'Approach', href: '#approach' },
    { label: 'Work', href: '#work' },
    { label: 'Principles', href: '#principles' },
    { label: 'Learning', href: '#learning' },
    { label: 'Contact', href: '#contact' },
];
const menuOpen = ref(false);
const menuButton = ref<HTMLButtonElement | null>(null);

const header = ref<HTMLElement | null>(null);
const content = ref<HTMLElement | null>(null);
const current = ref<string | null>(null);
let frame = 0;

function updateCurrentChapter() {
    frame = 0;
    if (!header.value || !content.value) return;

    const boundary = header.value.getBoundingClientRect().bottom + 16;
    let chapter: string | null = null;

    for (const link of links) {
        const section = document.getElementById(link.href.slice(1));
        if (section && section.getBoundingClientRect().top <= boundary) {
            chapter = link.href;
        }
    }

    // The final section can be shorter than the viewport, so its top cannot
    // always reach the header even when the visitor reaches the page end.
    if (
        window.scrollY > 0 &&
        window.scrollY + window.innerHeight >=
            document.documentElement.scrollHeight - 2
    ) {
        chapter = '#contact';
    }

    current.value = chapter;
}

function scheduleChapterUpdate() {
    if (!props.project && !frame)
        frame = requestAnimationFrame(updateCurrentChapter);
}

useEventListener('scroll', scheduleChapterUpdate, { passive: true });
useEventListener('resize', scheduleChapterUpdate, { passive: true });
useEventListener('hashchange', scheduleChapterUpdate);
useResizeObserver(content, scheduleChapterUpdate);
useResizeObserver(header, scheduleChapterUpdate);

onMounted(() => {
    content.value = document.getElementById('main');
    menuOpen.value = window.location.hash === '#main-navigation';
    scheduleChapterUpdate();
});
onBeforeUnmount(() => {
    if (frame) cancelAnimationFrame(frame);
});

function navigateToChapter(event: MouseEvent, href: string) {
    menuOpen.value = false;

    // Cross-page links and modified clicks retain native browser behavior.
    if (
        props.project ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
    )
        return;

    const section = document.getElementById(href.slice(1));
    if (!section) return;
    event.preventDefault();

    // A native smooth-scroll anchor can be interrupted when a sticky
    // accordion changes its content. Direct chapter navigation is one jump,
    // including repeat visits to an already-selected hash.
    if (window.location.hash !== href) {
        window.history.pushState(window.history.state, '', href);
    }
    section.focus({ preventScroll: true });
    section.scrollIntoView({ block: 'start', behavior: 'instant' });
    scheduleChapterUpdate();
}

function dismissMenu(event: KeyboardEvent) {
    if (!menuOpen.value) return;
    event.preventDefault();
    menuOpen.value = false;
    menuButton.value?.focus({ preventScroll: true });
}

function onHeaderFocusOut(event: FocusEvent) {
    const header = event.currentTarget;
    if (
        header instanceof HTMLElement &&
        event.relatedTarget instanceof Node &&
        !header.contains(event.relatedTarget)
    ) {
        menuOpen.value = false;
    }
}
</script>

<template>
    <header
        ref="header"
        class="site-header fixed inset-x-0 top-0 z-30 h-(--header-height) border-b border-white/5 bg-portfolio-ink"
        :class="{ 'menu-is-open': menuOpen }"
        @keydown.esc="dismissMenu"
        @focusout="onHeaderFocusOut"
    >
        <div
            class="shell flex h-full w-full items-center justify-between gap-[25px]"
        >
            <a
                :href="props.project ? '/' : '#home'"
                class="site-identity inline-flex min-h-11 items-center gap-[9px] text-[18px] leading-[1.1] font-medium tracking-[-0.045em] whitespace-nowrap nav:gap-3 nav:text-xl split:text-[clamp(18px,1.55vw,23px)]"
                aria-label="Jelle Stekelenburg, home"
                @click="navigateToChapter($event, '#home')"
            >
                <img
                    src="/img/branding/logo-inverse.svg"
                    alt=""
                    width="40"
                    height="29"
                    class="block h-auto w-[25px] shrink-0 nav:w-[30px]"
                />
                <span>Jelle Stekelenburg</span>
            </a>
            <a
                href="#main-navigation"
                class="static-menu-toggle hidden min-h-11 min-w-11 place-items-center p-2 text-portfolio-paper"
                aria-label="Open menu"
                aria-controls="main-navigation"
                ><Menu :size="25"
            /></a>
            <a
                href="#main"
                class="static-menu-close hidden min-h-11 min-w-11 place-items-center p-2 text-portfolio-paper"
                aria-label="Close menu"
                ><X :size="25"
            /></a>
            <button
                type="button"
                ref="menuButton"
                class="menu-toggle grid min-h-11 min-w-11 cursor-pointer place-items-center bg-transparent p-2 text-portfolio-paper min-[760px]:hidden"
                :aria-expanded="menuOpen"
                aria-controls="main-navigation"
                :aria-label="menuOpen ? 'Close menu' : 'Open menu'"
                @click="menuOpen = !menuOpen"
            >
                <X v-if="menuOpen" :size="25" /><Menu v-else :size="25" />
            </button>
            <nav
                id="main-navigation"
                aria-label="Main navigation"
                class="site-nav absolute inset-x-0 top-(--header-height) max-h-[calc(100dvh-var(--header-height))] flex-col items-stretch overflow-y-auto border-b border-portfolio-line bg-portfolio-ink pt-2 pb-[22px] min-[760px]:static min-[760px]:flex min-[760px]:max-h-none min-[760px]:flex-row min-[760px]:items-center min-[760px]:gap-5 min-[760px]:overflow-visible min-[760px]:border-0 min-[760px]:bg-transparent min-[760px]:p-0 split:gap-[clamp(24px,3.2vw,48px)]"
                :class="menuOpen ? 'is-open flex' : 'hidden'"
            >
                <a
                    v-for="link in links"
                    :key="link.href"
                    :href="props.project ? `/${link.href}` : link.href"
                    class="relative inline-flex min-h-11 items-center gap-2 border-b border-portfolio-line px-(--gutter) py-[15px] text-[17px] text-portfolio-secondary transition-colors duration-200 hover:text-portfolio-accent aria-[current=location]:text-portfolio-paper min-[760px]:border-0 min-[760px]:px-0 min-[760px]:py-0 min-[760px]:text-[13px] split:text-sm"
                    :aria-current="
                        (
                            props.project
                                ? link.href === '#work'
                                : current === link.href
                        )
                            ? 'location'
                            : undefined
                    "
                    @click="navigateToChapter($event, link.href)"
                >
                    {{ link.label }}
                    <span
                        aria-hidden="true"
                        class="chapter-pixel absolute top-1/2 right-(--gutter) size-[6px] -translate-y-1/2 bg-portfolio-accent transition-[opacity,scale] duration-200 motion-reduce:transition-none min-[760px]:top-auto min-[760px]:right-auto min-[760px]:bottom-1 min-[760px]:left-1/2 min-[760px]:-translate-x-1/2 min-[760px]:translate-y-0"
                        :class="
                            (
                                props.project
                                    ? link.href === '#work'
                                    : current === link.href
                            )
                                ? 'scale-100 opacity-100'
                                : 'scale-50 opacity-0'
                        "
                    />
                </a>
            </nav>
        </div>
    </header>
</template>
