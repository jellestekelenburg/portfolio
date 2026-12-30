<script setup lang="ts">
import { Pause, Play } from 'lucide-vue-next';
import { motion, useReducedMotion, useScroll, useTransform } from 'motion-v';
import { ref } from 'vue';
import AppHead from '@/components/AppHead.vue';
import PixelPeriod from '@/components/PixelPeriod.vue';
import PortfolioCursor from '@/components/portfolio/PortfolioCursor.vue';
import PortfolioFooter from '@/components/portfolio/PortfolioFooter.vue';
import PortfolioHeader from '@/components/portfolio/PortfolioHeader.vue';
import PortfolioReading from '@/components/portfolio/PortfolioReading.vue';
import PortfolioWork from '@/components/portfolio/PortfolioWork.vue';
import PrincipleExplorer from '@/components/PrincipleExplorer.vue';
import ScrollWords from '@/components/ScrollWords.vue';
import SystemsGrid from '@/components/SystemsGrid.vue';
import { Button } from '@/components/ui/button';

const principles = [
    {
        number: '01',
        label: 'Secure',
        title: 'Secure by design.',
        text: 'Security goes far beyond a login form. I build it into every layer that handles data: identity, authorization, explicit policies, safe data handling and password hashing.',
        keywords: 'Identity / permissions / data protection',
    },
    {
        number: '02',
        label: 'Scalable',
        title: 'Scale without tangling.',
        text: 'Writing software is easier than ever. Designing architecture that can grow with it is the real challenge. I keep dependencies explicit and components loosely coupled, so capacity and capabilities can evolve independently.',
        keywords: 'Loose coupling / load distribution / clear boundaries',
    },
    {
        number: '03',
        label: 'Timeless',
        title: 'Built to outlast change.',
        text: "Good software solves today's problem without trapping tomorrow's developer. I think ahead about likely changes, keep contracts stable and leave room to evolve without overengineering the present.",
        keywords: 'Stable interfaces / adaptability / restraint',
    },
    {
        number: '04',
        label: 'Functionality',
        title: 'Function over cleverness.',
        text: 'I use AI to write tests around the intended behavior before implementing it. Correctness comes first, performance second. Clever solutions and shortcuts only earn their place when they serve either.',
        keywords: 'Tests first / correctness / performance',
    },
    {
        number: '05',
        label: 'Readable',
        title: 'Readable by humans and AI.',
        text: 'Clear names, structure and consistent conventions should make code understandable without a running commentary. They give teammates and AI agents the same useful context, making changes easier to trust.',
        keywords: 'Naming / conventions / shared context',
    },
];

const motionPaused = ref(false);
const hero = ref<HTMLElement | null>(null);
const reduce = useReducedMotion();
const { scrollYProgress } = useScroll({
    target: hero,
    offset: ['start start', 'end start'],
});
const visualY = useTransform(scrollYProgress, [0, 1], [0, 110]);
const visualOpacity = useTransform(scrollYProgress, [0, 0.8, 1], [1, 0.72, 0]);
const titleLines = ['Build for the', 'moments that', 'matter'];
</script>

