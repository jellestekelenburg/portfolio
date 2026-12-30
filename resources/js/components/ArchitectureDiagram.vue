<script setup lang="ts">
import { useIntersectionObserver } from '@vueuse/core';
import { useReducedMotion } from 'motion-v';
import { computed, ref, useId } from 'vue';

type Node = {
    x: number;
    y: number;
    name: string;
    detail: string;
    emphasis?: 'active' | 'stopped' | 'previous';
};

type Path = {
    d: string;
    text: string;
    x: number;
    y: number;
    secondary?: boolean;
};

type Scene = {
    name: string;
    caption: string;
    nodes: Node[];
    paths: Path[];
    flow: string;
    alternative?: string;
};

const props = defineProps<{ active: number; paused: boolean }>();
const emit = defineEmits<{ 'update:paused': [value: boolean] }>();
const marker = useId();
const figure = ref<HTMLElement | null>(null);
const inView = ref(false);
const reducedMotion = useReducedMotion();
useIntersectionObserver(
    figure,
    ([entry]) => {
        inView.value = entry?.isIntersecting ?? false;
    },
    { threshold: 0.1 },
);
const flowing = computed(
    () => inView.value && !props.paused && !reducedMotion.value,
);

const scenes: Scene[] = [
    {
        name: '01 / Trust boundary',
        flow: 'M 162 65 H 310 V 212',
        alternative: 'M 238 82 H 199 V 242 H 162',
        caption:
            'Identity is established before a policy decides access. Only permitted requests reach protected data; denied requests stop. Sensitive credentials are handled separately.',
        nodes: [
            { x: 18, y: 35, name: 'Identity', detail: 'Who is asking?' },
            {
                x: 238,
                y: 35,
                name: 'Policy',
                detail: 'May they do this?',
                emphasis: 'active',
            },
            {
                x: 238,
                y: 212,
                name: 'Protected data',
                detail: 'Permitted access',
                emphasis: 'active',
            },
            {
                x: 18,
                y: 212,
                name: 'Denied',
                detail: 'No data exposed',
                emphasis: 'stopped',
            },
        ],
        paths: [
            { d: 'M 162 65 H 238', text: 'identify', x: 200, y: 55 },
            { d: 'M 310 95 V 212', text: 'allow', x: 333, y: 157 },
            {
                d: 'M 238 82 H 199 V 242 H 162',
                text: 'deny',
                x: 181,
                y: 160,
                secondary: true,
            },
        ],
    },
    {
        name: '02 / Independent capacity',
        flow: 'M 162 152 H 200 V 42 H 238',
        alternative: 'M 162 152 H 200 V 262 H 238',
        caption:
            'A stable entry point distributes work across independent service instances. Capacity can grow without rewriting the caller or tying every component together.',
        nodes: [
            {
                x: 18,
                y: 122,
                name: 'Entry point',
                detail: 'Stable interface',
                emphasis: 'active',
            },
            {
                x: 238,
                y: 12,
                name: 'Instance A',
                detail: 'Independent',
                emphasis: 'active',
            },
            {
                x: 238,
                y: 122,
                name: 'Instance B',
                detail: 'Independent',
                emphasis: 'active',
            },
            {
                x: 238,
                y: 232,
                name: 'Instance C',
                detail: 'Added capacity',
                emphasis: 'active',
            },
        ],
        paths: [
            { d: 'M 162 152 H 200 V 42 H 238', text: 'route', x: 200, y: 32 },
            { d: 'M 162 152 H 238', text: 'route', x: 200, y: 142 },
            { d: 'M 162 152 H 200 V 262 H 238', text: 'scale', x: 200, y: 252 },
        ],
    },
    {
        name: '03 / Stable contract',
        flow: 'M 162 65 H 310 V 212',
        alternative: 'M 238 82 H 199 V 242 H 162',
        caption:
            'The consumer keeps the same contract as the implementation evolves. Version one is replaced by version two, without forcing a rewrite of the caller.',
        nodes: [
            {
                x: 18,
                y: 35,
                name: 'Consumer',
                detail: 'Unchanged caller',
                emphasis: 'active',
            },
            {
                x: 238,
                y: 35,
                name: 'Contract',
                detail: 'Stable interface',
                emphasis: 'active',
            },
            {
                x: 238,
                y: 212,
                name: 'Version 2',
                detail: 'New internals',
                emphasis: 'active',
            },
            {
                x: 18,
                y: 212,
                name: 'Version 1',
                detail: 'Previous internals',
                emphasis: 'previous',
            },
        ],
        paths: [
            { d: 'M 162 65 H 238', text: 'call', x: 200, y: 55 },
            { d: 'M 310 95 V 212', text: 'current', x: 338, y: 157 },
            {
                d: 'M 238 82 H 199 V 242 H 162',
                text: 'previous',
                x: 165,
                y: 160,
                secondary: true,
            },
        ],
    },
    {
        name: '04 / Behavior first',
        flow: 'M 162 65 H 310 V 242 H 162',
        alternative: 'M 238 216 H 199 V 82 H 238',
        caption:
            'Define the expected behavior in a test, implement with AI, then verify. Failed tests return the change for revision; optimize only once the behavior works.',
        nodes: [
            {
                x: 18,
                y: 35,
                name: 'Write the test',
                detail: 'Expected behavior',
            },
            {
                x: 238,
                y: 35,
                name: 'Implement',
                detail: 'AI-assisted change',
                emphasis: 'active',
            },
            {
                x: 238,
                y: 212,
                name: 'Verify',
                detail: 'Behavior passes',
                emphasis: 'active',
            },
            {
                x: 18,
                y: 212,
                name: 'Measure',
                detail: 'Profile & improve',
                emphasis: 'active',
            },
        ],
        paths: [
            { d: 'M 162 65 H 238', text: 'red', x: 200, y: 55 },
            { d: 'M 310 95 V 212', text: 'test', x: 333, y: 157 },
            { d: 'M 238 242 H 162', text: 'green', x: 200, y: 231 },
            {
                d: 'M 238 216 H 199 V 82 H 238',
                text: 'revise',
                x: 171,
                y: 160,
                secondary: true,
            },
        ],
    },
    {
        name: '05 / Shared context',
        flow: 'M 90 95 V 242 H 200 V 65 H 238',
        alternative: 'M 162 242 H 238',
        caption:
            'Shared conventions make the code itself a source of context. Both a human teammate and an AI agent can understand the same structures and intent.',
        nodes: [
            { x: 18, y: 35, name: 'Conventions', detail: 'Naming & structure' },
            {
                x: 18,
                y: 212,
                name: 'Readable code',
                detail: 'Shared context',
                emphasis: 'active',
            },
            {
                x: 238,
                y: 35,
                name: 'Teammate',
                detail: 'Understand change',
                emphasis: 'active',
            },
            {
                x: 238,
                y: 212,
                name: 'AI agent',
                detail: 'Grounded proposal',
                emphasis: 'active',
            },
        ],
        paths: [
            { d: 'M 90 95 V 212', text: 'shape', x: 112, y: 154 },
            { d: 'M 162 242 H 200 V 65 H 238', text: 'read', x: 218, y: 151 },
            { d: 'M 162 242 H 238', text: 'read', x: 200, y: 231 },
        ],
    },
];

