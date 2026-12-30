<script setup lang="ts">
import { ArrowUpRight } from 'lucide-vue-next';
import { motion, useReducedMotion } from 'motion-v';
import EditorialMotif from '@/components/EditorialMotif.vue';
import PixelPeriod from '@/components/PixelPeriod.vue';
import NuvioUploadExplorer from '@/components/portfolio/NuvioUploadExplorer.vue';

const { paused } = defineProps<{ paused: boolean }>();
const reduce = useReducedMotion();

const tools = [
    'Laravel',
    'PHP',
    'TypeScript',
    'Vue',
    'Inertia',
    'MySQL',
    'AWS',
    'Git',
];
</script>

<template>
    <section id="work" tabindex="-1" class="work-section">
        <div
            class="split-intro shell grid items-center gap-[25px] py-20 nav:py-[95px] split:min-h-[520px] split:grid-cols-2 split:py-[150px]"
        >
            <EditorialMotif
                variant="systems"
                :paused="paused"
                class="side-pattern mt-2.5 w-full max-w-[300px] max-split:order-2 split:mt-0 split:max-w-[440px]"
            />
            <div>
                <motion.h2
                    class="display-title"
                    :initial="reduce ? false : { opacity: 0, y: 28 }"
                    :while-in-view="{ opacity: 1, y: 0 }"
                    :viewport="{ once: true, amount: 0.4 }"
                    :transition="{ duration: reduce ? 0 : 0.75 }"
                    >Ideas into<br /><em>systems<PixelPeriod /></em
                ></motion.h2>
                <p class="section-lede">
                    Much of engineering happens outside a public portfolio.
                    Personal projects give me a place to explore how systems
                    work at a deeper level, from architecture to the details
                    that make a product useful.
                </p>
            </div>
        </div>
        <article
            class="work-feature grid items-stretch border-y border-portfolio-line split:grid-cols-2"
        >
            <div
                class="work-image grid place-items-center overflow-hidden bg-[#0b0d07] p-5 nav:p-[clamp(24px,4vw,70px)] split:min-h-[350px]"
            >
                <motion.img
                    class="h-auto max-h-[450px] w-full object-contain drop-shadow-[0_16px_30px_#0009]"
                    src="/img/file-manager.webp"
                    alt="Nuvio file management application interface"
                    loading="lazy"
                    :initial="reduce ? false : { opacity: 0.4, y: 20 }"
                    :while-in-view="{ opacity: 1, y: 0 }"
                    :viewport="{ once: true, amount: 0.25 }"
                    :transition="{ duration: reduce ? 0 : 0.8 }"
                />
            </div>
            <div
                class="work-copy flex flex-col justify-center self-stretch border-t border-portfolio-line px-(--gutter) py-[35px] nav:py-[clamp(36px,5.5vw,80px)] split:border-t-0 split:border-l"
            >
                <p class="eyebrow">Personal project / File management</p>
                <h3 class="mt-[18px] mb-5 text-[clamp(52px,5vw,82px)]">
                    Nuvio<span class="text-portfolio-accent">.</span>
                </h3>
                <p class="text-portfolio-muted">
                    A personal cloud file manager built with Laravel, Vue,
                    Inertia and S3. I wanted to explore the architecture behind
                    something as familiar as uploading a file.
                </p>
                <p class="work-detail mt-4 max-w-[62ch] text-portfolio-muted">
                    Uploads are planned up front: smaller files are grouped into
                    bounded batches, while larger ones use signed S3 multipart
                    requests. Structural changes to each user's folder tree are
                    serialized in a database transaction.
                </p>
                <div class="mt-7 flex flex-wrap items-center gap-x-6 gap-y-3">
                    <a
                        class="text-link inline-flex w-fit items-center gap-2.5 text-base text-portfolio-accent hover:underline"
                        href="https://nuvio-production-4iz7fa.laravel.cloud/"
                        target="_blank"
                        rel="noopener noreferrer"
                        >Live demo <ArrowUpRight :size="19" aria-hidden="true"
                    /></a>
                    <a
                        class="text-link inline-flex w-fit items-center gap-2.5 text-base text-portfolio-secondary hover:text-portfolio-accent hover:underline"
                        href="https://github.com/jellestekelenburg/Nuvio"
                        target="_blank"
                        rel="noopener noreferrer"
                        >Source code
                        <ArrowUpRight :size="19" aria-hidden="true"
                    /></a>
                </div>
            </div>
            <NuvioUploadExplorer :paused="paused" />
        </article>
        <div
            class="tool-line shell border-b border-portfolio-line py-[30px] nav:flex nav:items-center nav:gap-[35px]"
        >
            <p class="eyebrow">My day-to-day toolkit</p>
            <ul
                aria-label="Engineering tools"
                class="mt-3.5 flex list-none flex-wrap gap-x-6 gap-y-3 text-[15px] text-portfolio-paper nav:mt-0"
            >
                <li v-for="tool in tools" :key="tool">{{ tool }}</li>
            </ul>
        </div>
    </section>
</template>
