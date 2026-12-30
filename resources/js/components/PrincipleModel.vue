<script setup lang="ts">
import { computed, useId } from 'vue';

type Point = [number, number, number];
type Tone = 'dark' | 'light' | 'accent' | 'glass';
type Face = { d: string; tone: string; stroke?: string; width?: number };
type Layer = { name: string; faces: Face[]; move?: boolean; delay?: number };

const props = defineProps<{ active: number; flowing: boolean }>();
const id = useId();

// Orthographic projection gives every object the same precision and perspective.
function project([x, y, z]: Point): string {
    return `${(210 + (x - y) * 0.87).toFixed(2)} ${(213 + (x + y) * 0.44 - z).toFixed(2)}`;
}

function polygon(points: Point[]): string {
    return `M ${points.map(project).join(' L ')} Z`;
}

function line(points: Point[], stroke = '#a1b77a', width = 0.7): Face {
    return {
        d: `M ${points.map(project).join(' L ')}`,
        tone: 'none',
        stroke,
        width,
    };
}

function plane(x: number, y: number, z: number, w: number, d: number): Point[] {
    return [
        [x, y, z],
        [x + w, y, z],
        [x + w, y + d, z],
        [x, y + d, z],
    ];
}

function block(
    x: number,
    y: number,
    z: number,
    w: number,
    d: number,
    h: number,
    tone: Tone = 'dark',
): Face[] {
    const [a, b, c, e] = plane(x, y, z + h, w, d) as [
        Point,
        Point,
        Point,
        Point,
    ];
    const [, g, j, k] = plane(x, y, z, w, d) as [Point, Point, Point, Point];
    const stroke =
        tone === 'accent'
            ? '#c6ff33'
            : tone === 'glass'
              ? '#90a66e'
              : '#59634d';
    return [
        { d: polygon([e, c, j, k]), tone: `${tone}-front`, stroke },
        { d: polygon([b, c, j, g]), tone: `${tone}-side`, stroke },
        { d: polygon([a, b, c, e]), tone: `${tone}-top`, stroke },
    ];
}

function frame(
    size: number,
    inset: number,
    z: number,
    h: number,
    tone: Tone,
): Face[] {
    const x = -size / 2;
    const edge = tone === 'accent' ? '#c6ff33' : '#8b9b6b';
    const outer = plane(x, x, z + h, size, size);
    const inner = plane(
        x + inset,
        x + inset,
        z + h,
        size - inset * 2,
        size - inset * 2,
    );
    const sides = block(x, x, z, size, size, h, tone).slice(0, 2);
    return [
        ...sides,
        {
            d: `${polygon(outer)} ${polygon(inner)}`,
            tone: `${tone}-top`,
            stroke: edge,
        },
    ];
}

function inlay(
    x: number,
    y: number,
    z: number,
    size: number,
    tone = 'accent-top',
): Face {
    return {
        d: polygon(plane(x, y, z, size, size)),
        tone,
        stroke: '#c6ff33',
        width: 0.6,
    };
}

function guide(size: number, bottom: number, top: number): Face[] {
    const h = size / 2;
    return [
        line(
            [
                [-h, -h, bottom],
                [-h, -h, top],
            ],
            '#54634a',
            0.6,
        ),
        line(
            [
                [h, -h, bottom],
                [h, -h, top],
            ],
            '#54634a',
            0.6,
        ),
        line(
            [
                [-h, h, bottom],
                [-h, h, top],
            ],
            '#54634a',
            0.6,
        ),
        line(
            [
                [h, h, bottom],
                [h, h, top],
            ],
            '#54634a',
            0.6,
        ),
    ];
}

function panel(
    x: number,
    y: number,
    bottom: number,
    w: number,
    h: number,
    tone: Tone,
): Face[] {
    const top = bottom + h;
    const a: Point = [x, y, bottom];
    const b: Point = [x + w, y, bottom];
    const c: Point = [x + w, y, top];
    const d: Point = [x, y, top];
    const edge = tone === 'accent' ? '#c6ff33' : '#83936a';
    const faces: Face[] = [
        { d: polygon([a, b, c, d]), tone: `${tone}-top`, stroke: edge },
        {
            d: polygon([b, [x + w, y + 4, bottom], [x + w, y + 4, top], c]),
            tone: `${tone}-side`,
            stroke: edge,
        },
    ];
    // Consistent indentation and line lengths, not placeholder text.
    for (const [index, length] of [0.62, 0.36, 0.51, 0.27, 0.58].entries()) {
        const z = top - 23 - index * 14;
        const indent = index === 1 || index === 2 ? 18 : 10;
        faces.push(
            line(
                [
                    [x + indent, y + 0.2, z],
                    [x + indent + w * length, y + 0.2, z],
                ],
                index === 0 || index === 4 ? '#bce77b' : '#7b8b68',
                index === 0 ? 2 : 1.4,
            ),
        );
    }
    return faces;
}

