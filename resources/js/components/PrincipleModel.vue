<script setup lang="ts">
import { computed, useId } from 'vue';

type Point = [number, number, number];
type Tone = 'dark' | 'light' | 'accent' | 'glass';
type Face = { d: string; tone: string; stroke?: string; width?: number };
type Layer = { name: string; faces: Face[]; move?: boolean };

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

function server(x: number, y: number, tone: Tone): Face[] {
    const faces = block(x, y, 12, 34, 34, 57, tone);
    for (const z of [24, 37, 50, 63]) {
        faces.push(
            line(
                [
                    [x + 5, y + 34.4, z],
                    [x + 24, y + 34.4, z],
                ],
                '#131c0f',
                4,
            ),
            line(
                [
                    [x + 28, y + 34.5, z],
                    [x + 30, y + 34.5, z],
                ],
                '#c6ff33',
                2,
            ),
        );
    }
    return faces;
}

function codeSheet(
    x: number,
    y: number,
    bottom: number,
    w: number,
    h: number,
    tone: Tone,
): Face[] {
    const top = bottom + h;
    const a: Point = [x, y + 4, bottom];
    const b: Point = [x + w, y + 4, bottom];
    const c: Point = [x + w, y + 4, top];
    const d: Point = [x, y + 4, top];
    const edge = '#8da36a';
    const faces: Face[] = [
        { d: polygon([a, b, c, d]), tone: `${tone}-top`, stroke: edge },
        {
            d: polygon([d, c, [x + w, y, top], [x, y, top]]),
            tone: `${tone}-side`,
            stroke: edge,
        },
        line(
            [
                [x + 8, y + 4.3, top - 17],
                [x + w - 8, y + 4.3, top - 17],
            ],
            '#a2b17f',
        ),
        line(
            [
                [x + 17, y + 4.3, bottom + 12],
                [x + 17, y + 4.3, top - 24],
            ],
            '#526043',
        ),
    ];

    // Visible indentation rails and grouped, token-like syntax strokes.
    const code = [
        { indent: 0, tokens: [17, 7] },
        { indent: 1, tokens: [13, 14] },
        { indent: 2, tokens: [9, 8] },
        { indent: 2, tokens: [15, 4] },
        { indent: 1, tokens: [16, 5] },
        { indent: 0, tokens: [7] },
    ];
    for (const [index, row] of code.entries()) {
        const z = top - 29 - index * 14;
        let cursor = x + 23 + row.indent * 7;
        faces.push(
            line(
                [
                    [x + 7, y + 4.4, z],
                    [x + 12, y + 4.4, z],
                ],
                '#748261',
                1.2,
            ),
        );
        for (const [tokenIndex, length] of row.tokens.entries()) {
            faces.push(
                line(
                    [
                        [cursor, y + 4.5, z],
                        [cursor + length, y + 4.5, z],
                    ],
                    tokenIndex === 0 ? '#c1e690' : '#82966c',
                    2.2,
                ),
            );
            cursor += length + 4;
        }
    }
    return faces;
}

// A request is a small physical token, not a decorative floating cube.
function requestToken(x: number, y: number, permitted: boolean): Face[] {
    const faces = block(
        x - 9,
        y - 9,
        13,
        18,
        18,
        5,
        permitted ? 'accent' : 'light',
    );
    const ink = permitted ? '#172108' : '#e1e9d1';
    if (permitted) {
        faces.push(
            line(
                [
                    [x - 4, y, 18.3],
                    [x - 1, y + 3, 18.3],
                    [x + 5, y - 4, 18.3],
                ],
                ink,
                1.8,
            ),
        );
    } else {
        faces.push(
            line(
                [
                    [x - 4, y - 4, 18.3],
                    [x + 4, y + 4, 18.3],
                ],
                ink,
                1.8,
            ),
            line(
                [
                    [x - 4, y + 4, 18.3],
                    [x + 4, y - 4, 18.3],
                ],
                ink,
                1.8,
            ),
        );
    }
    return faces;
}

