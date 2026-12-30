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
        class="principle-stage relative"
        :class="{ 'principle-stage--scroll': wide && !reduce }"
        aria-label="Engineering principles"
    >
        <div
            class="principle-sticky grid items-center border-y border-portfolio-line split:min-h-[650px] split:grid-cols-2"
        >
            <ArchitectureDiagram
                v-if="!stacked"
                :active="active"
                :paused="paused"
                @update:paused="emit('update:paused', $event)"
            />
            <div
                class="principle-list flex min-h-full flex-col justify-center pt-5 split:border-l split:border-portfolio-line split:py-[60px]"
            >
                <div
                    v-for="(principle, index) in principles"
                    :key="principle.number"
                    :class="[
                        'principle-entry group border-b border-portfolio-line transition-colors duration-250 first:border-t max-split:last:border-b-0',
                        {
                            'is-active -mt-px border-y border-[#66851e]':
                                active === index,
                        },
                    ]"
                >
                    <h3>
                        <button
                            :id="`principle-button-${index}`"
                            type="button"
                            class="principle-toggle flex min-h-16 w-full cursor-pointer items-center justify-between gap-5 bg-transparent px-[clamp(22px,3vw,44px)] py-5 text-left text-[22px] leading-[1.24] tracking-[-0.03em] text-[#7f8580] transition-colors duration-250 hover:bg-[#0d1108] hover:text-portfolio-paper aria-expanded:bg-[#0d1108] aria-expanded:text-portfolio-paper nav:min-h-[75px] nav:py-6 nav:text-[clamp(20px,2vw,29px)]"
                            :aria-expanded="active === index"
                            :aria-controls="`principle-panel-${index}`"
                            @click="choose(index)"
                        >
                            <span>{{ principle.title }}</span><span
                                class="principle-indicator font-grotesk text-xl text-[#7c826f] group-[.is-active]:text-portfolio-accent"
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
                            class="principle-panel overflow-hidden border-t border-[#39491b]"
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
                            <p
                                class="max-w-[790px] px-[clamp(22px,3vw,44px)] py-5 text-base leading-[1.6] text-[#b3b9b3] nav:pt-[25px] nav:pb-[30px] nav:text-[clamp(16px,1.35vw,19px)]"
                            >
                                {{ principle.text }}
                            </p>
                            <ArchitectureDiagram
                                v-if="stacked"
                                :active="index"
                                :paused="paused"
                                @update:paused="emit('update:paused', $event)"
                            />
                            <div
                                class="principle-keywords flex items-center gap-2.5 border-t border-[#39491b] bg-[#171e0b] px-[clamp(22px,3vw,44px)] py-[13px] font-grotesk text-xs leading-normal text-portfolio-accent"
                            >
                                <span
                                    class="architecture-square inline-block size-[9px] shrink-0 bg-portfolio-accent"
                                />
                                {{ principle.keywords }}
                            </div>
                        </motion.div>
                    </AnimatePresence>
                </div>
            </div>
        </div>
    </section>
</template>
