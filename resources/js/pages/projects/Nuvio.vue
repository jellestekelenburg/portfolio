<script setup lang="ts">
import { useMediaQuery } from '@vueuse/core';
import { ArrowLeft, ArrowUpRight, Pause, Play } from 'lucide-vue-next';
import { ref } from 'vue';
import AppHead from '@/components/AppHead.vue';
import PixelPeriod from '@/components/PixelPeriod.vue';
import NuvioScene from '@/components/portfolio/NuvioScene.vue';
import PortfolioCursor from '@/components/portfolio/PortfolioCursor.vue';
import PortfolioFooter from '@/components/portfolio/PortfolioFooter.vue';
import PortfolioHeader from '@/components/portfolio/PortfolioHeader.vue';

const paused = ref(false);
const reduced = useMediaQuery('(prefers-reduced-motion: reduce)');

const chapters = [
    {
        number: '01',
        stage: 'batch',
        title: 'Many files, fewer trips.',
        text: 'Choosing a whole folder should feel as easy as choosing a single file. Nuvio looks at the selection first and groups small files into manageable batches, so the browser does not have to start a separate request for every file.',
        caption: 'An example selection of twelve files becomes two groups.',
    },
    {
        number: '02',
        stage: 'multipart',
        title: 'Give larger files room to breathe.',
        text: 'A large file follows a different path. Nuvio divides it into smaller parts and lets the browser send those parts directly to storage. The application coordinates the transfer rather than carrying all the data itself.',
        caption: 'One large file travels as a series of smaller parts.',
    },
    {
        number: '03',
        stage: 'complete',
        title: 'Make the result feel simple.',
        text: 'The application checks the completed object before recording a large file in the folder tree. Folder changes are coordinated so concurrent operations do not casually overwrite each other. What the user sees is just a file, in the place they expected it to be.',
        caption: 'The finished files appear in their destination folder.',
    },
] as const;
</script>