const permittedRoute = line(
    [
        [-90, -31, 12.6],
        [62, -31, 12.6],
    ],
    '#c6ff33',
    2.2,
);
const dataTrays = [12, 25, 38].flatMap((z) => [
    ...block(65, -53, z, 31, 44, 10, 'glass'),
    line(
        [
            [72, -8.7, z + 5],
            [88, -8.7, z + 5],
        ],
        '#b9cc9d',
        1.8,
    ),
    line(
        [
            [92, -8.6, z + 5],
            [93, -8.6, z + 5],
        ],
        '#63724b',
        2.5,
    ),
]);

// A diagonal row in world coordinates has equal projected screen height.
// Identical footprints are genuinely beside each other, not in two rows.
const serverSlots = [
    [-66, 30],
    [-18, -18],
    [30, -66],
] as const;

function serverRoute(
    x: number,
    y: number,
    stroke: string,
    width: number,
): Face {
    return line(
        [
            [25, 25, 12.4],
            [x + 43, y + 43, 12.4],
            [x + 33, y + 33, 12.4],
        ],
        stroke,
        width,
    );
}

const incomingRoute = line(
    [
        [-80, 89, 12.4],
        [56, 89, 12.4],
        [56, 73, 12.4],
    ],
    '#a7bd76',
    1.8,
);
const incomingPackets = line(
    [
        [-80, 89, 12.5],
        [56, 89, 12.5],
        [56, 73, 12.5],
    ],
    '#c6ff33',
    2.4,
);
function routerTrunk(stroke: string, width: number): Face {
    return line(
        [
            [39, 39, 12.4],
            [25, 25, 12.4],
        ],
        stroke,
        width,
    );
}

// The housing has one inlet at its front, an outgoing trunk behind,
// and one status light for each connected server.
function routerIndicator(x: number, stroke: string): Face {
    return line(
        [
            [x, 60, 25.4],
            [x + 3, 60, 25.4],
        ],
        stroke,
        2.2,
    );
}

const existingRoutes = [
    routerTrunk('#c6ff33', 2),
    ...serverSlots.slice(0, 2).map(([x, y]) => serverRoute(x, y, '#c6ff33', 2)),
];
const growthRoute = serverRoute(...serverSlots[2], '#c6ff33', 2);

// The familiar upload interface remains the same while its storage
// implementation changes. Coordinates keep all marks on the screen face.
function uploadPoint(x: number, z: number): Point {
    return [-98 + x, 22.3, 37 + z];
}

function uploadScreen(): Face[] {
    const p = uploadPoint;
    return [
        ...block(-98, 18, 37, 100, 4, 82, 'light'),
        {
            d: polygon([p(4, 4), p(96, 4), p(96, 78), p(4, 78)]),
            tone: 'dark-front',
            stroke: '#8e9d72',
        },
        line([p(5, 67), p(95, 67)], '#526043', 0.9),
        ...[9, 15, 21].map((x) =>
            line([p(x, 73), p(x + 1.5, 73)], '#a5b88a', 1.8),
        ),
        // Folded-corner document, rather than decorative code strokes.
        {
            d: polygon([p(38, 29), p(62, 29), p(62, 53), p(55, 61), p(38, 61)]),
            tone: 'glass-front',
            stroke: '#c4dc97',
            width: 1.2,
        },
        line([p(55, 61), p(55, 53), p(62, 53)], '#c4dc97', 1),
        line([p(43, 46), p(56, 46)], '#809e5e', 1),
        line([p(43, 40), p(56, 40)], '#809e5e', 1),
        {
            d: polygon([p(31, 9), p(69, 9), p(69, 23), p(31, 23)]),
            tone: 'dark-top',
            stroke: '#6e8053',
        },
        line([p(44, 16), p(56, 16)], '#7f916a', 1.5),
    ];
}

