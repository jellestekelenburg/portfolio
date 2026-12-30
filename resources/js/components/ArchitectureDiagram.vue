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
        name: '01 / Access control',
        flow: 'M 162 65 H 310 V 212',
        alternative: 'M 238 82 H 199 V 242 H 162',
        caption:
            'An explicit policy decides whether each request may reach the protected operation. Denied requests stop at the boundary.',
        nodes: [
            { x: 18, y: 35, name: 'Request', detail: 'Identity + action' },
            {
                x: 238,
                y: 35,
                name: 'Policy check',
                detail: 'Deny by default',
                emphasis: 'active',
            },
            {
                x: 238,
                y: 212,
                name: 'Operation',
                detail: 'Authorized only',
                emphasis: 'active',
            },
            {
                x: 18,
                y: 212,
                name: 'Denied',
                detail: 'Operation blocked',
                emphasis: 'stopped',
            },
        ],
        paths: [
            { d: 'M 162 65 H 238', text: 'validate', x: 200, y: 55 },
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
        name: '02 / Failure & recovery',
        flow: 'M 162 65 H 310 V 242 H 162',
        alternative: 'M 238 216 H 199 V 82 H 238',
        caption:
            'A durable queue accepts work. Retries reuse the same operation key; the worker checks whether the effect has already been applied.',
        nodes: [
            { x: 18, y: 35, name: 'Accepted job', detail: 'Operation key' },
            {
                x: 238,
                y: 35,
                name: 'Queue',
                detail: 'Durable delivery',
                emphasis: 'active',
            },
            {
                x: 238,
                y: 212,
                name: 'Worker',
                detail: 'Check same key',
                emphasis: 'active',
            },
            {
                x: 18,
                y: 212,
                name: 'Outcome',
                detail: 'Persisted result',
                emphasis: 'active',
            },
        ],
        paths: [
            { d: 'M 162 65 H 238', text: 'enqueue', x: 200, y: 55 },
            { d: 'M 310 95 V 212', text: 'deliver', x: 337, y: 154 },
            { d: 'M 238 242 H 162', text: 'commit', x: 200, y: 231 },
            {
                d: 'M 238 216 H 199 V 82 H 238',
                text: 'retry / same key',
                x: 117,
                y: 160,
                secondary: true,
            },
        ],
    },
    {
        name: '03 / Change delivery',
        flow: 'M 162 65 H 310 V 242 H 162',
        alternative: 'M 238 82 H 199 V 145 H 90 V 95',
        caption:
            'An AI-assisted proposal passes automated checks and human review before release. A failed check sends the change back for revision.',
        nodes: [
            { x: 18, y: 35, name: 'Proposal', detail: 'AI-assisted change' },
            {
                x: 238,
                y: 35,
                name: 'Verification',
                detail: 'Automated checks',
                emphasis: 'active',
            },
            {
                x: 238,
                y: 212,
                name: 'Review',
                detail: 'Human judgment',
                emphasis: 'active',
            },
            {
                x: 18,
                y: 212,
                name: 'Release',
                detail: 'Verified change',
                emphasis: 'active',
            },
        ],
        paths: [
            { d: 'M 162 65 H 238', text: 'test', x: 200, y: 55 },
            { d: 'M 310 95 V 212', text: 'pass', x: 332, y: 154 },
            { d: 'M 238 242 H 162', text: 'approve', x: 200, y: 231 },
            {
                d: 'M 238 82 H 199 V 145 H 90 V 95',
                text: 'revise',
                x: 144,
                y: 135,
                secondary: true,
            },
        ],
    },
    {
        name: '04 / Stable boundaries',
        flow: 'M 162 65 H 310 V 212',
        caption:
            'The consumer keeps using the same contract while the implementation changes behind it. The dashed path represents a previous version.',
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
                detail: 'New internal logic',
                emphasis: 'active',
            },
            {
                x: 18,
                y: 212,
                name: 'Version 1',
                detail: 'Previous logic',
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
                Illustrative service</span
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
                    fill="#a5ae98"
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