const scene = computed(() => scenes[props.active] ?? scenes[0]!);
</script>

<template>
    <figure
        ref="figure"
        class="architecture-visual relative m-0 grid min-h-[550px] auto-rows-auto content-center justify-items-stretch gap-[18px] self-stretch overflow-hidden px-[clamp(22px,3.8vw,64px)] py-8"
        :data-state="active"
    >
        <figcaption
            class="architecture-legend flex flex-wrap items-center justify-between gap-2 font-grotesk text-[10px] tracking-[0.045em] text-portfolio-muted uppercase nav:text-xs"
        >
            <span
                class="architecture-overline flex items-center gap-2 text-portfolio-accent"
                ><span
                    class="architecture-square inline-block size-[9px] shrink-0 bg-portfolio-accent"
                />
                Illustrative concept</span
            >
            <span>{{ scene.name }}</span>
        </figcaption>
        <svg
            :key="active"
            class="architecture-svg block max-h-[480px] w-full"
            viewBox="0 0 400 305"
            fill="none"
            aria-hidden="true"
            xmlns="http://www.w3.org/2000/svg"
        >
            <defs>
                <pattern
                    :id="`${marker}-grid`"
                    width="18"
                    height="18"
                    patternUnits="userSpaceOnUse"
                >
                    <rect
                        x="1"
                        y="1"
                        width="1"
                        height="1"
                        fill="#809165"
                        opacity="0.22"
                    />
                </pattern>
                <marker
                    :id="`${marker}-active`"
                    markerWidth="7"
                    markerHeight="7"
                    refX="6"
                    refY="3"
                    orient="auto"
                    markerUnits="userSpaceOnUse"
                >
                    <path
                        d="M 0 0 L 6 3 L 0 6"
                        fill="none"
                        stroke="#c6ff33"
                        stroke-width="1.1"
                    />
                </marker>
                <marker
                    :id="`${marker}-muted`"
                    markerWidth="7"
                    markerHeight="7"
                    refX="6"
                    refY="3"
                    orient="auto"
                    markerUnits="userSpaceOnUse"
                >
                    <path
                        d="M 0 0 L 6 3 L 0 6"
                        fill="none"
                        stroke="#929b80"
                        stroke-width="1.1"
                    />
                </marker>
            </defs>
            <rect width="400" height="305" :fill="`url(#${marker}-grid)`" />
            <g
                v-for="path in scene.paths"
                :key="path.d"
                :class="['diagram-path', { 'is-secondary': path.secondary }]"
            >
                <path
                    :d="path.d"
                    :marker-end="`url(#${marker}-${path.secondary ? 'muted' : 'active'})`"
                />
                <text :x="path.x" :y="path.y" text-anchor="middle">
                    {{ path.text }}
                </text>
            </g>
            <g v-if="flowing" :key="scene.name" class="diagram-flow">
                <rect
                    class="diagram-packet diagram-packet--primary"
                    x="-3"
                    y="-3"
                    width="6"
                    height="6"
                    fill="#c6ff33"
                    opacity="0"
                >
                    <animateMotion
                        :path="scene.flow"
                        dur="6s"
                        repeatCount="indefinite"
                        calcMode="linear"
                        keyPoints="0;0;1;1"
                        keyTimes="0;0.05;0.57;1"
                    />
                    <animate
                        attributeName="opacity"
                        values="0;1;1;0;0"
                        keyTimes="0;0.05;0.54;0.57;1"
                        dur="6s"
                        repeatCount="indefinite"
                    />
                </rect>
                <rect
                    v-if="scene.alternative"
                    class="diagram-packet diagram-packet--secondary"
                    x="-2.5"
                    y="-2.5"
                    width="5"
                    height="5"
                    :fill="active === 1 || active === 4 ? '#c6ff33' : '#a5ae98'"
                    opacity="0"
                >
                    <animateMotion
                        :path="scene.alternative"
                        dur="6s"
                        repeatCount="indefinite"
                        calcMode="linear"
                        keyPoints="0;0;1;1"
                        keyTimes="0;0.64;0.94;1"
                    />
                    <animate
                        attributeName="opacity"
                        values="0;0;1;1;0;0"
                        keyTimes="0;0.64;0.67;0.91;0.94;1"
                        dur="6s"
                        repeatCount="indefinite"
                    />
                </rect>
            </g>
            <g
                v-for="node in scene.nodes"
                :key="node.name"
                :transform="`translate(${node.x} ${node.y})`"
                :class="[
                    'diagram-node',
                    node.emphasis && `is-${node.emphasis}`,
                ]"
            >
                <rect width="144" height="60" class="diagram-node-surface" />
                <path
                    d="M 0 10 V 0 H 10 M 134 60 H 144 V 50"
                    class="diagram-corners"
                />
                <rect
                    x="11"
                    y="12"
                    width="5"
                    height="5"
                    class="diagram-node-pixel"
                />
                <text x="23" y="18" class="diagram-node-name">
                    {{ node.name }}
                </text>
                <text x="11" y="42" class="diagram-node-detail">
                    {{ node.detail }}
                </text>
                <path
                    v-if="node.emphasis === 'stopped'"
                    d="M 126 11 L 134 19 M 134 11 L 126 19"
                    class="diagram-stop"
                />
            </g>
        </svg>
        <div
            class="architecture-detail flex flex-wrap items-start gap-x-5 gap-y-3"
        >
            <p
                class="architecture-description max-w-[50ch] text-[clamp(14px,1.15vw,17px)] leading-[1.55] text-[#b3b9b3]"
            >
                {{ scene.caption }}
            </p>
            <button
                v-if="!reducedMotion"
                type="button"
                class="diagram-flow-control min-h-11 cursor-pointer border border-portfolio-line bg-transparent px-2.5 py-[7px] font-grotesk text-[11px] whitespace-nowrap text-portfolio-muted hover:border-portfolio-accent hover:text-portfolio-accent aria-pressed:border-portfolio-accent aria-pressed:text-portfolio-accent nav:min-h-9"
                :aria-pressed="paused"
                @click="emit('update:paused', !paused)"
            >
                {{ paused ? 'Resume flow' : 'Pause flow' }}
            </button>
        </div>
    </figure>
</template>