function uploadResult(): Face[] {
    const p = uploadPoint;
    return [
        {
            d: polygon([p(31, 9), p(69, 9), p(69, 23), p(31, 23)]),
            tone: 'accent-front',
            stroke: '#c6ff33',
        },
        line([p(45, 16), p(49, 12), p(57, 20)], '#e4ffb2', 1.8),
    ];
}

function disc(
    x: number,
    y: number,
    z: number,
    radius: number,
    tone: string,
    stroke: string,
): Face {
    const points = Array.from({ length: 36 }, (_, index): Point => {
        const angle = (index / 36) * 2 * Math.PI;
        return [x + radius * Math.cos(angle), y + radius * Math.sin(angle), z];
    });
    return { d: polygon(points), tone, stroke, width: 0.8 };
}

function localStorageDrive(): Face[] {
    return [
        ...block(28, -44, 17, 60, 58, 8, 'light'),
        disc(59, -15, 25.3, 22, 'dark-top', '#9cb77a'),
        disc(59, -15, 25.5, 17, 'none', '#607d42'),
        disc(59, -15, 25.6, 4, 'accent-top', '#c6ff33'),
        line(
            [
                [79, 5, 25.7],
                [59, -15, 25.7],
            ],
            '#c0d7a1',
            2.2,
        ),
    ];
}

function cloudPoint(x: number, z: number, depth = 0): Point {
    return [29 + x, -14 - depth, 69 - z];
}

function cloudOutline(depth = 0): string {
    const p = (x: number, z: number) => project(cloudPoint(x, z, depth));
    // A continuous cloud silhouette projected onto a vertical plane.
    return [
        'M',
        p(0, 33),
        'C',
        p(-12, 33),
        p(-20, 25),
        p(-20, 15),
        'C',
        p(-20, 5),
        p(-12, -3),
        p(-2, -3),
        'C',
        p(1, -18),
        p(13, -25),
        p(26, -18),
        'C',
        p(36, -18),
        p(42, -8),
        p(42, 0),
        'C',
        p(55, 0),
        p(61, 8),
        p(61, 19),
        'C',
        p(61, 27),
        p(53, 33),
        p(43, 33),
        'Z',
    ].join(' ');
}

function cloudStorage(): Face[] {
    return [
        ...block(49, -18, 17, 9, 8, 19, 'light'),
        { d: cloudOutline(4), tone: 'glass-side', stroke: '#718951' },
        { d: cloudOutline(), tone: 'light-top', stroke: '#bce77b', width: 1.2 },
        line([cloudPoint(25, 24), cloudPoint(25, 7)], '#c6ff33', 2.1),
        line(
            [cloudPoint(16, 15), cloudPoint(25, 6), cloudPoint(34, 15)],
            '#c6ff33',
            2.1,
        ),
    ];
}

function storagePath(stroke: string, width: number): Face {
    return line(
        [
            [-35, 18, 12.4],
            [0, 18, 12.4],
            [0, -15, 12.4],
            [48, -15, 12.4],
        ],
        stroke,
        width,
    );
}

