<script setup lang="ts">
import { ArrowUpRight, Github, Menu, Pause, Play, X } from 'lucide-vue-next';
import { motion, useReducedMotion, useScroll, useTransform } from 'motion-v';
import { ref } from 'vue';
import AppHead from '@/components/AppHead.vue';
import PixelPeriod from '@/components/PixelPeriod.vue';
import PrincipleExplorer from '@/components/PrincipleExplorer.vue';
import ScrollWords from '@/components/ScrollWords.vue';
import SystemsGrid from '@/components/SystemsGrid.vue';
import { Button } from '@/components/ui/button';

const principles = [
    {
        number: '01',
        label: 'Security',
        title: 'Security is a starting point.',
        text: 'Think in trust boundaries, least privilege and explicit authorization. A secure system should not depend on everybody remembering every rule.',
        keywords: 'Authorization / data protection / threat modelling',
    },
    {
        number: '02',
        label: 'Reliability',
        title: 'Make reliability deliberate.',
        text: 'Design for things going wrong: concurrent requests, partial failure, retries and sudden load. Correctness is more important than a clever shortcut.',
        keywords: 'Transactions / idempotency / load balancing',
    },
    {
        number: '03',
        label: 'Judgment',
        title: 'Use intelligence with judgment.',
        text: 'AI is an integral part of how I work. I use it to explore, implement and challenge solutions while keeping responsibility for the architecture and the outcome.',
        keywords: 'Agentic development / verification / code review',
    },
    {
        number: '04',
        label: 'Longevity',
        title: 'Build for the next person.',
        text: 'Prefer explicit interfaces, clear boundaries and ordinary solutions that remain understandable as a codebase grows. Software should outlive the tools that built it.',
        keywords: 'Maintainability / typed interfaces / observability',
    },
];

const books = [
    {
        title: 'Steve Jobs',
        author: 'Walter Isaacson',
        theme: 'Craft & conviction',
        number: '01',
    },
    {
        title: 'The Scout Mindset',
        author: 'Julia Galef',
        theme: 'Seek truth over certainty',
        number: '02',
    },
    {
        title: 'Clear Thinking',
        author: 'Shane Parrish',
        theme: 'Better decisions under pressure',
        number: '03',
    },
    {
        title: 'Atomic Habits',
        author: 'James Clear',
        theme: 'Systems over goals',
        number: '04',
    },
    {
        title: 'Make It Stick',
        author: 'Peter C. Brown, Henry L. Roediger III & Mark A. McDaniel',
        theme: 'Learning that lasts',
        number: '05',
    },
    {
        title: 'How to Avoid a Climate Disaster',
        author: 'Bill Gates',
        theme: 'Thinking in systems',
        number: '06',
    },
    {
        title: 'The Psychology of Money',
        author: 'Morgan Housel',
        theme: 'Long-term judgment',
        number: '07',
    },
];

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

const menuOpen = ref(false);
const menuButton = ref<HTMLButtonElement | null>(null);

function dismissMenu(event: KeyboardEvent) {
    if (!menuOpen.value) return;
    event.preventDefault();
    menuOpen.value = false;
    menuButton.value?.focus({ preventScroll: true });
}

function onHeaderFocusOut(event: FocusEvent) {
    const header = event.currentTarget;
    if (
        header instanceof HTMLElement &&
        event.relatedTarget instanceof Node &&
        !header.contains(event.relatedTarget)
    ) {
        menuOpen.value = false;
    }
}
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
const links = [
    { label: 'Approach', href: '#approach' },
    { label: 'Work', href: '#work' },
    { label: 'Learning', href: '#learning' },
];
</script>

