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
const props = defineProps<{ principles: Principle[]; paused: boolean }>();
const emit = defineEmits<{ 'update:paused': [value: boolean] }>();
const stage = ref<HTMLElement | null>(null);
const sticky = ref<HTMLElement | null>(null);
const active = ref(0);
const wide = useMediaQuery('(min-width: 900px) and (min-height: 660px)');
const reduce = useReducedMotion();
const pinned = computed(() => wide.value && !reduce.value);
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
onMounted(scheduleUpdate);
onBeforeUnmount(() => {
    if (frame) cancelAnimationFrame(frame);
});
</script>

<template>
    <section
        ref="stage"
        class="principle-stage relative"
        :class="{ 'principle-stage--scroll': pinned }"
        :data-active="pinned ? active : undefined"
        aria-label="Engineering principles"
    >
        <div
            v-if="pinned"
            ref="sticky"
            class="principle-sticky grid items-center border-y border-portfolio-line split:grid-cols-2"
        >
            <ArchitectureDiagram
                :active="active"
                :paused="paused"
                @update:paused="emit('update:paused', $event)"
            />
            <div
                class="principle-list flex flex-col justify-center split:border-l split:border-portfolio-line"
            >
                <div
                    v-for="(principle, index) in principles"
                    :key="principle.number"
                    :class="[
                        'principle-entry group border-b border-portfolio-line transition-colors duration-250 first:border-t',
                        {
                            'is-active -mt-px border-y border-[#66851e]':
                                active === index,
                        },
                    ]"
                >
                    <h3>
                        <button
                            :id="`principle-button-${index}`"
                            type="button"
                            class="principle-toggle flex min-h-16 w-full cursor-pointer items-center justify-between gap-5 bg-transparent px-[clamp(22px,3vw,44px)] py-5 text-left text-[22px] leading-[1.24] tracking-[-0.03em] text-[#7f8580] transition-colors duration-250 hover:bg-[#0d1108] hover:text-portfolio-paper aria-expanded:bg-[#0d1108] aria-expanded:text-portfolio-paper nav:min-h-[75px] nav:py-6 nav:text-[clamp(20px,2vw,29px)]"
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
                                class="max-w-[790px] px-[clamp(22px,3vw,44px)] py-5 text-base leading-[1.6] text-[#b3b9b3] nav:text-[clamp(16px,1.35vw,19px)]"
                            >
                                {{ principle.text }}
                            </p>
                            <div
                                class="principle-keywords flex items-center gap-2.5 border-t border-[#39491b] bg-[#171e0b] px-[clamp(22px,3vw,44px)] py-3 font-grotesk text-xs leading-normal text-portfolio-accent"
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

        <!-- A shorter/touch/reduced-motion viewport gets the entire story in
             document order instead of a collapsed accordion or nested scroller. -->
        <div v-else class="principle-fallback">
            <section
                v-for="(principle, index) in principles"
                :key="principle.number"
                :data-principle-step="index"
                class="grid items-center border-t border-portfolio-line last:border-b split:grid-cols-2"
            >
                <div
                    class="px-(--gutter) pt-9 pb-3 split:order-2 split:border-l split:py-12"
                >
                    <p class="eyebrow text-portfolio-accent">
                        {{ principle.number }} / {{ principle.label }}
                    </p>
                    <h3 class="mt-4 text-[clamp(25px,3vw,42px)] leading-tight">
                        {{ principle.title }}
                    </h3>
                    <p
                        class="mt-4 max-w-[55ch] text-base leading-relaxed text-portfolio-muted"
                    >
                        {{ principle.text }}
                    </p>
                    <p class="mt-5 font-grotesk text-xs text-portfolio-accent">
                        {{ principle.keywords }}
                    </p>
                </div>
                <ArchitectureDiagram
                    :active="index"
                    :paused="paused"
                    @update:paused="emit('update:paused', $event)"
                    class="min-h-0! gap-3! py-6! split:order-1"
                />
            </section>
        </div>
    </section>
</template>
