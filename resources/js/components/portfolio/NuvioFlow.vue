<script setup lang="ts">
import {
    useEventListener,
    useMediaQuery,
    useResizeObserver,
} from '@vueuse/core';
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import NuvioScene from '@/components/portfolio/NuvioScene.vue';

const decisions = [
    {
        stage: 'batch',
        title: 'Many small files',
        text: 'Sending every file separately means repeating the same work. I chose to send small files together, in bounded groups, keeping the upload manageable without making the user think about limits.',
        before: '12 separate files',
        after: '2 batches, same 12 files',
    },
    {
        stage: 'multipart',
        title: 'One large file',
        text: 'Large files need a different approach. I let the browser transfer smaller parts directly to storage. Laravel coordinates the operation rather than carrying the entire file through the application.',
        before: '1 large file',
        after: '5 illustrative parts',
    },
    {
        stage: 'complete',
        title: 'A consistent folder',
        text: 'An upload is only useful if the result is in the right place. I verify completed large objects and coordinate changes to the folder tree so simultaneous operations do not casually overwrite each other.',
        before: 'Files awaiting registration',
        after: 'Files in their destination folder',
    },
] as const;

const flow = ref<HTMLElement | null>(null);
const wide = useMediaQuery('(min-width: 900px) and (min-height: 730px)');
const reduced = useMediaQuery('(prefers-reduced-motion: reduce)');
const mounted = ref(false);
const pinned = computed(() => mounted.value && wide.value && !reduced.value);
const selected = ref(0);
const scrollPosition = ref(0);
const progress = ref([0, 0, 0]);
const decision = computed(() => decisions[selected.value]!);
let frame = 0;

function ease(value: number) {
    const t = Math.max(0, Math.min(1, value));
    return t * t * (3 - 2 * t);
}

function layerOpacity(index: number) {
    // At a chapter boundary both neighbouring scenes remain mounted and
    // dissolve into each other with complementary opacities.
    const blend = 0.13;
    const enter =
        index === 0
            ? 1
            : ease((scrollPosition.value - index + blend) / (blend * 2));
    const leave =
        index === decisions.length - 1
            ? 1
            : 1 -
              ease((scrollPosition.value - index - 1 + blend) / (blend * 2));
    return Math.min(enter, leave);
}

function setProgress(next: number[]) {
    if (next.some((value, index) => value !== progress.value[index])) {
        progress.value = next;
    }
}

function updateProgress() {
    frame = 0;
    if (!flow.value || reduced.value) return;

    const viewport = window.innerHeight;
    const steps = Array.from(
        flow.value.querySelectorAll<HTMLElement>('[data-nuvio-step]'),
    );

    if (pinned.value) {
        const header =
            document.querySelector('.site-header')?.getBoundingClientRect()
                .bottom ?? 0;
        const readingLine = header + (viewport - header) * 0.5;
        let active = 0;
        let positionInStory = 0;

        setProgress(
            steps.map((step, index) => {
                const rect = step.getBoundingClientRect();
                const position = (readingLine - rect.top) / rect.height;

                if (position >= 0) {
                    active = index;
                    positionInStory = index + Math.min(1, position);
                }

                // Reserve the start and end of each chapter for reading the states.
                // Finish before the final sticky stage reaches the end of its track.
                return ease((position - 0.08) / 0.38);
            }),
        );

        selected.value = active;
        scrollPosition.value = positionInStory;
        return;
    }

    setProgress(
        steps.map((step) => {
            const scene = step.querySelector<HTMLElement>('.nuvio-scene');
            if (!scene) return 0;

            const rect = scene.getBoundingClientRect();

            return ease(
                (viewport * 0.82 - rect.top) / Math.max(1, rect.height * 0.8),
            );
        }),
    );
}

function scheduleUpdate() {
    if (typeof window !== 'undefined' && !frame) {
        frame = requestAnimationFrame(updateProgress);
    }
}

