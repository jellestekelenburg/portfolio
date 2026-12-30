<script setup lang="ts">
import {
    AnimatePresence,
    motion,
    useMotionValueEvent,
    useReducedMotion,
    useScroll,
} from 'motion-v';
import { onMounted, onBeforeUnmount, ref } from 'vue';
import ArchitectureDiagram from '@/components/ArchitectureDiagram.vue';

type Principle = {
    number: string;
    title: string;
    text: string;
    keywords: string;
    label: string;
};
const props = defineProps<{ principles: Principle[]; paused: boolean }>();
const emit = defineEmits<{ 'update:paused': [value: boolean] }>();
const stage = ref<HTMLElement | null>(null);
const active = ref(0);
const wide = ref(false);
const stacked = ref(false);
const reduce = useReducedMotion();
const { scrollYProgress } = useScroll({
    target: stage,
    offset: ['start start', 'end end'],
});
let previousScrollIndex = 0;
let media: MediaQueryList | null = null;
let stackedMedia: MediaQueryList | null = null;
function updateWidth() {
    wide.value = Boolean(media?.matches);
    stacked.value = Boolean(stackedMedia?.matches);
}
useMotionValueEvent(scrollYProgress, 'change', (value) => {
    if (!wide.value || reduce.value || !props.principles.length) return;
    const index = Math.min(
        props.principles.length - 1,
        Math.max(0, Math.floor(value * props.principles.length)),
    );
    if (index !== previousScrollIndex) {
        active.value = index;
        previousScrollIndex = index;
    }
});
function choose(index: number) {
    active.value = index;
}
onMounted(() => {
    media = window.matchMedia('(min-width: 1000px) and (min-height: 780px)');
    stackedMedia = window.matchMedia('(max-width: 899px)');
    updateWidth();
    media.addEventListener('change', updateWidth);
    stackedMedia.addEventListener('change', updateWidth);
});
onBeforeUnmount(() => {
    media?.removeEventListener('change', updateWidth);
    stackedMedia?.removeEventListener('change', updateWidth);
});
</script>

<template>
    <section
        ref="stage"
        class="principle-stage"
        :class="{ 'principle-stage--scroll': wide && !reduce }"
        aria-label="Engineering principles"
    >
        <div class="principle-sticky">
            <ArchitectureDiagram
                v-if="!stacked"
                :active="active"
                :paused="paused"
                @update:paused="emit('update:paused', $event)"
            />
            <div class="principle-list">
                <div
                    v-for="(principle, index) in principles"
                    :key="principle.number"
                    :class="[
                        'principle-entry',
                        { 'is-active': active === index },
                    ]"
                >
                    <h3>
                        <button
                            :id="`principle-button-${index}`"
                            type="button"
                            class="principle-toggle"
                            :aria-expanded="active === index"
                            :aria-controls="`principle-panel-${index}`"
                            @click="choose(index)"
                        >
                            <span>{{ principle.title }}</span><span
                                class="principle-indicator"
                                aria-hidden="true"
                                >{{ active === index ? '−' : '+' }}</span
                            >
                        </button>
                    </h3>
                    <AnimatePresence :initial="false">
                        <motion.div
                            v-if="active === index"
                            :id="`principle-panel-${index}`"
                            role="region"
                            :aria-labelledby="`principle-button-${index}`"
                            class="principle-panel"
                            :initial="
                                reduce ? false : { opacity: 0, height: 0 }
                            "
                            :animate="{ opacity: 1, height: 'auto' }"
                            :exit="
                                reduce
                                    ? { opacity: 1 }
                                    : { opacity: 0, height: 0 }
                            "
                            :transition="{
                                duration: reduce ? 0 : 0.4,
                                ease: [0.22, 1, 0.36, 1],
                            }"
                        >
                            <p>{{ principle.text }}</p>
                            <ArchitectureDiagram
                                v-if="stacked"
                                :active="index"
                                :paused="paused"
                                @update:paused="emit('update:paused', $event)"
                            />
                            <div class="principle-keywords">
                                <span class="architecture-square" />
                                {{ principle.keywords }}
                            </div>
                        </motion.div>
                    </AnimatePresence>
                </div>
            </div>
        </div>
    </section>
</template>
