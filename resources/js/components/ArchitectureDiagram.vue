<script setup lang="ts">
import { computed, useId } from 'vue';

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
};

const props = defineProps<{ active: number }>();
const marker = useId();

const scenes: Scene[] = [
    {
        name: '01 / Access control',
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
    <figure class="architecture-visual" :data-state="active">
        <figcaption class="architecture-legend">
            <span class="architecture-overline"
                ><span class="architecture-square" /> Illustrative service</span
            >
            <span>{{ scene.name }}</span>
        </figcaption>
        <svg
            :key="active"
            class="architecture-svg"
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
        <p class="architecture-description">{{ scene.caption }}</p>
    </figure>
</template>