useEventListener('scroll', scheduleUpdate, { passive: true });
useEventListener('resize', scheduleUpdate, { passive: true });
useResizeObserver(flow, scheduleUpdate);
watch([pinned, reduced], scheduleUpdate, { flush: 'post' });
onMounted(() => {
    mounted.value = true;
    scheduleUpdate();
});
onBeforeUnmount(() => {
    if (frame) cancelAnimationFrame(frame);
});
</script>

<template>
    <div
        ref="flow"
        class="relative grid items-start"
        :class="
            pinned
                ? 'grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] gap-[clamp(40px,7vw,100px)]'
                : 'gap-16'
        "
        :data-pinned="pinned"
    >
        <div class="min-w-0">
            <section
                v-for="(item, index) in decisions"
                :key="item.stage"
                :data-nuvio-step="item.stage"
                class="flex flex-col justify-center py-9"
                :class="
                    pinned
                        ? 'min-h-[calc(100svh-var(--header-height))]'
                        : 'gap-4 split:grid split:grid-cols-2 split:items-center split:gap-10'
                "
            >
                <div class="max-w-[510px]">
                    <p class="eyebrow text-portfolio-accent">
                        0{{ index + 1 }} / The journey
                    </p>
                    <h3 class="mt-4 text-[clamp(28px,4vw,54px)] leading-[1.1]">
                        {{ item.title }}
                    </h3>
                    <p
                        class="mt-5 max-w-[50ch] leading-relaxed text-portfolio-muted"
                    >
                        {{ item.text }}
                    </p>
                </div>
                <figure
                    v-if="!pinned"
                    class="mx-auto w-full max-w-[650px] min-w-0"
                >
                    <NuvioScene
                        :stage="item.stage"
                        :progress="reduced ? 1 : (progress[index] ?? 0)"
                    />
                    <figcaption
                        class="text-center font-grotesk text-xs text-portfolio-muted"
                    >
                        {{ item.before }} <span aria-hidden="true">→</span>
                        <span class="sr-only">becomes</span> {{ item.after }}
                    </figcaption>
                </figure>
            </section>
        </div>
        <figure
            v-if="pinned"
            class="sticky top-(--header-height) flex h-[calc(100svh-var(--header-height))] min-w-0 flex-col items-center justify-center"
            aria-label="Illustration of the current upload stage"
        >
            <div
                class="relative aspect-[5/4] w-full max-w-[min(100%,calc((100svh-var(--header-height)-8rem)*1.25))]"
            >
                <div
                    v-for="(item, index) in decisions"
                    :key="item.stage"
                    :data-nuvio-layer="item.stage"
                    :data-layer-opacity="layerOpacity(index).toFixed(3)"
                    :aria-hidden="index !== selected"
                    class="pointer-events-none absolute inset-0"
                    :style="{ opacity: layerOpacity(index) }"
                >
                    <NuvioScene
                        :stage="item.stage"
                        :progress="progress[index] ?? 0"
                    />
                </div>
            </div>
            <figcaption
                class="flex items-center gap-3 text-center font-grotesk text-xs text-portfolio-muted"
            >
                <span class="text-portfolio-accent"
                    >0{{ selected + 1 }} / 03</span
                >
                <span
                    >{{ decision.before }} <span aria-hidden="true">→</span
                    ><span class="sr-only"> becomes </span>
                    {{ decision.after }}</span
                >
            </figcaption>
            <div class="mt-5 flex gap-1.5" aria-hidden="true">
                <span
                    v-for="(item, index) in decisions"
                    :key="item.stage"
                    class="h-px w-8 bg-portfolio-line"
                >
                    <span
                        class="block h-full origin-left bg-portfolio-accent"
                        :style="{
                            transform:
                                'scaleX(' +
                                (index < selected
                                    ? 1
                                    : index === selected
                                      ? progress[index]
                                      : 0) +
                                ')',
                        }"
                    />
                </span>
            </div>
        </figure>
    </div>
</template>
