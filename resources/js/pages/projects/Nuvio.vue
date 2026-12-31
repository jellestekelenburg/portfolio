<script setup lang="ts">
import { ArrowLeft, ArrowUpRight } from 'lucide-vue-next';
import AppHead from '@/components/AppHead.vue';
import PixelPeriod from '@/components/PixelPeriod.vue';
import NuvioFlow from '@/components/portfolio/NuvioFlow.vue';
import PortfolioCursor from '@/components/portfolio/PortfolioCursor.vue';
import PortfolioFooter from '@/components/portfolio/PortfolioFooter.vue';
import PortfolioHeader from '@/components/portfolio/PortfolioHeader.vue';
</script>

<template>
    <div
        class="engineering-site min-h-screen overflow-clip bg-portfolio-ink font-sans text-[17px] leading-[1.65] text-portfolio-paper"
    >
        <AppHead />
        <PortfolioCursor />
        <a
            class="skip-link fixed -top-[100px] left-5 z-[100] bg-portfolio-accent px-5 py-2.5 text-portfolio-ink focus:top-3"
            href="#main"
            >Skip to content</a
        >
        <PortfolioHeader project />
        <main id="main" tabindex="-1" class="pt-(--header-height)">
            <article>
                <header class="shell pt-12 nav:pt-20">
                    <a
                        href="/#work"
                        class="inline-flex items-center gap-2 text-sm text-portfolio-muted hover:text-portfolio-accent"
                    >
                        <ArrowLeft :size="16" aria-hidden="true" /> Back to work
                    </a>
                    <div
                        class="mt-12 grid gap-6 split:mt-16 split:grid-cols-[1fr_0.85fr] split:items-end"
                    >
                        <div>
                            <p class="eyebrow text-portfolio-accent">
                                Personal project / File management
                            </p>
                            <h1
                                class="mt-4 text-[clamp(88px,13vw,180px)] leading-none"
                            >
                                Nuvio<PixelPeriod />
                            </h1>
                        </div>
                        <div class="max-w-[510px] split:pb-3">
                            <p
                                class="text-[clamp(26px,3vw,42px)] leading-[1.12] tracking-[-0.045em]"
                            >
                                Your files, in their place.
                            </p>
                            <p class="mt-4 text-portfolio-muted">
                                A personal cloud file manager built with
                                Laravel, Vue, Inertia and S3. An exploration of
                                the complexity behind a familiar, everyday
                                action.
                            </p>
                            <div
                                class="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 text-base"
                            >
                                <a
                                    href="https://nuvio-production-4iz7fa.laravel.cloud/"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    class="inline-flex items-center gap-2 text-portfolio-accent hover:underline"
                                    >Live demo
                                    <ArrowUpRight :size="17" aria-hidden="true"
                                /></a>
                                <a
                                    href="https://github.com/jellestekelenburg/Nuvio"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    class="inline-flex items-center gap-2 text-portfolio-secondary hover:text-portfolio-accent hover:underline"
                                    >Source code
                                    <ArrowUpRight :size="17" aria-hidden="true"
                                /></a>
                            </div>
                        </div>
                    </div>
                </header>

                <figure
                    class="mt-10 overflow-hidden bg-[radial-gradient(ellipse_at_50%_35%,#293145_0%,#10141e_45%,#030303_80%)] pt-8 nav:mt-16 nav:pt-16"
                >
                    <div class="shell">
                        <img
                            src="/img/file-manager.webp"
                            alt="Nuvio file management application interface"
                            class="mx-auto h-auto w-full max-w-full drop-shadow-[0_32px_60px_#0009]"
                            width="2054"
                            height="1316"
                            fetchpriority="high"
                        />
                    </div>
                </figure>

                <section
                    class="shell grid gap-6 py-24 nav:py-32 split:grid-cols-[1fr_1.1fr] split:gap-20"
                >
                    <p class="mt-2 eyebrow">01 / The idea</p>
                    <div class="max-w-[730px]">
                        <h2
                            class="text-[clamp(32px,4.6vw,68px)] leading-[1.06]"
                        >
                            One simple action.<br /><span
                                class="text-portfolio-muted"
                                >Different kinds of work.</span
                            >
                        </h2>
                        <p class="mt-7 max-w-[58ch] text-portfolio-muted">
                            A file manager is something people already
                            understand. They want to choose a file, move it to
                            the cloud and find it again later. They shouldn't
                            have to care whether their selection contains a
                            dozen little documents or one enormous video.
                        </p>
                        <p class="mt-4 max-w-[58ch] text-portfolio-muted">
                            I wanted to keep that familiar interface while
                            making the system underneath respond appropriately
                            to each situation. The interesting decision was not
                            how to add more controls, but how to keep those
                            decisions out of the user's way.
                        </p>
                    </div>
                </section>

                <section class="shell pb-24 nav:pb-36">
                    <p class="eyebrow">02 / Behind the interface</p>
                    <h2
                        class="mt-4 max-w-[17ch] text-[clamp(35px,5.2vw,76px)] leading-[1.02]"
                    >
                        The same upload.<br />A different journey<PixelPeriod />
                    </h2>
                    <p class="mt-5 max-w-[54ch] text-portfolio-muted">
                        Three choices that keep the experience predictable.
                        Follow the files as you scroll.
                    </p>
                    <div class="mt-12 nav:mt-16">
                        <NuvioFlow />
                    </div>
                    <p class="mt-7 text-xs text-portfolio-muted">
                        Illustrative examples, not live uploads.
                    </p>
                </section>

                <section class="nuvio-takeaway border-t border-portfolio-line">
                    <div
                        class="content-frame grid gap-8 py-24 nav:py-32 split:grid-cols-[1fr_1.1fr] split:gap-20"
                    >
                        <p class="mt-2 eyebrow">03 / The takeaway</p>
                        <div class="max-w-[730px]">
                            <h2
                                class="text-[clamp(32px,4.6vw,68px)] leading-[1.06]"
                            >
                                Simplicity is earned<PixelPeriod />
                            </h2>
                            <p class="mt-7 max-w-[58ch] text-portfolio-muted">
                                I started Nuvio because a file manager seemed
                                like a simple thing to build. Then came the
                                large files, the small files that needed
                                grouping, the folders that had to move, and all
                                the questions those seemingly ordinary actions
                                introduced.
                            </p>
                            <p class="mt-4 max-w-[58ch] text-portfolio-muted">
                                Every answer opened up another question. I
                                learned when to push updates to the browser and
                                when polling makes more sense, how caching
                                behaves when requests arrive in bursts, how to
                                move files without losing track of their
                                structure, and how to work with AWS S3 and other
                                external integrations.
                            </p>
                            <p
                                class="mt-6 max-w-[58ch] text-[clamp(20px,2.4vw,30px)] leading-[1.4] tracking-[-0.025em] text-portfolio-paper"
                            >
                                Good software is the software you do not have to
                                think about. Nuvio made me appreciate how much
                                thought goes into making it feel that way.
                            </p>
                            <p
                                class="mt-7 max-w-[58ch] text-sm text-portfolio-muted"
                            >
                                Explore the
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
                                >
                                for a closer look at the implementation.
                            </p>
                            <a
                                href="/#work"
                                class="mt-9 inline-flex items-center gap-2 text-portfolio-accent hover:underline"
                                ><ArrowLeft :size="18" aria-hidden="true" />
                                Back to work</a
                            >
                        </div>
                    </div>
                </section>
            </article>
        </main>
        <PortfolioFooter />
    </div>
</template>