<template>
    <div
        class="engineering-site min-h-screen overflow-clip bg-portfolio-ink font-sans text-[17px] leading-[1.65] text-portfolio-paper"
    >
        <AppHead />
        <PortfolioCursor :paused="paused" />
        <a
            class="skip-link fixed -top-[100px] left-5 z-[100] bg-portfolio-accent px-5 py-2.5 text-portfolio-ink focus:top-3"
            href="#main"
            >Skip to content</a
        >
        <PortfolioHeader project />
        <main id="main" tabindex="-1" class="pt-(--header-height)">
            <article
                class="mx-auto max-w-[1140px] px-(--gutter) pt-12 pb-24 nav:pt-20 nav:pb-36"
            >
                <header class="mx-auto max-w-[850px]">
                    <a
                        href="/#work"
                        class="inline-flex items-center gap-2 text-sm text-portfolio-muted hover:text-portfolio-accent"
                    >
                        <ArrowLeft :size="16" aria-hidden="true" /> Back to work
                    </a>
                    <p
                        class="mt-12 flex items-center gap-2 eyebrow text-portfolio-accent"
                    >
                        <span
                            class="size-[7px] shrink-0 bg-portfolio-accent"
                            aria-hidden="true"
                        />
                        Personal project / File management
                    </p>
                    <h1
                        class="mt-4 text-[clamp(72px,11vw,148px)] leading-[0.98]"
                    >
                        Nuvio<PixelPeriod />
                    </h1>
                    <p
                        class="mt-6 max-w-[30ch] text-[clamp(25px,3vw,39px)] leading-tight tracking-[-0.035em]"
                    >
                        Simple on the surface. Interesting underneath.
                    </p>
                    <p class="mt-5 max-w-[62ch] text-portfolio-muted">
                        Nuvio is a personal cloud file manager built with
                        Laravel, Vue, Inertia and S3. I built it to explore the
                        decisions behind an everyday action: putting a file in a
                        folder.
                    </p>
                    <div
                        class="mt-7 flex flex-wrap items-center gap-x-6 gap-y-3"
                    >
                        <a
                            href="https://nuvio-production-4iz7fa.laravel.cloud/"
                            target="_blank"
                            rel="noopener noreferrer"
                            class="inline-flex items-center gap-2 text-portfolio-accent hover:underline"
                            >Live demo
                            <ArrowUpRight :size="18" aria-hidden="true"
                        /></a>
                        <a
                            href="https://github.com/jellestekelenburg/Nuvio"
                            target="_blank"
                            rel="noopener noreferrer"
                            class="inline-flex items-center gap-2 text-portfolio-secondary hover:text-portfolio-accent hover:underline"
                            >Source code
                            <ArrowUpRight :size="18" aria-hidden="true"
                        /></a>
                    </div>
                </header>

                <figure
                    class="mt-10 border border-portfolio-line bg-[#0b0d07] p-5 nav:mt-16 nav:p-12"
                >
                    <img
                        src="/img/file-manager.webp"
                        alt="Nuvio file management application interface"
                        class="mx-auto h-auto max-h-[520px] w-full max-w-[850px] object-contain"
                    />
                    <figcaption class="mt-5 text-center eyebrow">
                        The file manager / An existing application screenshot
                    </figcaption>
                </figure>

                <div class="mx-auto mt-16 max-w-[850px] nav:mt-24">
                    <div
                        class="flex flex-wrap items-center justify-between gap-4 border-b border-portfolio-line pb-5"
                    >
                        <p class="eyebrow">
                            A closer look / The upload journey
                        </p>
                        <button
                            v-if="!reduced"
                            type="button"
                            class="inline-flex min-h-11 cursor-pointer items-center gap-2 border border-portfolio-line px-3 text-xs text-portfolio-muted hover:border-portfolio-accent hover:text-portfolio-accent"
                            :aria-pressed="paused"
                            @click="paused = !paused"
                        >
                            <Play
                                v-if="paused"
                                :size="13"
                                aria-hidden="true"
                            /><Pause v-else :size="13" aria-hidden="true" />
                            {{
                                paused
                                    ? 'Resume illustrations'
                                    : 'Pause illustrations'
                            }}
                        </button>
                    </div>
                    <section
                        v-for="chapter in chapters"
                        :key="chapter.number"
                        class="mt-14 nav:mt-20"
                    >
                        <p class="eyebrow text-portfolio-accent">
                            {{ chapter.number }} / The journey
                        </p>
                        <h2
                            class="mt-3 text-[clamp(29px,4.2vw,52px)] leading-[1.08]"
                        >
                            {{ chapter.title }}
                        </h2>
                        <p class="mt-4 max-w-[66ch] text-portfolio-muted">
                            {{ chapter.text }}
                        </p>
                        <figure
                            class="mt-6 overflow-hidden border border-portfolio-line bg-[#080a06] nav:mt-9"
                        >
                            <NuvioScene
                                :stage="chapter.stage"
                                :paused="paused"
                            />
                            <figcaption
                                class="border-t border-portfolio-line px-4 py-3 font-grotesk text-xs leading-relaxed text-portfolio-muted nav:px-6"
                            >
                                {{ chapter.caption }}
                            </figcaption>
                        </figure>
                    </section>
                    <p
                        class="mt-12 max-w-[64ch] border-t border-portfolio-line pt-6 text-sm leading-relaxed text-portfolio-muted"
                    >
                        The illustrations are simplified examples, not live
                        uploads. For the actual implementation, see the
                        <a
                            href="https://github.com/jellestekelenburg/Nuvio/blob/main/app/Services/UploadPlanService.php"
                            target="_blank"
                            rel="noopener noreferrer"
                            class="text-portfolio-secondary underline decoration-portfolio-line underline-offset-2 hover:text-portfolio-accent"
                            >upload planner</a
                        >
                        and
                        <a
                            href="https://github.com/jellestekelenburg/Nuvio/blob/main/app/Services/UploadMultipartService.php"
                            target="_blank"
                            rel="noopener noreferrer"
                            class="text-portfolio-secondary underline decoration-portfolio-line underline-offset-2 hover:text-portfolio-accent"
                            >multipart service</a
                        >.
                    </p>
                    <a
                        href="/#work"
                        class="mt-10 inline-flex items-center gap-2 text-portfolio-accent hover:underline"
                        ><ArrowLeft :size="18" aria-hidden="true" /> Back to
                        work</a
                    >
                </div>
            </article>
        </main>
        <PortfolioFooter />
    </div>
</template>
