<script setup lang="ts">
import { useMotionValueEvent, useReducedMotion, useScroll } from 'motion-v';
import { computed, ref } from 'vue';

const props = defineProps<{ text: string }>();
const element = ref<HTMLElement | null>(null);
const reducedMotion = useReducedMotion();
const words = computed(() => props.text.split(' '));
const progress = ref(0);
const { scrollYProgress } = useScroll({
    target: element,
    offset: ['start 90%', 'end 38%'],
});
useMotionValueEvent(scrollYProgress, 'change', (value) => {
    progress.value = value;
});

function opacity(index: number) {
    if (reducedMotion.value) return 1;
    const threshold = (index / Math.max(1, words.value.length - 1)) * 0.88;
    return (
        0.52 +
        0.48 * Math.max(0, Math.min(1, (progress.value - threshold) * 8 + 0.12))
    );
}
</script>

<template>
    <p
        ref="element"
        class="scroll-words mx-auto mt-8 max-w-[930px] text-[21px] leading-[1.48] tracking-[-0.03em] text-portfolio-paper nav:mt-[45px] nav:text-[clamp(22px,2.5vw,36px)] split:mt-[65px]"
    >
        <span class="sr-only">{{ text }}</span>
        <span
            v-for="(word, index) in words"
            :key="index"
            aria-hidden="true"
            :style="{ opacity: opacity(index) }"
            >{{ word }}{{ index < words.length - 1 ? ' ' : '' }}</span
        >
    </p>
</template>