<template>
    <div class="engineering-site">
        <AppHead
            title="AI-native software engineer"
            description="Jelle Stekelenburg, an AI-native software engineer in the Netherlands. Focused on dependable systems, security, and long-term engineering thinking."
            image-alt="Jelle Stekelenburg"
        />
        <a class="skip-link" href="#main">Skip to content</a>
        <header
            class="site-header"
            @keydown.esc="dismissMenu"
            @focusout="onHeaderFocusOut"
        >
            <a
                href="#home"
                class="site-identity"
                aria-label="Jelle Stekelenburg, home"
                @click="menuOpen = false"
                ><img
                    src="/img/branding/wordmark-dark.svg"
                    alt="Jelle Stekelenburg"
                    width="528"
                    height="95"
            /></a>
            <button
                type="button"
                ref="menuButton"
                class="menu-toggle"
                :aria-expanded="menuOpen"
                aria-controls="main-navigation"
                :aria-label="menuOpen ? 'Close menu' : 'Open menu'"
                @click="menuOpen = !menuOpen"
            >
                <X v-if="menuOpen" :size="25" /><Menu v-else :size="25" />
            </button>
            <nav
                id="main-navigation"
                aria-label="Main navigation"
                :class="['site-nav', { 'is-open': menuOpen }]"
            >
                <a
                    v-for="link in links"
                    :key="link.href"
                    :href="link.href"
                    @click="menuOpen = false"
                    >{{ link.label }}</a
                >
                <a
                    href="https://github.com/jellestekelenburg"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="GitHub profile"
                    class="nav-github"
                    @click="menuOpen = false"
                    ><Github :size="21" aria-hidden="true" /><span
                        class="nav-github-label"
                        >GitHub</span
                    ></a
                >
                <a href="#contact" class="nav-contact" @click="menuOpen = false"
                    >Contact <ArrowUpRight :size="15" aria-hidden="true"
                /></a>
            </nav>
        </header>
        <main id="main" tabindex="-1">
            <section id="home" ref="hero" class="hero">
                <motion.div
                    class="hero-art"
                    :style="{
                        y: reduce || motionPaused ? 0 : visualY,
                        opacity: reduce || motionPaused ? 1 : visualOpacity,
                    }"
                    aria-hidden="true"
                    ><SystemsGrid :paused="motionPaused"
                /></motion.div>
                <div class="hero-content shell">
                    <h1 class="hero-heading">
                        <span class="sr-only"
                            >Build for the moments that matter.</span
                        >
                        <span
                            v-for="(line, index) in titleLines"
                            :key="line"
                            class="hero-line"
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
                                :class="{ 'accent-line': index === 2 }"
                                >{{ line
                                }}<PixelPeriod
                                    v-if="index === 2" /></motion.span
                        ></span>
                    </h1>
                    <motion.p
                        class="hero-lede"
                        :initial="reduce ? false : { opacity: 0, y: 12 }"
                        :animate="{ opacity: 1, y: 0 }"
                        :transition="{
                            duration: reduce ? 0 : 0.7,
                            delay: reduce ? 0 : 0.42,
                        }"
                        >I'm Jelle, an AI-native software engineer focused on
                        mission-critical software, secure architecture and
                        systems designed to last.</motion.p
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
                    class="motion-control"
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
            <section id="approach" tabindex="-1" class="manifesto">
                <div class="manifesto-surface" aria-hidden="true" />
                <div class="manifesto-content shell">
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
            <section class="principles-section">
                <div class="chapter-heading shell">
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
            <section id="work" tabindex="-1" class="work-section">
                <div class="split-intro shell">
                    <div aria-hidden="true" class="side-pattern" />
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
                            Much of engineering happens outside a public
                            portfolio. Personal projects give me a place to
                            explore how systems work at a deeper level, from
                            architecture to the details that make a product
                            useful.
                        </p>
                    </div>
                </div>
                <article class="work-feature">
                    <div class="work-image">
                        <motion.img
                            src="/img/file-manager.webp"
                            alt="Nuvio file management application interface"
                            loading="lazy"
                            :initial="reduce ? false : { opacity: 0.4, y: 20 }"
                            :while-in-view="{ opacity: 1, y: 0 }"
                            :viewport="{ once: true, amount: 0.25 }"
                            :transition="{ duration: reduce ? 0 : 0.8 }"
                        />
                    </div>
                    <div class="work-copy">
                        <p class="eyebrow">
                            Personal project / File management
                        </p>
                        <h3>Nuvio<span>.</span></h3>
                        <p>
                            A personal cloud file manager built with Laravel,
                            Vue, Inertia and S3. I wanted to explore the
                            architecture behind something as familiar as
                            uploading a file.
                        </p>
                        <p class="work-detail">
                            Uploads are planned up front: smaller files are
                            grouped into bounded batches, while larger ones use
                            signed S3 multipart requests. Structural changes to
                            each user's folder tree are serialized in a database
                            transaction.
                        </p>
                        <a
                            class="text-link"
                            href="https://github.com/jellestekelenburg/Nuvio"
                            target="_blank"
                            rel="noopener noreferrer"
                            >Source code
                            <ArrowUpRight :size="19" aria-hidden="true"
                        /></a>
                    </div>
                </article>
                <div class="tool-line shell">
                    <p class="eyebrow">My day-to-day toolkit</p>
                    <ul aria-label="Engineering tools">
                        <li v-for="tool in tools" :key="tool">{{ tool }}</li>
                    </ul>
                </div>
            </section>
            <section id="learning" tabindex="-1" class="learning-section">
                <div class="chapter-heading learning-heading shell">
                    <motion.h2
                        class="display-title"
                        :initial="reduce ? false : { opacity: 0, y: 28 }"
                        :while-in-view="{ opacity: 1, y: 0 }"
                        :viewport="{ once: true, amount: 0.35 }"
                        :transition="{ duration: reduce ? 0 : 0.7 }"
                        >Stay <em>curious<PixelPeriod /></em
                    ></motion.h2>
                    <p class="section-lede">
                        I enjoy learning beyond my own field. Books on business,
                        biographies and decision-making remind me that
                        engineering is ultimately about people, judgment and the
                        things we choose to build.
                    </p>
                </div>
                <div class="learning-list">
                    <div class="reading-intro">
                        <span class="eyebrow"
                            >A selection from my bookshelf</span
                        >
                        <p>
                            Different perspectives,<br />
                            the same curiosity.
                        </p>
                        <p class="reading-reflection">
                            Reading is how I challenge my own assumptions. I
                            would rather change my mind when the evidence
                            changes than defend an idea just because it is mine.
                            Learning isn't about collecting information. It's
                            about recalling, questioning and applying it when it
                            matters.
                        </p>
                        <div class="reading-motif" aria-hidden="true">
                            <span
                                v-for="n in 35"
                                :key="n"
                                :class="{
                                    'is-lit':
                                        n === 10 ||
                                        n === 11 ||
                                        n === 17 ||
                                        n === 18 ||
                                        n === 24 ||
                                        n === 25,
                                }"
                            />
                        </div>
                    </div>
                    <div class="reading-rows">
                        <article
                            v-for="book in books"
                            :key="book.title"
                            class="reading-row"
                        >
                            <span class="eyebrow">{{ book.number }}</span>
                            <div>
                                <h3>{{ book.title }}</h3>
                                <p>{{ book.author }}</p>
                            </div>
                            <span class="book-theme">{{ book.theme }}</span>
                        </article>
                    </div>
                </div>
            </section>
            <section id="contact" tabindex="-1" class="contact-section">
                <div class="contact-art" aria-hidden="true">
                    <SystemsGrid variant="contact" :paused="motionPaused" />
                </div>
                <div class="contact-layout shell">
                    <motion.h2
                        class="display-title"
                        :initial="reduce ? false : { opacity: 0, y: 25 }"
                        :while-in-view="{ opacity: 1, y: 0 }"
                        :viewport="{ once: true, amount: 0.4 }"
                        :transition="{ duration: reduce ? 0 : 0.75 }"
                        >Let's think<br /><em>together<PixelPeriod /></em
                    ></motion.h2>
                    <p>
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
        <footer class="site-footer shell">
            <a href="#home" class="site-identity"
                ><img
                    src="/img/branding/wordmark-dark.svg"
                    alt="Jelle Stekelenburg"
                    width="528"
                    height="95" /></a
            ><span>© {{ new Date().getFullYear() }} Jelle Stekelenburg</span>
            <nav aria-label="Social links">
                <a
                    href="https://github.com/jellestekelenburg"
                    target="_blank"
                    rel="noopener noreferrer"
                    >GitHub <ArrowUpRight :size="14" aria-hidden="true" /></a
                ><a
                    href="https://www.linkedin.com/in/jelle-stekelenburg/"
                    target="_blank"
                    rel="noopener noreferrer"
                    >LinkedIn <ArrowUpRight :size="14" aria-hidden="true" /></a
                ><a href="#home">Back to top ↑</a>
            </nav>
        </footer>
    </div>
</template>
