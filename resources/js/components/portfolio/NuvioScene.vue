<script setup lang="ts">
import { computed } from 'vue';

type Decision = 'batch' | 'multipart' | 'complete';

const props = defineProps<{ stage: Decision; progress: number }>();

const descriptions = {
    batch: 'Twelve individual files come together in two batches of ten and two.',
    multipart: 'One large file separates into five illustrative parts.',
    complete: 'Three files move into their destination folder.',
};

const description = computed(() => descriptions[props.stage]);
const progress = computed(() => Math.max(0, Math.min(1, props.progress)));

function interpolate(from: number, to: number) {
    return from + (to - from) * progress.value;
}

function paperPosition(index: number) {
    const secondBatch = index >= 10;
    const stackIndex = secondBatch ? index - 10 : index;

    return {
        '--x': `${interpolate(18 + (index % 4) * 21, secondBatch ? 73 : 34)}%`,
        '--y': `${interpolate(18 + Math.floor(index / 4) * 32, 50)}%`,
        '--z': `${interpolate(4, stackIndex * 5 + 2)}px`,
        '--tilt': `${interpolate(0, ((stackIndex % 3) - 1) * 2)}deg`,
    };
}
</script>

<template>
    <div
        role="img"
        :aria-label="description"
        class="nuvio-scene relative isolate aspect-[4/3] w-full overflow-hidden nav:aspect-[5/4]"
        :data-scene="stage"
        :data-progress="progress.toFixed(3)"
    >
        <div :key="stage" class="nuvio-scene__world" aria-hidden="true">
            <template v-if="stage === 'batch'">
                <span
                    v-for="index in 12"
                    :key="index"
                    class="nuvio-file"
                    :class="{ 'nuvio-file--blue': index > 10 }"
                    :style="paperPosition(index - 1)"
                />
            </template>

            <template v-else-if="stage === 'multipart'">
                <span
                    v-for="index in 5"
                    :key="index"
                    class="nuvio-part"
                    :style="{
                        '--x': `${interpolate(30 + (index - 1) * 10, 12 + (index - 1) * 19)}%`,
                        '--z': `${interpolate(4, 12 + index * 6)}px`,
                    }"
                />
            </template>

            <template v-else>
                <div class="nuvio-folder">
                    <span class="nuvio-folder__back" />
                    <span class="nuvio-folder__front" />
                </div>
                <span
                    v-for="index in 3"
                    :key="index"
                    class="nuvio-file nuvio-file--folder"
                    :style="{
                        '--x': `${26 + (index - 1) * 24}%`,
                        '--y': `${interpolate(8, 49)}%`,
                        '--z': `${interpolate(48, 16)}px`,
                        '--tilt': '0deg',
                    }"
                />
            </template>
        </div>
    </div>
</template>
