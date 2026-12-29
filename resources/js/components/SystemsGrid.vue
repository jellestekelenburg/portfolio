<script setup lang="ts">
import { computed } from 'vue';

const props = withDefaults(defineProps<{ intensity?: number }>(), {
    intensity: 1,
});

const cells = computed(() =>
    Array.from({ length: 216 }, (_, index) => {
        const x = index % 18;
        const y = Math.floor(index / 18);
        const distance = Math.abs(x - 9) + Math.abs(y - 6);
        const route =
            (y === 6 && x >= 2 && x <= 15) || (x === 9 && y >= 2 && y <= 9);
        const active = route || ((x * 7 + y * 11) % 17 < 3 && distance < 10);

        return {
            index,
            x,
            y,
            active,
            distance,
            delay: (x * 43 + y * 71) % 1100,
        };
    }),
);
</script>

<template>
    <div
        class="systems-grid"
        aria-hidden="true"
        :style="{ '--intensity': props.intensity }"
    >
        <div class="grid-cells">
            <span
                v-for="cell in cells"
                :key="cell.index"
                :class="{
                    'grid-cell--active': cell.active,
                    'grid-cell--core': cell.x === 9 && cell.y === 6,
                }"
                :style="{
                    '--delay': `${cell.delay}ms`,
                    '--distance': cell.distance,
                }"
            />
        </div>
        <div class="grid-centre"><span /> <span /> <span /></div>
        <span class="grid-coordinate grid-coordinate--top"
            >FIG. 01 / SYSTEMS</span
        >
        <span class="grid-coordinate grid-coordinate--bottom"
            >DESIGN FOR THE WHOLE</span
        >
    </div>
</template>
