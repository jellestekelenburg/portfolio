<script setup lang="ts">
import { useIntersectionObserver } from '@vueuse/core';
import { useReducedMotion } from 'motion-v';
import { computed, ref } from 'vue';
import PrincipleModel from '@/components/PrincipleModel.vue';

const props = defineProps<{ active: number; paused: boolean }>();
const emit = defineEmits<{ 'update:paused': [value: boolean] }>();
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

const scenes = [
    {
        name: '01 / Trust boundary',
        caption:
            'Layered defenses protect the core. Identity, permission and safe data handling each serve a distinct purpose.',
    },
    {
        name: '02 / Independent capacity',
        caption:
            'Independent units share a foundation. Add capacity without disturbing the rest of the system.',
    },
    {
        name: '03 / Stable contract',
        caption:
            'Keep the foundation and its boundaries stable. Replace the internal layers as needs and technology change.',
    },
    {
        name: '04 / Behavior first',
        caption:
            'Tests establish the foundation, implementation builds on it and verification confirms the result before optimization.',
    },
    {
        name: '05 / Shared context',
        caption:
            'Consistent structure and conventions carry the same intent through every layer, for human and AI readers alike.',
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
            <span class="flex items-center gap-2 text-portfolio-accent">
                <span
                    class="inline-block size-[9px] shrink-0 bg-portfolio-accent"
                />
                Engineering studies
            </span>
            <span>{{ scene.name }}</span>
        </figcaption>
        <div
            class="architecture-svg relative aspect-[420/330] w-full overflow-hidden"
            aria-hidden="true"
        >
            <Transition name="model-scene">
                <PrincipleModel
                    :key="active"
                    :active="active"
                    :flowing="flowing"
                    class="absolute inset-0"
                />
            </Transition>
        </div>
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
                class="min-h-11 cursor-pointer border border-portfolio-line bg-transparent px-2.5 py-[7px] font-grotesk text-[11px] whitespace-nowrap text-portfolio-muted hover:border-portfolio-accent hover:text-portfolio-accent aria-pressed:border-portfolio-accent aria-pressed:text-portfolio-accent nav:min-h-9"
                :aria-pressed="paused"
                @click="emit('update:paused', !paused)"
            >
                {{ paused ? 'Resume flow' : 'Pause flow' }}
            </button>
        </div>
    </figure>
</template>
