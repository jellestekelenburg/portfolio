<script setup lang="ts">
import {
    useIntersectionObserver,
    useIntervalFn,
    useMediaQuery,
} from '@vueuse/core';
import { Pause, Play } from 'lucide-vue-next';
import { computed, ref, watch } from 'vue';
import NuvioScene from '@/components/portfolio/NuvioScene.vue';

const props = defineProps<{ paused: boolean }>();
const emit = defineEmits<{ 'update:paused': [value: boolean] }>();

const stages = [
    { scene: 'select', label: 'Select files' },
    { scene: 'batch', label: 'Group into batches' },
    { scene: 'transfer', label: 'Send to storage' },
    { scene: 'complete', label: 'Ready to organize' },
] as const;

const index = ref(0);
const preview = ref<HTMLElement | null>(null);
const visible = ref(false);
const reduced = useMediaQuery('(prefers-reduced-motion: reduce)');
const active = computed(() =>
    reduced.value ? stages[1]! : stages[index.value]!,
);

useIntersectionObserver(preview, ([entry]) => {
    visible.value = entry?.isIntersecting ?? false;
});

const { pause, resume, isActive } = useIntervalFn(
    () => {
        index.value = (index.value + 1) % stages.length;
    },
    4000,
    { immediate: false },
);

watch(
    [visible, reduced, () => props.paused],
    ([inView, reduceMotion, paused]) => {
        if (inView && !reduceMotion && !paused) resume();
        else pause();
    },
    { immediate: true },
);
</script>

<template>
    <figure
        ref="preview"
        :data-stage="active.scene"
        :data-playing="isActive"
        class="nuvio-preview relative w-full max-w-[650px] overflow-hidden border border-portfolio-line bg-[#080a06]"
    >
        <div class="relative aspect-[16/10] overflow-hidden">
            <Transition name="nuvio-slide">
                <div :key="active.scene" class="absolute inset-0">
                    <NuvioScene :stage="active.scene" :paused="paused" />
                </div>
            </Transition>
        </div>
        <figcaption
            class="flex min-h-[50px] items-center justify-between gap-3 border-t border-portfolio-line px-3 py-2 nav:px-5"
        >
            <span
                class="flex min-w-0 items-center gap-2 font-grotesk text-xs text-portfolio-secondary"
            >
                <span
                    class="size-[6px] shrink-0 bg-portfolio-accent"
                    aria-hidden="true"
                />
                {{ active.label }}
            </span>
            <div class="flex shrink-0 items-center gap-3">
                <div class="flex gap-1.5" aria-hidden="true">
                    <span
                        v-for="stage in stages"
                        :key="stage.scene"
                        class="size-[6px] transition-colors"
                        :class="
                            active.scene === stage.scene
                                ? 'bg-portfolio-accent'
                                : 'bg-[#333b29]'
                        "
                    />
                </div>
                <button
                    v-if="!reduced"
                    type="button"
                    class="grid size-11 cursor-pointer place-items-center text-portfolio-muted hover:text-portfolio-accent"
                    :aria-label="
                        paused
                            ? 'Resume upload preview'
                            : 'Pause upload preview'
                    "
                    :aria-pressed="paused"
                    @click="emit('update:paused', !paused)"
                >
                    <Play v-if="paused" :size="14" aria-hidden="true" /><Pause
                        v-else
                        :size="14"
                        aria-hidden="true"
                    />
                </button>
            </div>
        </figcaption>
    </figure>
</template>