<template>
    <div
        class="engineering-site min-h-screen overflow-clip bg-portfolio-ink font-sans text-[17px] leading-[1.65] text-portfolio-paper"
    >
        <PortfolioCursor :paused="motionPaused" />
        <AppHead
            title="AI-native software engineer"
            description="Jelle Stekelenburg, an AI-native software engineer in the Netherlands. Focused on dependable systems, security, and long-term engineering thinking."
            image-alt="Jelle Stekelenburg"
        />
        <a
            class="skip-link fixed -top-[100px] left-5 z-[100] bg-portfolio-accent px-5 py-2.5 text-portfolio-ink focus:top-3"
            href="#main"
            >Skip to content</a
        >
        <PortfolioHeader />
        <main id="main" tabindex="-1">
            <section
                id="home"
                ref="hero"
                class="hero relative isolate flex min-h-[max(730px,100svh)] items-start overflow-hidden pt-(--header-height) nav:min-h-[850px] split:min-h-[max(740px,100svh)] split:items-center"
            >
                <motion.div
                    class="hero-art pointer-events-none absolute -right-[22%] -bottom-[7%] -z-10 h-[44%] w-[110%] nav:-right-[12%] nav:-bottom-[3%] nav:h-1/2 nav:w-[85%] split:-right-[5%] split:-bottom-[5%] split:h-[76%] split:w-3/5"
                    :style="{
                        y: reduce || motionPaused ? 0 : visualY,
                        opacity: reduce || motionPaused ? 1 : visualOpacity,
                    }"
                    aria-hidden="true"
                    ><SystemsGrid :paused="motionPaused"
                /></motion.div>
                <div
                    class="hero-content relative z-[2] shell w-full pt-[70px] nav:pt-[105px] split:pt-10 split:pb-[90px]"
                >
                    <h1
                        class="hero-heading w-max max-w-full text-[clamp(47px,9.7vw,61px)] leading-[0.96] tracking-[-0.046em] max-compact:text-[clamp(39px,12.6vw,47px)] nav:text-[clamp(61px,9vw,88px)] nav:tracking-[-0.052em] split:text-[clamp(68px,6.15vw,106px)]"
                    >
                        <span class="sr-only"
                            >Build for the moments that matter.</span
                        >
                        <span
                            v-for="(line, index) in titleLines"
                            :key="line"
                            class="hero-line block overflow-hidden pb-[0.07em]"
                            aria-hidden="true"
                            ><motion.span
                                :initial="
                                    reduce ? false : { y: '108%', opacity: 0 }
                                "
                                :animate="{ y: '0%', opacity: 1 }"
                                :transition="{
                                    duration: reduce ? 0 : 0.82,
                                    delay: reduce ? 0 : index * 0.11,
                                    ease: [0.2, 0.8, 0.2, 1],
                                }"
                                class="block"
                                :class="{
                                    'text-portfolio-accent': index === 2,
                                }"
                                >{{ line
                                }}<PixelPeriod
                                    v-if="index === 2" /></motion.span
                        ></span>
                    </h1>
                    <motion.p
                        class="hero-lede mt-[27px] max-w-[340px] text-[17px] leading-[1.5] text-[#929792] nav:mt-[38px] nav:max-w-[500px] nav:text-[clamp(18px,1.52vw,22px)] split:max-w-[570px]"
                        :initial="reduce ? false : { opacity: 0, y: 12 }"
                        :animate="{ opacity: 1, y: 0 }"
                        :transition="{
                            duration: reduce ? 0 : 0.7,
                            delay: reduce ? 0 : 0.42,
                        }"
                        >I'm Jelle Stekelenburg, an AI-native software engineer
                        focused on mission-critical software, secure
                        architecture and systems designed to last.</motion.p
                    >
                    <motion.div
                        :initial="reduce ? false : { opacity: 0, y: 10 }"
                        :animate="{ opacity: 1, y: 0 }"
                        :transition="{
                            duration: reduce ? 0 : 0.7,
                            delay: reduce ? 0 : 0.54,
                        }"
                        ><Button
                            class="source-primary"
                            href="#approach"
                            variant="default"
                            >Explore my approach</Button
                        ></motion.div
                    >
                </div>
                <button
                    v-if="!reduce"
                    class="motion-control absolute right-(--gutter) bottom-4 z-[4] inline-flex cursor-pointer items-center gap-[7px] border border-[#333c24] bg-[#080a06d9] px-2.5 py-[7px] text-[11px] text-[#b1b8a5] nav:bottom-6"
                    type="button"
                    :aria-pressed="motionPaused"
                    :aria-label="
                        motionPaused
                            ? 'Resume ambient motion'
                            : 'Pause ambient motion'
                    "
                    @click="motionPaused = !motionPaused"
                >
                    <Play v-if="motionPaused" :size="13" /><Pause
                        v-else
                        :size="13"
                    /><span
                        >Ambient motion {{ motionPaused ? 'off' : 'on' }}</span
                    >
                </button>
            </section>
            <section
                id="approach"
                tabindex="-1"
                class="manifesto relative isolate grid min-h-[590px] place-items-center overflow-hidden py-[90px] nav:min-h-[620px] nav:py-[100px] split:min-h-[740px] split:py-[145px]"
            >
                <div
                    class="manifesto-surface absolute inset-x-0 inset-y-[18px] -z-10 bg-[#111210]"
                    aria-hidden="true"
                />
                <div
                    class="manifesto-content shell max-w-[1020px] px-[23px] text-center nav:px-[35px] split:px-(--gutter)"
                >
                    <motion.h2
                        class="display-title"
                        :initial="reduce ? false : { opacity: 0, y: 34 }"
                        :while-in-view="{ opacity: 1, y: 0 }"
                        :viewport="{ once: true, amount: 0.4 }"
                        :transition="{
                            duration: reduce ? 0 : 0.85,
                            ease: [0.22, 1, 0.36, 1],
                        }"
                        >Good software<br />is <em>quiet<PixelPeriod /></em
                    ></motion.h2>
                    <ScrollWords
                        text="The best systems are often the ones nobody has to think about. I care about what happens beneath the interface: how data moves, how systems fail, and what it takes to keep them dependable."
                    />
                </div>
            </section>
            <PortfolioWork :paused="motionPaused" />
            <section id="principles" tabindex="-1" class="principles-section">
                <div class="shell chapter-heading">
                    <motion.h2
                        class="display-title"
                        :initial="reduce ? false : { opacity: 0, y: 28 }"
                        :while-in-view="{ opacity: 1, y: 0 }"
                        :viewport="{ once: true, amount: 0.35 }"
                        :transition="{ duration: reduce ? 0 : 0.7 }"
                        >My engineering<br /><em>principles<PixelPeriod /></em
                    ></motion.h2>
                </div>
                <PrincipleExplorer
                    :principles="principles"
                    v-model:paused="motionPaused"
                />
            </section>
            <PortfolioReading :paused="motionPaused" />
            <section
                id="contact"
                tabindex="-1"
                class="contact-section relative isolate grid min-h-[540px] place-items-center overflow-hidden py-[75px] text-center nav:min-h-[560px] nav:py-[110px] split:min-h-[650px]"
            >
                <div
                    class="contact-art pointer-events-none absolute -right-[30%] -bottom-[27%] -left-[45%] -z-10 h-4/5 opacity-[0.56] nav:-inset-x-[8%]"
                    aria-hidden="true"
                >
                    <SystemsGrid variant="contact" :paused="motionPaused" />
                </div>
                <div class="contact-layout relative z-[2] shell">
                    <motion.h2
                        class="display-title text-[62px] nav:text-[clamp(64px,7vw,110px)]"
                        :initial="reduce ? false : { opacity: 0, y: 25 }"
                        :while-in-view="{ opacity: 1, y: 0 }"
                        :viewport="{ once: true, amount: 0.4 }"
                        :transition="{ duration: reduce ? 0 : 0.75 }"
                        >Let's think<br /><em>together<PixelPeriod /></em
                    ></motion.h2>
                    <p
                        class="mx-auto mt-[26px] max-w-[580px] text-portfolio-muted"
                    >
                        Interested in building reliable software, thoughtful AI
                        workflows or simply exchanging ideas? I'd love to hear
                        from you.
                    </p>
                    <Button
                        class="source-primary"
                        href="mailto:jellemaarten02@gmail.com"
                        variant="default"
                        >Say hello</Button
                    >
                </div>
            </section>
        </main>
        <PortfolioFooter />
    </div>
</template>
