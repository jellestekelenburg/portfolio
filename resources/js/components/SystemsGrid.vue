<script setup lang="ts">
import { useMotionValueEvent, useReducedMotion, useScroll } from 'motion-v';
import { onBeforeUnmount, onMounted, ref, watch } from 'vue';

const props = withDefaults(
    defineProps<{ variant?: 'hero' | 'contact'; paused?: boolean }>(),
    {
        variant: 'hero',
        paused: false,
    },
);

const canvas = ref<HTMLCanvasElement | null>(null);
const reducedMotion = useReducedMotion();
const { scrollYProgress } = useScroll({
    target: canvas,
    offset: ['start end', 'end start'],
});
let context: CanvasRenderingContext2D | null = null;
let resizeObserver: ResizeObserver | null = null;
let intersectionObserver: IntersectionObserver | null = null;
let frame = 0;
let visible = false;
let width = 0;
let height = 0;
let step = 6;
let scale = 1;
let progress = 0;
let time = 0;
let previous = 0;
let lastDraw = 0;

// A deterministic square lattice samples two illuminated, deforming volumes.
// This is drawn directly rather than embedding a video or external artwork.
function draw() {
    if (!context || width === 0 || height === 0) return;
    const ctx = context;
    ctx.clearRect(0, 0, width, height);
    const t = time / 1000;
    const hero = props.variant === 'hero';
    const size = Math.min(width, height);
    const ax = width * (hero ? 0.46 : 0.37) + Math.sin(t * 0.25) * size * 0.035;
    const ay = height * (hero ? 0.66 : 0.67);
    const bx = width * (hero ? 0.84 : 0.73) + Math.cos(t * 0.18) * size * 0.06;
    const by = height * (hero ? 0.55 : 0.5);
    const ar = size * (hero ? 0.38 : 0.44);
    const br = size * (hero ? 0.47 : 0.46);
    const gain = 0.65 + progress * 0.45;

    for (let y = step / 2; y < height; y += step) {
        for (let x = step / 2; x < width; x += step) {
            const ua = (x - ax) / ar;
            const va = (y - ay) / ar;
            const ub = (x - bx) / br;
            const vb = (y - by) / br;
            const a =
                1 -
                ua * ua -
                va * va +
                0.105 * Math.sin(ua * 5 + va * 3 + t * 0.52);
            const b =
                1 -
                ub * ub -
                vb * vb +
                0.14 * Math.sin(ub * 4 - vb * 4 - t * 0.38);
            if (a <= 0 && b <= 0) continue;

            const front =
                a > 0 &&
                (b <= 0 ||
                    Math.sqrt(Math.max(a, 0)) + 0.24 >
                        Math.sqrt(Math.max(b, 0)));
            const u = front ? ua : ub;
            const v = front ? va : vb;
            const depth = Math.sqrt(Math.max(front ? a : b, 0));
            // Oblique light and two interference bands create a dimensional,
            // flowing surface without a flat gridded rectangle.
            const diffuse = Math.max(
                0,
                depth * 0.68 - u * 0.32 - v * 0.32 + 0.12,
            );
            const band =
                0.54 +
                0.46 * Math.sin(u * 7.3 + v * 4.7 + depth * 4.4 - t * 0.67);
            const cross = 0.66 + 0.34 * Math.sin(v * 8.5 - u * 3.2 + t * 0.44);
            const light = Math.max(0, diffuse * (0.32 + band * cross * 0.68));
            const edge = Math.min(1, depth * 3.1);
            const fade = hero
                ? Math.min(1, Math.max(0, (x / width - 0.02) * 2.5))
                : 1;
            if (light * edge * fade < 0.075) continue;
            const square = Math.max(0.7, step * (0.19 + light * 0.39));
            ctx.globalAlpha = Math.min(
                1,
                (front ? 0.91 : gain) * light * edge * fade,
            );
            ctx.fillStyle = front && hero ? '#edf3ee' : '#c6ff33';
            ctx.fillRect(
                Math.round(x - square / 2),
                Math.round(y - square / 2),
                square,
                square,
            );
        }
    }
    ctx.globalAlpha = 1;
}

function stop() {
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
    previous = 0;
}

function tick(now: number) {
    if (!visible || props.paused || reducedMotion.value || document.hidden) {
        stop();
        return;
    }
    if (previous) time += Math.min(now - previous, 80);
    previous = now;
    if (now - lastDraw >= 32) {
        draw();
        lastDraw = now;
    }
    frame = requestAnimationFrame(tick);
}

function synchronize() {
    stop();
    draw();
    if (visible && !props.paused && !reducedMotion.value && !document.hidden)
        frame = requestAnimationFrame(tick);
}

function resize() {
    const element = canvas.value;
    if (!element || !context) return;
    width = element.clientWidth;
    height = element.clientHeight;
    scale = Math.min(window.devicePixelRatio || 1, 1.5);
    step = width < 500 ? 4.5 : 6;
    element.width = Math.max(1, Math.floor(width * scale));
    element.height = Math.max(1, Math.floor(height * scale));
    context.setTransform(scale, 0, 0, scale, 0, 0);
    draw();
}

useMotionValueEvent(scrollYProgress, 'change', (latest) => {
    progress = Math.max(0, Math.min(1, latest));
    if (!props.paused && !reducedMotion.value && !frame) draw();
});

watch([() => props.paused, reducedMotion], synchronize);
onMounted(() => {
    if (!canvas.value) return;
    context = canvas.value.getContext('2d');
    if (!context) return;
    resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(canvas.value);
    intersectionObserver = new IntersectionObserver(([entry]) => {
        visible = Boolean(entry?.isIntersecting);
        synchronize();
    });
    intersectionObserver.observe(canvas.value);
    document.addEventListener('visibilitychange', synchronize);
    resize();
});
onBeforeUnmount(() => {
    stop();
    resizeObserver?.disconnect();
    intersectionObserver?.disconnect();
    document.removeEventListener('visibilitychange', synchronize);
});
</script>

<template>
    <canvas
        ref="canvas"
        :class="[
            'systems-field block h-full w-full',
            `systems-field--${variant}`,
        ]"
        aria-hidden="true"
    />
</template>