const scenes: Layer[][] = [
    // Secure: both barriers start closed. Each request stops while the
    // policy is evaluated, only the permitted barrier opens, and that request
    // reaches the data. Guide posts and data remain on their fixed footprint.
    [
        {
            name: 'foundation',
            faces: [
                ...block(-106, -76, 0, 212, 152, 12),
                ...[-31, 31].map((y) =>
                    line(
                        [
                            [-102, y, 12.4],
                            [-15, y, 12.4],
                        ],
                        '#687951',
                        2,
                    ),
                ),
                line(
                    [
                        [11, -31, 12.4],
                        [62, -31, 12.4],
                    ],
                    '#758960',
                    2,
                ),
            ],
        },
        { name: 'permitted-route', move: true, faces: [permittedRoute] },
        {
            name: 'permitted-request',
            move: true,
            faces: requestToken(45, -31, true),
        },
        {
            name: 'denied-request',
            move: true,
            faces: requestToken(-57, 31, false),
        },
        { name: 'protected-data', faces: dataTrays },
        {
            name: 'data-received',
            move: true,
            faces: [12, 25, 38].map((z) =>
                line(
                    [
                        [92, -8.5, z + 5],
                        [93, -8.5, z + 5],
                    ],
                    '#c6ff33',
                    2.5,
                ),
            ),
        },
        // Painter order follows the world Y-axis from the far post to the
        // near post. Each beam is nested behind its nearer guide; a single
        // static group of all three posts would put both beams in front.
        {
            name: 'policy-far-post',
            faces: block(-7, -64, 12, 14, 9, 40, 'glass'),
        },
        {
            name: 'permitted-barrier',
            move: true,
            faces: block(-5, -55, 38, 10, 52, 12, 'accent'),
        },
        {
            name: 'policy-center-post',
            faces: [
                ...block(-10, -5, 12, 20, 10, 40, 'glass'),
                {
                    d: polygon(plane(-10, -5, 52.4, 20, 10)),
                    tone: 'accent-top',
                    stroke: '#adc477',
                },
            ],
        },
        {
            name: 'denied-barrier',
            faces: block(-5, 5, 13, 10, 52, 12, 'light'),
        },
        {
            name: 'denied-decision',
            move: true,
            faces: [
                line(
                    [
                        [5.2, 24, 16],
                        [5.2, 36, 23],
                    ],
                    '#dce5ca',
                    2.4,
                ),
                line(
                    [
                        [5.2, 24, 23],
                        [5.2, 36, 16],
                    ],
                    '#dce5ca',
                    2.4,
                ),
            ],
        },
        {
            name: 'policy-near-post',
            faces: block(-7, 55, 12, 14, 9, 40, 'glass'),
        },
    ],
    // Scalable: more incoming work precedes the third server. Its own
    // slot is horizontally aligned with the two live racks; traffic is
    // routed to it only after the server has landed and is connected.
    [
        {
            name: 'platform',
            faces: [
                ...block(-94, -94, 0, 188, 188, 12),
                ...serverSlots.map(([x, y]) => ({
                    d: polygon(plane(x, y, 12.4, 34, 34)),
                    tone: 'none',
                    stroke: '#66814a',
                })),
                ...serverSlots.map(([x, y]) =>
                    serverRoute(x, y, '#52653c', 1.5),
                ),
                incomingRoute,
                routerTrunk('#687951', 1.8),
            ],
        },
        { name: 'incoming-traffic', move: true, faces: [incomingPackets] },
        { name: 'traffic', move: true, faces: existingRoutes },
        { name: 'capacity-traffic', move: true, faces: [growthRoute] },
        { name: 'server-a', faces: server(...serverSlots[0], 'light') },
        { name: 'server-b', faces: server(...serverSlots[1], 'light') },
        {
            name: 'new-capacity',
            move: true,
            faces: server(...serverSlots[2], 'accent'),
        },
        {
            name: 'router',
            faces: [
                // Opaque housing: a rear cable must not show through the lid.
                ...block(39, 39, 12, 34, 34, 13, 'light').map((face) => ({
                    ...face,
                    stroke: '#90a66e',
                })),
                // The input cable terminates in a visible recessed port
                // on the front face, not an unexplained top-surface symbol.
                line(
                    [
                        [52, 73.2, 16.3],
                        [60, 73.2, 16.3],
                    ],
                    '#0b1009',
                    4.5,
                ),
                line(
                    [
                        [56, 73.3, 12.5],
                        [56, 73.3, 16.3],
                    ],
                    '#c6ff33',
                    1.8,
                ),
                routerIndicator(45, '#c6ff33'),
                routerIndicator(55, '#c6ff33'),
                routerIndicator(65, '#4e603d'),
            ],
        },
        {
            name: 'router-capacity-led',
            move: true,
            faces: [routerIndicator(65, '#c6ff33')],
        },
    ],
    // Timeless: the app and its upload contract remain unchanged.
    // The local drive can be replaced by cloud storage without changing
    // the screen or the saved outcome. The signal pauses during the swap.
    [
        {
            name: 'storage-foundation',
            faces: [
                ...block(-106, -76, 0, 212, 152, 12),
                storagePath('#70865b', 2),
            ],
        },
        {
            name: 'storage-connection',
            move: true,
            faces: [storagePath('#c6ff33', 2)],
        },
        {
            name: 'storage-mount',
            faces: [
                ...block(28, -44, 12, 60, 58, 5, 'light'),
                ...block(-74, 2, 12, 56, 33, 6, 'dark'),
                ...block(-53, 12, 18, 10, 9, 24, 'light'),
            ],
        },
        {
            name: 'local-storage',
            move: true,
            faces: localStorageDrive(),
        },
        {
            name: 'cloud-storage',
            move: true,
            faces: cloudStorage(),
        },
        {
            name: 'upload-screen',
            faces: uploadScreen(),
        },
        {
            name: 'upload-success',
            move: true,
            faces: uploadResult(),
        },
    ],
    // Functionality: illuminate the required condition, seat the matching
    // implementation on the base, and only then reveal the verified output.
    [
        {
            name: 'test-foundation',
            faces: [
                ...block(-84, -66, 0, 168, 132, 10, 'dark'),
                ...[-57, -16, 25].map((x) =>
                    inlay(x, -21, 10.3, 22, 'glass-top'),
                ),
                ...[-57, -16, 25].map((x) =>
                    inlay(x, 14, 10.3, 22, 'glass-top'),
                ),
            ],
        },
        {
            name: 'test-condition',
            move: true,
            faces: [
                ...[-57, -16, 25].map((x) => inlay(x, 14, 10.5, 22)),
                line(
                    [
                        [-57, 48, 10.5],
                        [47, 48, 10.5],
                    ],
                    '#c6ff33',
                    2,
                ),
            ],
        },
        {
            name: 'implementation',
            move: true,
            faces: [
                ...block(-68, -53, 41, 136, 106, 11, 'light'),
                ...block(-50, -33, 52, 43, 64, 10, 'dark'),
                ...block(7, -33, 52, 43, 64, 10, 'glass'),
                line(
                    [
                        [-45, -20, 62.4],
                        [-19, -20, 62.4],
                        [-19, 10, 62.4],
                        [35, 10, 62.4],
                    ],
                    '#bce77b',
                    2,
                ),
            ],
        },
        {
            name: 'verification',
            move: true,
            faces: [
                ...block(-57, -44, 99, 114, 88, 7, 'glass'),
                line(
                    [
                        [-34, 3, 106.5],
                        [-8, 27, 106.5],
                        [37, -26, 106.5],
                    ],
                    '#c6ff33',
                    5,
                ),
            ],
        },
    ],
    // Readable: two organized sheets share a baseline and indentation grid.
    // The second sheet moves onto its guide, not away from the first.
    [
        {
            name: 'desk',
            faces: block(-91, -62, 0, 182, 124, 9),
        },
        {
            name: 'alignment-guide',
            faces: [
                line(
                    [
                        [-88, 1, 10],
                        [88, 1, 10],
                    ],
                    '#d1eb94',
                    1.3,
                ),
                line(
                    [
                        [-88, 18, 10],
                        [88, 18, 10],
                    ],
                    '#68794c',
                ),
            ],
        },
        { name: 'left-sheet', faces: codeSheet(-84, 0, 12, 78, 137, 'dark') },
        {
            name: 'aligned-sheet',
            move: true,
            faces: codeSheet(6, 0, 12, 78, 137, 'glass'),
        },
        {
            name: 'shared-context',
            faces: [
                ...block(-12, 35, 9, 24, 22, 7, 'light'),
                line(
                    [
                        [-8, 46, 16.3],
                        [8, 46, 16.3],
                    ],
                    '#c6ff33',
                    2.6,
                ),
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

<style scoped>
/* Stable, readable final states when motion is disabled. Active sequences
   describe the actual behavior; none of the scene bases float. */
[data-layer='local-storage'] {
    opacity: 0;
}

/* Security story: requests approach, stop, policy resolves, one gate
   rises, then only its request can travel to the data. Coordinates are
   translations of the same horizontal world axis as the two routes. */
.is-flowing [data-layer='permitted-request'] {
    animation: permitted-request 6s ease-in-out infinite;
}
.is-flowing [data-layer='denied-request'] {
    animation: denied-request 6s ease-in-out infinite;
}
.is-flowing [data-layer='permitted-barrier'] {
    animation: permit-barrier 6s ease-in-out infinite;
}
.is-flowing [data-layer='permitted-route'] {
    animation: permitted-route 6s linear infinite;
}
.is-flowing [data-layer='denied-decision'] {
    animation: deny-decision 6s linear infinite;
}
.is-flowing [data-layer='data-received'] {
    animation: data-received 6s linear infinite;
}

@keyframes permitted-request {
    0%,
    8% {
        transform: translate(-114.84px, -58.08px);
        opacity: 1;
    }
    25%,
    49% {
        transform: translate(-88.74px, -44.88px);
        opacity: 1;
    }
    73%,
    88% {
        transform: translate(0, 0);
        opacity: 1;
    }
    96% {
        transform: translate(0, 0);
        opacity: 0;
    }
    100% {
        transform: translate(-114.84px, -58.08px);
        opacity: 0;
    }
}
@keyframes denied-request {
    0%,
    8% {
        transform: translate(-26.1px, -13.2px);
        opacity: 1;
    }
    25%,
    88% {
        transform: translate(0, 0);
        opacity: 1;
    }
    96% {
        transform: translate(0, 0);
        opacity: 0;
    }
    100% {
        transform: translate(-26.1px, -13.2px);
        opacity: 0;
    }
}
@keyframes permit-barrier {
    0%,
    29%,
    100% {
        transform: translateY(25px);
        filter: saturate(0.35) brightness(0.65);
    }
    45%,
    92% {
        transform: translateY(0);
        filter: none;
    }
}
@keyframes permitted-route {
    0%,
    44%,
    96%,
    100% {
        opacity: 0;
    }
    50%,
    91% {
        opacity: 1;
    }
}
@keyframes deny-decision {
    0%,
    24%,
    96%,
    100% {
        opacity: 0;
    }
    30%,
    91% {
        opacity: 1;
    }
}
@keyframes data-received {
    0%,
    73%,
    96%,
    100% {
        opacity: 0;
    }
    77%,
    91% {
        opacity: 1;
    }
}

/* Keep the existing routes active. Rising demand increases incoming
   pulse density, then a new rack descends into its own slot. */
.is-flowing [data-layer='traffic'] path,
.is-flowing [data-layer='capacity-traffic'] path {
    stroke-dasharray: 5 6;
    animation: routed-traffic 0.9s linear infinite;
}
.is-flowing [data-layer='incoming-traffic'] path {
    stroke-dasharray: 4 10;
    animation:
        incoming-flow 0.8s linear infinite,
        demand-density 6s steps(1, end) infinite;
}
.is-flowing [data-layer='new-capacity'] {
    animation: capacity-connect 6s ease-in-out infinite;
}
.is-flowing [data-layer='capacity-traffic'],
.is-flowing [data-layer='router-capacity-led'] {
    animation: capacity-signal 6s linear infinite;
}
@keyframes routed-traffic {
    to {
        stroke-dashoffset: -11;
    }
}
@keyframes incoming-flow {
    to {
        stroke-dashoffset: -14;
    }
}
@keyframes demand-density {
    0%,
    12%,
    100% {
        stroke-dasharray: 4 10;
    }
    16%,
    89% {
        stroke-dasharray: 7 3;
    }
}
@keyframes capacity-connect {
    0%,
    18%,
    100% {
        transform: translateY(-34px);
        opacity: 0;
    }
    28% {
        transform: translateY(-34px);
        opacity: 1;
    }
    54%,
    88% {
        transform: translateY(0);
        opacity: 1;
    }
    96% {
        transform: translateY(0);
        opacity: 0;
    }
}
@keyframes capacity-signal {
    0%,
    55%,
    96%,
    100% {
        opacity: 0;
    }
    60%,
    89% {
        opacity: 1;
    }
}

/* The outcome is unchanged across an implementation change, not a
   promise that the migration itself has zero downtime. */
.is-flowing [data-layer='local-storage'] {
    animation: local-storage-out 8s ease-in-out infinite;
}
.is-flowing [data-layer='cloud-storage'] {
    animation: cloud-storage-in 8s ease-in-out infinite;
}
.is-flowing [data-layer='storage-connection'] {
    animation: storage-connected 8s linear infinite;
}
.is-flowing [data-layer='storage-connection'] path {
    stroke-dasharray: 4 7;
    animation: routed-traffic 0.9s linear infinite;
}
.is-flowing [data-layer='upload-success'] {
    animation: storage-result 8s linear infinite;
}
@keyframes local-storage-out {
    0%,
    23%,
    100% {
        transform: translate(0, 0);
        opacity: 1;
    }
    43%,
    94% {
        transform: translate(31px, -24px);
        opacity: 0;
    }
    96% {
        transform: translate(0, 0);
        opacity: 0;
    }
    98% {
        transform: translate(0, 0);
        opacity: 1;
    }
}
@keyframes cloud-storage-in {
    0%,
    44%,
    100% {
        transform: translateY(-32px);
        opacity: 0;
    }
    49% {
        transform: translateY(-32px);
        opacity: 1;
    }
    64%,
    91% {
        transform: translateY(0);
        opacity: 1;
    }
    96% {
        transform: translateY(-32px);
        opacity: 0;
    }
}
@keyframes storage-connected {
    0%,
    18%,
    100% {
        opacity: 1;
    }
    22%,
    65%,
    96%,
    98% {
        opacity: 0;
    }
    70%,
    90%,
    99% {
        opacity: 1;
    }
}
@keyframes storage-result {
    0%,
    18%,
    100% {
        opacity: 1;
    }
    22%,
    72%,
    96%,
    99% {
        opacity: 0;
    }
    77%,
    90% {
        opacity: 1;
    }
}

.is-flowing [data-layer='test-condition'] {
    animation: required-condition 5s linear infinite;
}

.is-flowing [data-layer='implementation'] {
    animation: implementation-seat 5s ease-in-out infinite;
}

.is-flowing [data-layer='verification'] {
    animation: verify-output 5s ease-in-out infinite;
}

@keyframes required-condition {
    0%,
    100% {
        opacity: 0.22;
    }
    12%,
    86% {
        opacity: 1;
    }
}

@keyframes implementation-seat {
    0%,
    20%,
    100% {
        transform: translateY(-18px);
        opacity: 0.24;
    }
    43%,
    86% {
        transform: translateY(0);
        opacity: 1;
    }
}

@keyframes verify-output {
    0%,
    45%,
    100% {
        transform: translateY(-12px);
        opacity: 0;
    }
    65%,
    86% {
        transform: translateY(0);
        opacity: 1;
    }
}

.is-flowing [data-layer='aligned-sheet'] {
    animation: align-code 4.8s ease-in-out infinite;
}

@keyframes align-code {
    0%,
    14%,
    100% {
        transform: translate(19px, -16px);
        opacity: 0.68;
    }
    40%,
    83% {
        transform: translate(0, 0);
        opacity: 1;
    }
}

@media (prefers-reduced-motion: reduce) {
    .is-flowing .model-layer,
    .is-flowing .model-layer path {
        animation: none;
    }
}
</style>
