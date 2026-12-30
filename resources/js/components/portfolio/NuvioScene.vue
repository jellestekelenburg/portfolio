<script setup lang="ts">
import { useIntersectionObserver, useMediaQuery } from '@vueuse/core';
import { computed, ref } from 'vue';

type NuvioStage = 'select' | 'batch' | 'transfer' | 'multipart' | 'complete';

const props = defineProps<{ stage: NuvioStage; paused: boolean }>();
const scene = ref<HTMLElement | null>(null);
const visible = ref(false);
const reduced = useMediaQuery('(prefers-reduced-motion: reduce)');
const moving = computed(() => visible.value && !props.paused && !reduced.value);

const descriptions: Record<NuvioStage, string> = {
    select: 'Twelve separate files arranged on a plane.',
    batch: 'The files are grouped into two trays, ten in the first and two in the second.',
    transfer: 'Two groups of files move towards cloud storage.',
    multipart: 'One large file is split into five smaller parts.',
    complete: 'Stored files are arranged in a folder.',
};

useIntersectionObserver(scene, ([entry]) => {
    visible.value = entry?.isIntersecting ?? false;
});
</script>

<template>
    <div
        ref="scene"
        role="img"
        :aria-label="descriptions[stage]"
        class="nuvio-scene relative aspect-[16/10] w-full overflow-hidden"
        :class="{ 'is-moving': moving }"
        :data-scene="stage"
    >
        <div class="nuvio-scene__world" aria-hidden="true">
            <div
                v-if="stage === 'select'"
                class="nuvio-files grid size-full grid-cols-4 gap-[6%]"
            >
                <span
                    v-for="index in 12"
                    :key="index"
                    class="nuvio-file"
                    :style="{ '--phase': `${index * 0.09}s` }"
                />
            </div>

            <div
                v-else-if="stage === 'batch'"
                class="grid size-full grid-cols-[2.5fr_1fr] items-center gap-[5%]"
            >
                <div class="nuvio-tray grid grid-cols-5 gap-[6%] p-[8%]">
                    <span
                        v-for="index in 10"
                        :key="index"
                        class="nuvio-file"
                        :style="{ '--phase': `${index * 0.08}s` }"
                    />
                </div>
                <div class="nuvio-tray grid grid-cols-2 gap-2 p-[12%]">
                    <span
                        v-for="index in 2"
                        :key="index"
                        class="nuvio-file"
                        :style="{ '--phase': `${0.8 + index * 0.08}s` }"
                    />
                </div>
            </div>

            <div
                v-else-if="stage === 'transfer'"
                class="nuvio-transfer grid size-full grid-cols-[3fr_1fr] items-center gap-[8%]"
            >
                <div class="flex flex-col gap-6">
                    <div
                        v-for="lane in 2"
                        :key="lane"
                        class="nuvio-track relative h-9 border border-dashed border-[#4b5c29]"
                    >
                        <span
                            class="nuvio-packet absolute top-1 bottom-1 left-1 w-1/4 border border-portfolio-accent bg-[#4b6316]"
                            :style="{ '--phase': `${lane * 0.55}s` }"
                        />
                    </div>
                </div>
                <div
                    class="nuvio-storage grid aspect-square place-items-center border border-portfolio-accent bg-[#212e0c]"
                >
                    <span
                        class="size-[35%] border border-portfolio-accent bg-[#304619]"
                    />
                </div>
            </div>

            <div
                v-else-if="stage === 'multipart'"
                class="grid size-full grid-cols-[1fr_auto_1.6fr] items-center gap-[6%]"
            >
                <div class="nuvio-file nuvio-file--large" />
                <span class="font-grotesk text-portfolio-accent">→</span>
                <div class="grid grid-cols-5 gap-[7%]">
                    <span
                        v-for="index in 5"
                        :key="index"
                        class="nuvio-part"
                        :style="{ '--phase': `${index * 0.2}s` }"
                    />
                </div>
            </div>

            <div v-else class="grid size-full place-items-center">
                <div class="nuvio-folder relative aspect-[4/3] w-3/4">
                    <span
                        class="nuvio-folder__back absolute inset-0 rounded-sm border border-[#607631] bg-[#18220c]"
                    />
                    <div
                        class="nuvio-folder__files absolute inset-x-[14%] top-[13%] grid grid-cols-3 gap-[7%]"
                    >
                        <span
                            v-for="index in 3"
                            :key="index"
                            class="nuvio-file"
                            :style="{ '--phase': `${index * 0.12}s` }"
                        />
                    </div>
                    <span
                        class="nuvio-folder__front absolute inset-x-0 bottom-0 h-[55%] rounded-sm border border-portfolio-accent bg-[#283812]"
                    />
                    <span
                        class="nuvio-folder__check absolute right-[8%] bottom-[10%] grid size-8 place-items-center border border-portfolio-accent bg-portfolio-accent text-xl text-portfolio-ink"
                        >✓</span
                    >
                </div>
            </div>
        </div>
    </div>
</template>
