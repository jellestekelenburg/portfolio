<script setup lang="ts">
import { useDocumentVisibility, useIntersectionObserver } from '@vueuse/core';
import { useReducedMotion } from 'motion-v';
import { computed, ref } from 'vue';
import PrincipleModel from '@/components/PrincipleModel.vue';

const props = defineProps<{ active: number }>();
const figure = ref<HTMLElement | null>(null);
const inView = ref(false);
const reducedMotion = useReducedMotion();
const documentVisibility = useDocumentVisibility();

useIntersectionObserver(
    figure,
    ([entry]) => {
        inView.value = entry?.isIntersecting ?? false;
    },
    { threshold: 0.1 },
);

const flowing = computed(
    () =>
        inView.value &&
        !reducedMotion.value &&
        documentVisibility.value === 'visible',
);

const scenes = [
    {
        name: '01 / Trust boundary',
        caption:
            'Two requests, one authorization boundary. Only the permitted request reaches protected data.',
    },
    {
        name: '02 / Independent capacity',
        caption:
            'As requests increase, another server joins the same pool. Only once it is connected does the load balancer send it traffic.',
    },
    {
        name: '03 / Stable contract',
        caption:
            'A file upload works with local storage today and cloud storage tomorrow. The implementation changes, not the upload interface.',
    },
    {
        name: '04 / Behavior first',
        caption:
            'The test expects three saved files. Two is a failure, however clever the implementation. Make the test pass before optimizing.',
    },
    {
        name: '05 / Shared context',
        caption:
            'Code sheets align to one consistent structure, giving people and AI the same context.',
    },
];

const scene = computed(() => scenes[props.active] ?? scenes[0]!);
</script>

<template>
    <figure
        ref="figure"
        class="architecture-visual relative m-0 grid min-h-0 min-w-0 auto-rows-auto content-center justify-items-stretch gap-6 self-stretch overflow-hidden py-6"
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
        <div class="architecture-detail">
            <p
                class="architecture-description max-w-[50ch] text-[clamp(14px,1.15vw,17px)] leading-[1.55] text-[#b3b9b3]"
            >
                {{ scene.caption }}
            </p>
        </div>
    </figure>
</template>
