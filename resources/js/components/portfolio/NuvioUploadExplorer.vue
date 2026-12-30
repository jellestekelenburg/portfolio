<script setup lang="ts">
import { useIntersectionObserver } from '@vueuse/core';
import { computed, ref } from 'vue';

const props = defineProps<{ paused: boolean }>();

type Mode = 'batch' | 'multipart';

const modes = [
    { value: 'batch', label: 'Small files', example: '12 × 2 MiB photos' },
    { value: 'multipart', label: 'Large file', example: '1 × 80 MiB video' },
] as const;

const examples = {
    batch: {
        plan: '2 planned batches',
        planDetail: '10 files (20 MiB) + 2 files (4 MiB)',
        transfer: 'Browser → Laravel → S3',
        transferDetail:
            'The application receives each planned batch and stores its files in S3.',
        units: ['20 MiB', '4 MiB'],
        unitLabel: 'Batch',
        commit: 'Register each stored file',
        commitDetail:
            'Each file is added to the folder tree inside a locked database transaction.',
        source: 'https://github.com/jellestekelenburg/Nuvio/blob/main/app/Services/UploadBatchService.php',
    },
    multipart: {
        plan: '5 planned parts',
        planDetail: '80 MiB ÷ 16 MiB per part',
        transfer: 'Browser → S3',
        transferDetail:
            'Laravel signs temporary part URLs; the file payload goes directly to object storage.',
        units: Array.from({ length: 5 }, () => '16 MiB'),
        unitLabel: 'Part',
        commit: 'Complete and verify the object',
        commitDetail:
            'The application checks the stored size and registers the completed file under a lock.',
        source: 'https://github.com/jellestekelenburg/Nuvio/blob/main/app/Services/UploadMultipartService.php',
    },
} as const;

const mode = ref<Mode>('batch');
const selected = computed(() => examples[mode.value]);
const explorer = ref<HTMLElement | null>(null);
const inView = ref(false);

useIntersectionObserver(explorer, ([entry]) => {
    inView.value = entry?.isIntersecting ?? false;
});
</script>