const scenes: Layer[][] = [
    // Secure: a protected core, surrounded by two open perimeter layers.
    [
        { name: 'foundation', faces: block(-78, -78, 0, 156, 156, 12) },
        { name: 'lower-perimeter', faces: frame(144, 20, 33, 7, 'glass') },
        {
            name: 'protected-core',
            move: true,
            faces: [
                ...block(-26, -26, 54, 52, 52, 45, 'accent'),
                inlay(-10, -10, 99.3, 20, 'dark-top'),
                inlay(-5, -5, 99.6, 10),
            ],
        },
        {
            name: 'upper-perimeter',
            move: true,
            delay: -1.6,
            faces: frame(130, 18, 123, 6, 'glass'),
        },
    ],
    // Scalable: separately replaceable units across a shared modular foundation.
    [
        {
            name: 'platform',
            faces: [
                ...block(-96, -76, 0, 192, 152, 10),
                ...[-52, -2, 48].flatMap((x) => [
                    line(
                        [
                            [x, -72, 10.3],
                            [x, 72, 10.3],
                        ],
                        '#546646',
                    ),
                ]),
                line(
                    [
                        [-92, 0, 10.3],
                        [92, 0, 10.3],
                    ],
                    '#546646',
                ),
                {
                    d: polygon(plane(33, 15, 10.4, 36, 36)),
                    tone: 'none',
                    stroke: '#c6ff33',
                },
            ],
        },
        {
            name: 'units',
            faces: [
                ...block(-69, -51, 17, 36, 36, 42, 'light'),
                ...block(-18, -51, 17, 36, 36, 42, 'glass'),
                ...block(-69, 15, 17, 36, 36, 42, 'glass'),
                ...block(33, -51, 17, 36, 36, 42, 'light'),
                ...block(-18, 15, 17, 36, 36, 42, 'light'),
            ],
        },
        {
            name: 'new-capacity',
            move: true,
            faces: [
                ...block(33, 15, 45, 36, 36, 42, 'accent'),
                inlay(45, 27, 87.3, 12, 'dark-top'),
            ],
        },
    ],
    // Timeless: a shared interface remains in place as internals can be swapped.
    [
        {
            name: 'foundation',
            faces: block(-78, -78, 0, 156, 156, 14, 'light'),
        },
        { name: 'alignment', faces: guide(128, 14, 122) },
        {
            name: 'interface',
            faces: [
                ...frame(150, 17, 37, 8, 'accent'),
                ...block(-28, -28, 17, 56, 56, 34, 'dark'),
            ],
        },
        {
            name: 'current-module',
            faces: [
                ...block(-57, -57, 70, 114, 114, 12, 'glass'),
                ...block(-24, -23, 82, 48, 46, 8, 'light'),
                ...block(-48, -42, 82, 15, 29, 4, 'accent'),
            ],
        },
        {
            name: 'future-module',
            move: true,
            faces: [
                ...block(-57, -57, 126, 114, 114, 10, 'glass'),
                ...block(-37, -37, 136, 33, 33, 5, 'accent'),
                ...block(8, -37, 136, 29, 70, 5, 'light'),
                ...block(-37, 8, 136, 33, 25, 5, 'light'),
            ],
        },
    ],
    // Functionality: behavior forms the foundation, the implementation sits
    // above it, and verification only lights the final layer after both align.
    [
        {
            name: 'test-foundation',
            move: true,
            delay: 0,
            faces: [
                ...block(-80, -64, 0, 160, 128, 10, 'light'),
                ...[-54, -13, 28].map((x) => inlay(x, -25, 10.3, 17)),
                ...[-54, -13, 28].map((x) =>
                    inlay(x, 12, 10.3, 17, 'glass-top'),
                ),
            ],
        },
        { name: 'alignment', faces: guide(110, 10, 131) },
        {
            name: 'implementation',
            move: true,
            delay: -0.8,
            faces: [
                ...block(-70, -54, 50, 140, 108, 11),
                ...block(-49, -32, 61, 43, 62, 10, 'light'),
                ...block(4, -32, 61, 43, 62, 10, 'glass'),
            ],
        },
        {
            name: 'verification',
            move: true,
            delay: -1.6,
            faces: [
                ...block(-58, -48, 113, 116, 96, 7, 'glass'),
                line(
                    [
                        [-34, 3, 120.5],
                        [-8, 27, 120.5],
                        [37, -26, 120.5],
                    ],
                    '#c6ff33',
                    4,
                ),
                line(
                    [
                        [-41, -38, 120.4],
                        [40, -38, 120.4],
                    ],
                    '#91a36b',
                    0.7,
                ),
            ],
        },
    ],
    // Readable: aligned code on translucent, overlapping sheets. The same
    // visual indentation survives across the human and AI reader's layers.
    [
        { name: 'desk', faces: block(-76, -70, 0, 152, 140, 8) },
        { name: 'back-sheet', faces: panel(-72, -46, 25, 105, 143, 'dark') },
        { name: 'middle-sheet', faces: panel(-47, -12, 18, 105, 143, 'light') },
        {
            name: 'front-sheet',
            move: true,
            faces: panel(-22, 23, 11, 105, 143, 'glass'),
        },
        {
            name: 'shared-context',
            faces: [
                ...block(46, 38, 8, 20, 20, 11, 'accent'),
                ...block(46, 61, 8, 20, 20, 11, 'light'),
            ],
        },
    ],
];

