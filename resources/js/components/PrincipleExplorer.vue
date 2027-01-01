<script setup lang="ts">
import {
    useEventListener,
    useMediaQuery,
    useResizeObserver,
} from '@vueuse/core';
import { AnimatePresence, motion, useReducedMotion } from 'motion-v';
import { computed, onMounted, onBeforeUnmount, ref, watch } from 'vue';
import ArchitectureDiagram from '@/components/ArchitectureDiagram.vue';

type Principle = {
    number: string;
    title: string;
    text: string;
    keywords: string;
    label: string;
};
const props = defineProps<{ principles: Principle[] }>();
const stage = ref<HTMLElement | null>(null);
const sticky = ref<HTMLElement | null>(null);
const active = ref(0);
const wide = useMediaQuery('(min-width: 1040px) and (min-height: 700px)');
const reduce = useReducedMotion();
const mounted = ref(false);
const pinned = computed(() => mounted.value && wide.value && !reduce.value);
let frame = 0;

function scrollTrack() {
    if (!stage.value || !sticky.value) return null;

    const header =
        document.querySelector('.site-header')?.getBoundingClientRect()
            .bottom ?? 0;
    const rect = stage.value.getBoundingClientRect();

    return {
        start: window.scrollY + rect.top - header,
        distance: Math.max(
            1,
            rect.height - sticky.value.getBoundingClientRect().height,
        ),
    };
}

function updateActive() {
    frame = 0;
    if (!pinned.value || !props.principles.length) return;
    const track = scrollTrack();
    if (!track) return;

    const progress = (window.scrollY - track.start) / track.distance;
    active.value = Math.max(
        0,
        Math.min(
            props.principles.length - 1,
            Math.floor(progress * props.principles.length),
        ),
    );
}

function scheduleUpdate() {
    if (typeof window !== 'undefined' && !frame)
        frame = requestAnimationFrame(updateActive);
}

function choose(index: number) {
    const track = scrollTrack();
    if (!track) return;

    // Buttons and scroll share one state; choosing a principle moves to its
    // chapter rather than overriding the current location.
    window.scrollTo({
        top:
            track.start +
            track.distance * ((index + 0.5) / props.principles.length),
        behavior: 'instant',
    });
}

useEventListener('scroll', scheduleUpdate, { passive: true });
useEventListener('resize', scheduleUpdate, { passive: true });
useResizeObserver(stage, scheduleUpdate);
watch(pinned, scheduleUpdate, { flush: 'post' });
onMounted(() => {
    mounted.value = true;
    scheduleUpdate();
});
onBeforeUnmount(() => {
    if (frame) cancelAnimationFrame(frame);
});
</script>

<template>
    <section
        ref="stage"
        class="principle-stage relative"
        :class="{ 'principle-stage--scroll content-frame': pinned }"
        :data-active="pinned ? active : undefined"
        aria-label="Engineering principles"
    >
        <div
            v-if="pinned"
            ref="sticky"
            class="principle-sticky grid items-center gap-12 split:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]"
        >
            <ArchitectureDiagram :active="active" />
            <div class="principle-list flex min-w-0 flex-col justify-center">
                <div
                    class="principle-list-frame flex flex-col border-x border-portfolio-line"
                >
                    <div
                        v-for="(principle, index) in principles"
                        :key="principle.number"
                        :class="[
                            'principle-entry group border-b border-portfolio-line transition-colors duration-250 first:border-t',
                            {
                                'is-active -mt-px border-y border-[#66851e] first:mt-0':
                                    active === index,
                            },
                        ]"
                    >
                        <h3>
                            <button
                                :id="`principle-button-${index}`"
                                type="button"
                                class="principle-toggle flex min-h-16 w-full cursor-pointer items-center justify-between gap-5 bg-transparent px-4 py-5 text-left text-[22px] leading-[1.24] tracking-[-0.03em] text-[#7f8580] transition-colors duration-250 hover:bg-[#0d1108] hover:text-portfolio-paper aria-expanded:bg-[#0d1108] aria-expanded:text-portfolio-paper nav:min-h-[75px] nav:py-6 nav:text-[clamp(20px,2vw,27px)]"
                                :aria-expanded="active === index"
                                :aria-controls="`principle-panel-${index}`"
                                @click="choose(index)"
                            >
                                <span>{{ principle.title }}</span>
                                <span
                                    class="principle-indicator font-grotesk text-xl text-[#7c826f] group-[.is-active]:text-portfolio-accent"
                                    aria-hidden="true"
                                    >{{ active === index ? '−' : '+' }}</span
                                >
                            </button>
                        </h3>
                        <AnimatePresence :initial="false">
                            <motion.div
                                v-if="active === index"
                                :id="`principle-panel-${index}`"
                                role="region"
                                :aria-labelledby="`principle-button-${index}`"
                                class="principle-panel overflow-hidden border-t border-[#39491b]"
                                :initial="{ opacity: 0, height: 0 }"
                                :animate="{ opacity: 1, height: 'auto' }"
                                :exit="{ opacity: 0, height: 0 }"
                                :transition="{
                                    duration: 0.35,
                                    ease: [0.22, 1, 0.36, 1],
                                }"
                            >
                                <p
                                    class="max-w-[58ch] px-4 py-5 text-base leading-[1.65] text-[#b3b9b3] nav:text-[clamp(16px,1.25vw,18px)]"
                                >
                                    {{ principle.text }}
                                </p>
                                <div
                                    class="principle-keywords flex items-center gap-2.5 border-t border-[#39491b] bg-[#171e0b] px-4 py-4 font-grotesk text-xs leading-normal text-portfolio-accent"
                                >
                                    <span
                                        class="architecture-square inline-block size-[9px] shrink-0 bg-portfolio-accent"
                                    />{{ principle.keywords }}
                                </div>
                            </motion.div>
                        </AnimatePresence>
                    </div>
                </div>
            </div>
        </div>

        <!-- A shorter/touch/reduced-motion viewport gets the entire story in
             document order instead of a collapsed accordion or nested scroller. -->
        <div v-else class="principle-fallback">
            <section
                v-for="(principle, index) in principles"
                :key="principle.number"
                :data-principle-step="index"
                class="border-t border-portfolio-line last:border-b"
            >
                <div
                    class="content-frame grid items-center gap-6 py-10 split:grid-cols-2 split:gap-12 split:py-16"
                >
                    <div class="split:order-2">
                        <p class="eyebrow text-portfolio-accent">
                            {{ principle.number }} / {{ principle.label }}
                        </p>
                        <h3
                            class="mt-4 text-[clamp(25px,3vw,42px)] leading-tight"
                        >
                            {{ principle.title }}
                        </h3>
                        <p
                            class="mt-4 max-w-[55ch] text-base leading-relaxed text-portfolio-muted"
                        >
                            {{ principle.text }}
                        </p>
                        <p
                            class="mt-5 font-grotesk text-xs text-portfolio-accent"
                        >
                            {{ principle.keywords }}
                        </p>
                    </div>
                    <ArchitectureDiagram
                        :active="index"
                        class="min-h-0! py-0! split:order-1"
                    />
                </div>
            </section>
        </div>
    </section>
</template>
