<script setup lang="ts">
import { ArrowRight, RotateCcw } from 'lucide-vue-next';
import { computed, ref } from 'vue';
import NuvioScene from '@/components/portfolio/NuvioScene.vue';

const decisions = [
    {
        stage: 'batch',
        title: 'Many small files',
        text: 'Sending every file separately means repeating the same work. I chose to send small files together, in bounded groups, keeping the upload manageable without making the user think about limits.',
        action: 'Group the files',
        before: '12 separate files',
        after: '2 batches, same 12 files',
    },
    {
        stage: 'multipart',
        title: 'One large file',
        text: 'Large files need a different approach. I let the browser transfer smaller parts directly to storage. Laravel coordinates the operation rather than carrying the entire file through the application.',
        action: 'Separate the parts',
        before: '1 large file',
        after: '5 illustrative parts',
    },
    {
        stage: 'complete',
        title: 'A consistent folder',
        text: 'An upload is only useful if the result is in the right place. I verify completed large objects and coordinate changes to the folder tree so simultaneous operations do not casually overwrite each other.',
        action: 'Place the files',
        before: 'Files awaiting registration',
        after: 'Files in their destination folder',
    },
] as const;

const selected = ref(0);
const transformed = ref(false);
const decision = computed(() => decisions[selected.value]!);

function choose(index: number) {
    if (selected.value !== index) {
        transformed.value = false;
        selected.value = index;
    }
}
</script>

<template>
    <div
        class="grid items-center gap-8 split:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] split:gap-[clamp(40px,7vw,100px)]"
    >
        <div>
            <div role="group" aria-label="Explore the upload decisions">
                <div
                    v-for="(item, index) in decisions"
                    :key="item.stage"
                    class="border-t border-portfolio-line last:border-b"
                >
                    <button
                        type="button"
                        :aria-pressed="selected === index"
                        :aria-controls="'decision-' + item.stage"
                        class="flex min-h-[64px] w-full items-center gap-4 py-4 text-left text-[clamp(18px,2vw,24px)] leading-tight tracking-[-0.025em] hover:text-portfolio-paper"
                        :class="
                            selected === index
                                ? 'text-portfolio-paper'
                                : 'text-portfolio-muted'
                        "
                        @click="choose(index)"
                    >
                        <span
                            class="font-grotesk text-xs"
                            :class="
                                selected === index
                                    ? 'text-portfolio-accent'
                                    : 'text-portfolio-muted'
                            "
                            >0{{ index + 1 }}</span
                        >
                        <span class="flex-1">{{ item.title }}</span>
                        <ArrowRight
                            :size="17"
                            aria-hidden="true"
                            :class="
                                selected === index
                                    ? 'text-portfolio-accent'
                                    : 'opacity-35'
                            "
                        />
                    </button>
                    <p
                        :id="'decision-' + item.stage"
                        v-show="selected === index"
                        class="pb-6 pl-8 text-base leading-relaxed text-portfolio-muted"
                    >
                        {{ item.text }}
                    </p>
                </div>
            </div>
        </div>
        <div id="nuvio-interaction" class="min-w-0">
            <NuvioScene :stage="decision.stage" :transformed="transformed" />
            <div class="flex flex-col items-center gap-3 pb-3 text-center">
                <p
                    aria-live="polite"
                    class="font-grotesk text-xs text-portfolio-muted"
                >
                    {{ transformed ? decision.after : decision.before }}
                </p>
                <button
                    type="button"
                    class="inline-flex min-h-11 items-center gap-2 text-sm text-portfolio-accent hover:underline"
                    @click="transformed = !transformed"
                >
                    <RotateCcw
                        v-if="transformed"
                        :size="15"
                        aria-hidden="true"
                    />
                    <ArrowRight v-else :size="15" aria-hidden="true" />
                    {{ transformed ? 'Reset example' : decision.action }}
                </button>
            </div>
        </div>
    </div>
</template>
