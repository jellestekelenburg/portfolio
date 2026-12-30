<script setup lang="ts">
import { useIntersectionObserver } from '@vueuse/core';
import { computed, ref } from 'vue';

const props = defineProps<{
    variant: 'systems' | 'reading';
    paused: boolean;
}>();

const motif = ref<HTMLElement | null>(null);
const visible = ref(false);

useIntersectionObserver(motif, ([entry]) => {
    visible.value = entry?.isIntersecting ?? false;
});

// Three streams become one ordered structure. Each path is expressed in
// grid coordinates rather than independent, randomly flashing pixels.
const systemPaths = [
    [
        [0, 1],
        [1, 1],
        [2, 1],
        [3, 1],
        [4, 1],
        [4, 2],
        [4, 3],
        [5, 3],
        [6, 3],
        [7, 3],
        [8, 3],
        [9, 3],
        [10, 3],
        [11, 3],
        [12, 3],
        [13, 3],
        [14, 3],
        [15, 3],
        [16, 3],
    ],
    [
        [0, 5],
        [1, 5],
        [2, 5],
        [3, 5],
        [4, 5],
        [5, 5],
        [6, 5],
        [7, 5],
        [8, 5],
        [9, 5],
        [10, 5],
        [11, 5],
        [12, 5],
        [13, 5],
        [14, 5],
        [15, 5],
        [16, 5],
    ],
    [
        [0, 9],
        [1, 9],
        [2, 9],
        [3, 9],
        [4, 9],
        [4, 8],
        [4, 7],
        [5, 7],
        [6, 7],
        [7, 7],
        [8, 7],
        [9, 7],
        [10, 7],
        [11, 7],
        [12, 7],
        [13, 7],
        [14, 7],
        [15, 7],
        [16, 7],
    ],
];

// Seven columns meet at a common centre, an abstract reading motif.
const readingPaths = [
    [
        [0, 0],
        [1, 1],
        [2, 2],
        [3, 2],
    ],
    [
        [0, 4],
        [1, 3],
        [2, 2],
        [3, 2],
    ],
    [
        [6, 0],
        [5, 1],
        [4, 2],
        [3, 2],
    ],
    [
        [6, 4],
        [5, 3],
        [4, 2],
        [3, 2],
    ],
];

const cells = computed(() => {
    const systems = props.variant === 'systems';
    const columns = systems ? 17 : 7;
    const rows = systems ? 11 : 5;
    const phases = new Map<number, number>();

    (systems ? systemPaths : readingPaths).forEach((path, lane) => {
        path.forEach(([column, row], step) => {
            const index = row * columns + column;
            const phase =
                step * (systems ? 0.12 : 0.38) + (systems ? lane * 0.24 : 0);

            phases.set(index, Math.max(phases.get(index) ?? 0, phase));
        });
    });

    return Array.from({ length: columns * rows }, (_, index) => ({
        index,
        phase: phases.get(index),
    }));
});
</script>

<template>
    <div
        ref="motif"
        aria-hidden="true"
        class="editorial-motif grid max-w-full content-center"
        :class="[
            `editorial-motif--${variant}`,
            variant === 'systems'
                ? 'aspect-[17/11] w-full grid-cols-[repeat(17,minmax(0,1fr))] grid-rows-[repeat(11,minmax(0,1fr))] place-items-center justify-self-start'
                : 'w-fit grid-cols-7 grid-rows-5 gap-[clamp(9px,1vw,14px)]',
            { 'is-running': visible && !paused },
        ]"
    >
        <span
            v-for="cell in cells"
            :key="cell.index"
            class="motif-cell block aspect-square bg-[#47572b] opacity-[0.28]"
            :class="[
                variant === 'systems' ? 'w-1' : 'w-[clamp(17px,1.65vw,24px)]',
                { 'is-path': cell.phase !== undefined },
            ]"
            :style="
                cell.phase !== undefined
                    ? { '--phase': `${cell.phase}s` }
                    : undefined
            "
        />
    </div>
</template>
