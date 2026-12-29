<script setup lang="ts">
import { computed } from 'vue';

const props = defineProps<{ active: number; label: string }>();

// Axonometric projection of an original four-layer engineering structure.
const blocks = [
    { x: 1, y: 1, z: 5, w: 1, h: 1, d: 1.35, group: 0 },
    { x: 0, y: 1, z: 4, w: 1, h: 1, d: 1, group: 0 },
    { x: 1, y: 2, z: 4, w: 1, h: 1, d: 1, group: 0 },
    { x: 2, y: 0, z: 3, w: 1, h: 2, d: 1, group: 1 },
    { x: 0, y: 0, z: 3, w: 2, h: 1, d: 0.72, group: 1 },
    { x: 0, y: 2, z: 3, w: 1, h: 1, d: 1.4, group: 1 },
    { x: 1, y: 1, z: 2, w: 2, h: 1, d: 1, group: 2 },
    { x: 1, y: 2, z: 1, w: 1, h: 1, d: 2, group: 2 },
    { x: 0, y: 1, z: 2, w: 1, h: 2, d: 0.8, group: 2 },
    { x: 0, y: 0, z: 0, w: 1, h: 2, d: 1.6, group: 3 },
    { x: 1, y: 0, z: 0, w: 2, h: 1, d: 1, group: 3 },
    { x: 2, y: 1, z: 0, w: 1, h: 2, d: 1.45, group: 3 },
    { x: 1, y: 2, z: 0, w: 1, h: 1, d: 1, group: 3 },
];
const project = (x: number, y: number, z: number) => [
    185 + (x - y) * 44,
    378 + (x + y) * 24 - z * 51,
];
const points = (...coordinates: number[][]) =>
    coordinates.map(([x, y, z]) => project(x!, y!, z!).join(',')).join(' ');
const cubes = computed(() =>
    blocks
        .map((block, index) => {
            const { x, y, z, w, h, d, group } = block;
            return {
                index,
                group,
                top: points(
                    [x, y, z + d],
                    [x + w, y, z + d],
                    [x + w, y + h, z + d],
                    [x, y + h, z + d],
                ),
                left: points(
                    [x, y + h, z],
                    [x + w, y + h, z],
                    [x + w, y + h, z + d],
                    [x, y + h, z + d],
                ),
                right: points(
                    [x + w, y, z],
                    [x + w, y + h, z],
                    [x + w, y + h, z + d],
                    [x + w, y, z + d],
                ),
                edges: points(
                    [x, y, z],
                    [x + w, y, z],
                    [x + w, y + h, z],
                    [x, y + h, z],
                    [x, y, z],
                    [x, y, z + d],
                ),
            };
        })
        .sort((a, b) => a.index - b.index),
);
const lineY = computed(() => [115, 210, 305, 398][props.active] ?? 115);
</script>

<template>
    <div class="architecture-visual" aria-hidden="true">
        <svg
            viewBox="0 0 540 540"
            class="architecture-svg"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
        >
            <path
                v-for="x in 9"
                :key="`x${x}`"
                :d="`M ${20 + x * 38} 25 V 475`"
                class="architecture-guide"
            />
            <path
                v-for="y in 10"
                :key="`y${y}`"
                :d="`M 20 ${y * 44} H 430`"
                class="architecture-guide"
            />
            <g
                v-for="cube in cubes"
                :key="cube.index"
                :class="[
                    'architecture-cube',
                    { 'is-active': cube.group === active },
                ]"
            >
                <polygon :points="cube.top" class="cube-top" />
                <polygon :points="cube.left" class="cube-left" />
                <polygon :points="cube.right" class="cube-right" />
                <polyline :points="cube.edges" class="cube-edge" />
            </g>
            <path
                :d="`M 330 ${lineY} H 365 L 393 ${lineY + 28} H 538`"
                stroke="#29b65c"
                stroke-dasharray="3 5"
                stroke-width="1"
                class="architecture-connector"
            />
            <rect x="389" :y="lineY + 24" width="8" height="8" fill="#38db6a" />
        </svg>
        <div class="architecture-caption">
            <span class="architecture-square" /> SYSTEM /
            {{ label.toUpperCase() }}
        </div>
    </div>
</template>
