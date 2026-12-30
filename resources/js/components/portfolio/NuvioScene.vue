<script setup lang="ts">
import { computed } from 'vue';

type Decision = 'batch' | 'multipart' | 'complete';

const props = defineProps<{ stage: Decision; transformed: boolean }>();

const descriptions = {
    batch: [
        'Twelve individual files.',
        'The same twelve files, grouped into two batches of ten and two.',
    ],
    multipart: [
        'One large file.',
        'The large file separated into five illustrative parts.',
    ],
    complete: [
        'Three files waiting to be registered.',
        'The three files inside their destination folder.',
    ],
};

const description = computed(
    () => descriptions[props.stage][props.transformed ? 1 : 0],
);

function paperPosition(index: number) {
    const grouped = props.transformed;
    const secondBatch = index >= 10;
    const stackIndex = secondBatch ? index - 10 : index;

    return {
        '--x': grouped
            ? secondBatch
                ? '73%'
                : '34%'
            : `${18 + (index % 4) * 21}%`,
        '--y': grouped ? '50%' : `${18 + Math.floor(index / 4) * 32}%`,
        '--z': grouped ? `${stackIndex * 5 + 2}px` : '4px',
        '--tilt': grouped ? `${((stackIndex % 3) - 1) * 2}deg` : '0deg',
    };
}
</script>

<template>
    <div
        role="img"
        :aria-label="description"
        class="nuvio-scene relative isolate aspect-[4/3] w-full overflow-hidden nav:aspect-[5/4]"
        :data-scene="stage"
        :data-transformed="transformed"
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
                        '--x': transformed
                            ? `${12 + (index - 1) * 19}%`
                            : `${30 + (index - 1) * 10}%`,
                        '--z': transformed ? `${12 + index * 6}px` : '4px',
                        '--part': index,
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
                        '--y': transformed ? '49%' : '8%',
                        '--z': transformed ? '16px' : '48px',
                        '--tilt': '0deg',
                    }"
                />
            </template>
        </div>
    </div>
</template>