<template>
    <section
        ref="explorer"
        aria-labelledby="nuvio-explorer-title"
        class="nuvio-explorer border-t border-portfolio-line bg-[#090b07] px-(--gutter) py-8 split:col-span-2 split:py-12"
        :class="{ 'is-running': inView && !props.paused }"
    >
        <div class="mx-auto max-w-[1330px]">
            <div
                class="flex flex-col gap-5 split:flex-row split:items-end split:justify-between"
            >
                <div>
                    <p
                        class="mb-3 flex items-center gap-2 eyebrow text-portfolio-accent"
                    >
                        <span
                            class="size-[7px] shrink-0 bg-portfolio-accent"
                            aria-hidden="true"
                        />
                        Under the hood / Upload planning
                    </p>
                    <h3
                        id="nuvio-explorer-title"
                        class="text-[clamp(25px,3vw,40px)] leading-tight"
                    >
                        One upload. Two paths.
                    </h3>
                    <p class="mt-2 max-w-[54ch] text-sm text-portfolio-muted">
                        Nuvio plans the transfer before sending file contents.
                        Files at or above 30 MiB use multipart; smaller files
                        are grouped into requests.
                    </p>
                </div>
                <div
                    role="group"
                    aria-label="Choose an upload example"
                    class="grid w-full max-w-[420px] grid-cols-2 border border-portfolio-line split:w-auto"
                >
                    <button
                        v-for="option in modes"
                        :key="option.value"
                        type="button"
                        :aria-pressed="mode === option.value"
                        class="flex min-h-[64px] cursor-pointer flex-col justify-center gap-1 border-r border-portfolio-line px-3 py-2 text-left transition-colors last:border-r-0 hover:bg-[#141909] aria-pressed:bg-[#171e0b] aria-pressed:text-portfolio-accent nav:px-5"
                        @click="mode = option.value"
                    >
                        <span
                            class="flex items-center gap-2 text-sm font-medium"
                        >
                            <span
                                class="size-[6px] shrink-0 border border-current"
                                :class="{ 'bg-current': mode === option.value }"
                                aria-hidden="true"
                            />
                            {{ option.label }}
                        </span>
                        <span
                            class="text-[11px] leading-normal text-portfolio-muted"
                            >{{ option.example }}</span
                        >
                    </button>
                </div>
            </div>

            <p class="sr-only" role="status">
                {{ selected.plan }}. {{ selected.transfer }}.
            </p>
            <div
                class="nuvio-flow mt-7 grid border border-portfolio-line split:grid-cols-[1fr_1.2fr_1fr]"
            >
                <div
                    class="relative min-w-0 border-b border-portfolio-line p-4 nav:p-6 split:border-r split:border-b-0"
                >
                    <p class="flex items-center justify-between gap-3 eyebrow">
                        <span>01 / Plan</span
                        ><span
                            class="size-[6px] bg-portfolio-accent"
                            aria-hidden="true"
                        />
                    </p>
                    <h4
                        class="mt-4 font-sans text-[19px] leading-tight font-medium text-portfolio-paper"
                    >
                        {{ selected.plan }}
                    </h4>
                    <p
                        class="mt-2 text-sm leading-relaxed text-portfolio-muted"
                    >
                        {{ selected.planDetail }}
                    </p>
                    <p class="mt-4 font-grotesk text-[11px] text-[#b0c775]">
                        Laravel · metadata &amp; quota
                    </p>
                </div>
                <div
                    class="relative min-w-0 border-b border-portfolio-line p-4 nav:p-6 split:border-r split:border-b-0"
                >
                    <p class="flex items-center justify-between gap-3 eyebrow">
                        <span>02 / Transfer</span
                        ><span
                            class="size-[6px] bg-portfolio-accent"
                            aria-hidden="true"
                        />
                    </p>
                    <h4
                        class="mt-4 font-sans text-[19px] leading-tight font-medium text-portfolio-paper"
                    >
                        {{ selected.transfer }}
                    </h4>
                    <div
                        :key="mode"
                        class="mt-5 grid gap-1.5"
                        :class="
                            mode === 'batch' ? 'grid-cols-2' : 'grid-cols-5'
                        "
                        aria-hidden="true"
                    >
                        <div
                            v-for="(unit, index) in selected.units"
                            :key="index"
                            class="nuvio-flow__unit min-w-0 border border-[#42551c] bg-[#171e0b] px-1 py-2 text-center font-grotesk text-[10px] leading-normal text-portfolio-accent"
                            :style="{ '--phase': `${index * 0.28}s` }"
                        >
                            <span class="block text-[9px] text-portfolio-muted"
                                >{{ selected.unitLabel }} {{ index + 1 }}</span
                            >
                            <span>{{ unit }}</span>
                        </div>
                    </div>
                    <p
                        class="mt-3 text-sm leading-relaxed text-portfolio-muted"
                    >
                        {{ selected.transferDetail }}
                    </p>
                </div>
                <div class="min-w-0 p-4 nav:p-6">
                    <p class="flex items-center justify-between gap-3 eyebrow">
                        <span>03 / Commit</span
                        ><span
                            class="size-[6px] bg-portfolio-accent"
                            aria-hidden="true"
                        />
                    </p>
                    <h4
                        class="mt-4 font-sans text-[19px] leading-tight font-medium text-portfolio-paper"
                    >
                        {{ selected.commit }}
                    </h4>
                    <p
                        class="mt-2 text-sm leading-relaxed text-portfolio-muted"
                    >
                        {{ selected.commitDetail }}
                    </p>
                    <a
                        :href="selected.source"
                        target="_blank"
                        rel="noopener noreferrer"
                        class="mt-4 inline-flex text-xs text-[#b0c775] hover:underline"
                        >View implementation ↗</a
                    >
                </div>
            </div>
            <p
                class="mt-4 font-grotesk text-xs leading-relaxed text-portfolio-muted"
            >
                Illustrative examples from the
                <a
                    class="text-portfolio-secondary underline decoration-portfolio-line underline-offset-2 hover:text-portfolio-accent"
                    href="https://github.com/jellestekelenburg/Nuvio/blob/main/app/Services/UploadPlanService.php"
                    target="_blank"
                    rel="noopener noreferrer"
                    >upload planner</a
                >. No files uploaded, no connection to the live demo.
            </p>
        </div>
    </section>
</template>