const scene = computed(() => scenes[props.active] ?? scenes[0]!);

const palette = {
    dark: ['#253021', '#10160e', '#151d12', '#0b1009'],
    light: ['#53634a', '#283522', '#25321f', '#172015'],
    accent: ['#dcff83', '#789c2e', '#60752a', '#354717'],
    glass: ['#65764a', '#1d2915', '#25321d', '#171f12'],
} as const;

function fill(tone: string): string {
    return tone === 'none' ? 'none' : `url(#${id}-${tone})`;
}
</script>

<template>
    <svg
        class="principle-model block h-full w-full"
        :data-model="active"
        :class="{ 'is-flowing': flowing }"
        viewBox="0 0 420 330"
        fill="none"
        aria-hidden="true"
        xmlns="http://www.w3.org/2000/svg"
    >
        <defs>
            <radialGradient :id="`${id}-halo`">
                <stop offset="0" stop-color="#b8ff39" stop-opacity="0.13" />
                <stop offset="1" stop-color="#b8ff39" stop-opacity="0" />
            </radialGradient>
            <radialGradient :id="`${id}-shadow`">
                <stop offset="0" stop-color="#000" stop-opacity="0.85" />
                <stop offset="1" stop-color="#000" stop-opacity="0" />
            </radialGradient>
            <template v-for="(colors, name) in palette" :key="name">
                <linearGradient
                    :id="`${id}-${name}-top`"
                    x1="0"
                    x2="1"
                    y1="0"
                    y2="1"
                >
                    <stop
                        :stop-color="colors[0]"
                        :stop-opacity="name === 'glass' ? 0.64 : 1"
                    />
                    <stop
                        offset="1"
                        :stop-color="colors[1]"
                        :stop-opacity="name === 'glass' ? 0.78 : 1"
                    />
                </linearGradient>
                <linearGradient
                    :id="`${id}-${name}-front`"
                    x1="0"
                    x2="0"
                    y1="0"
                    y2="1"
                >
                    <stop :stop-color="colors[2]" />
                    <stop offset="1" :stop-color="colors[3]" />
                </linearGradient>
                <linearGradient
                    :id="`${id}-${name}-side`"
                    x1="0"
                    x2="0"
                    y1="0"
                    y2="1"
                >
                    <stop :stop-color="colors[1]" />
                    <stop offset="1" :stop-color="colors[3]" />
                </linearGradient>
            </template>
        </defs>

        <ellipse
            cx="210"
            cy="177"
            rx="206"
            ry="155"
            :fill="`url(#${id}-halo)`"
        />
        <ellipse
            cx="210"
            cy="267"
            rx="184"
            ry="54"
            :fill="`url(#${id}-shadow)`"
        />
        <g opacity="0.42" stroke="#394a2b" stroke-width="0.6">
            <template
                v-for="offset in [-105, -75, -45, -15, 15, 45, 75, 105]"
                :key="offset"
            >
                <path
                    :d="
                        line([
                            [offset, -105, -2],
                            [offset, 105, -2],
                        ]).d
                    "
                />
                <path
                    :d="
                        line([
                            [-105, offset, -2],
                            [105, offset, -2],
                        ]).d
                    "
                />
            </template>
        </g>

        <g
            v-for="layer in scene"
            :key="layer.name"
            class="model-layer"
            :class="{ 'model-motion': layer.move }"
            :data-layer="layer.name"
            :style="{ '--layer-delay': `${layer.delay ?? 0}s` }"
        >
            <path
                v-for="(face, index) in layer.faces"
                :key="index"
                :d="face.d"
                :fill="fill(face.tone)"
                :stroke="face.stroke ?? 'none'"
                :stroke-width="face.width ?? 0.8"
                fill-rule="evenodd"
                stroke-linejoin="round"
                stroke-linecap="round"
            />
        </g>
    </svg>
</template>
