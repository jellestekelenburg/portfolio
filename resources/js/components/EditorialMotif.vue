<script setup lang="ts">
import { useDocumentVisibility, useIntersectionObserver } from '@vueuse/core';
import { useReducedMotion } from 'motion-v';
import { computed, ref } from 'vue';

const props = defineProps<{
    variant: 'systems' | 'reading';
}>();

const motif = ref<HTMLElement | null>(null);
const visible = ref(false);
const reducedMotion = useReducedMotion();
const documentVisibility = useDocumentVisibility();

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

// Two open pages with different line lengths, read in sequence. The
// geometry is deliberate, not a random grid: outline, spine, then text.
const readingColumns = 25;
const readingRows = 13;
const readingOutline = new Set<number>();

function outline(column: number, row: number) {
    readingOutline.add(row * readingColumns + column);
}

for (let column = 1; column <= 23; column++) {
    const nearSpine = Math.abs(column - 12) <= 3;
    outline(column, nearSpine ? 2 : 1);
    outline(column, nearSpine ? 11 : 10);
}
for (const column of [1, 23]) {
    for (let row = 2; row < 10; row++) outline(column, row);
}
for (let row = 3; row < 11; row++) outline(12, row);

const readingPaths = [
    { column: 3, row: 3, length: 7 },
    { column: 3, row: 5, length: 5 },
    { column: 3, row: 7, length: 7 },
    { column: 3, row: 9, length: 4 },
    { column: 15, row: 3, length: 6 },
    { column: 15, row: 5, length: 7 },
    { column: 15, row: 7, length: 4 },
    { column: 15, row: 9, length: 7 },
].map(({ column, row, length }) =>
    Array.from({ length }, (_, step) => [column + step, row]),
);

const cells = computed(() => {
    const systems = props.variant === 'systems';
    const columns = systems ? 17 : readingColumns;
    const rows = systems ? 11 : readingRows;
    const phases = new Map<number, number>();

    (systems ? systemPaths : readingPaths).forEach((path, lane) => {
        path.forEach(([column, row], step) => {
            const index = row * columns + column;
            const phase =
                step * (systems ? 0.12 : 0.09) + lane * (systems ? 0.24 : 0.56);

            phases.set(index, Math.max(phases.get(index) ?? 0, phase));
        });
    });

    return Array.from({ length: columns * rows }, (_, index) => ({
        index,
        phase: phases.get(index),
        outline: !systems && readingOutline.has(index),
    }));
});
</script>

<template>
    <div
        ref="motif"
        aria-hidden="true"
        :data-motif="variant === 'reading' ? 'open-book' : 'system-paths'"
        class="editorial-motif grid max-w-full content-center"
        :class="[
            `editorial-motif--${variant}`,
            variant === 'systems'
                ? 'aspect-[17/11] w-full grid-cols-[repeat(17,minmax(0,1fr))] grid-rows-[repeat(11,minmax(0,1fr))] place-items-center justify-self-start'
                : 'aspect-[25/13] w-full max-w-[360px] grid-cols-[repeat(25,minmax(0,1fr))] grid-rows-[repeat(13,minmax(0,1fr))] place-items-center',
            {
                'is-running':
                    visible &&
                    !reducedMotion &&
                    documentVisibility === 'visible',
            },
        ]"
    >
        <span
            v-for="cell in cells"
            :key="cell.index"
            class="motif-cell block aspect-square bg-[#47572b] opacity-[0.28]"
            :class="[
                variant === 'systems' ? 'w-1' : 'w-[clamp(3px,0.5vw,6px)]',
                {
                    'is-path': cell.phase !== undefined,
                    'is-outline': cell.outline,
                },
            ]"
            :style="
                cell.phase !== undefined
                    ? { '--phase': `${cell.phase}s` }
                    : undefined
            "
        />
    </div>
</template>
