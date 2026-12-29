<script setup lang="ts">
import { ArrowDown, ArrowUpRight } from 'lucide-vue-next';
import AppHead from '@/components/AppHead.vue';
import ChangeRisk from '@/components/ChangeRisk.vue';
import SystemsGrid from '@/components/SystemsGrid.vue';

const principles = [
    {
        number: '01',
        title: 'Security is a starting point.',
        text: 'Think in trust boundaries, least privilege and explicit authorization. A secure system should not depend on everybody remembering every rule.',
        keywords: 'Authorization / data protection / threat modelling',
    },
    {
        number: '02',
        title: 'Make reliability deliberate.',
        text: 'Design for things going wrong: concurrent requests, partial failure, retries and sudden load. Correctness is more important than a clever shortcut.',
        keywords: 'Transactions / idempotency / load balancing',
    },
    {
        number: '03',
        title: 'Use intelligence with judgment.',
        text: 'AI is an integral part of how I work. I use it to explore, implement and challenge solutions while keeping responsibility for the architecture and the outcome.',
        keywords: 'Agentic development / verification / code review',
    },
    {
        number: '04',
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
        title: 'Shoe Dog',
        author: 'Phil Knight',
        theme: 'Building through uncertainty',
        number: '02',
    },
    {
        title: 'The Millionaire Next Door',
        author: 'Thomas J. Stanley & William D. Danko',
        theme: 'Long-term thinking',
        number: '03',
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
</script>

<template>
    <div class="engineering-site">
        <AppHead
            title="AI-native software engineer"
            description="Jelle Stekelenburg, an AI-native software engineer in the Netherlands. Focused on dependable systems, security, and long-term engineering thinking."
            image-alt="Jelle Stekelenburg"
        />
        <a class="skip-link" href="#main">Skip to content</a>
        <header class="site-header shell">
            <a
                href="#home"
                class="site-identity"
                aria-label="Jelle Stekelenburg, home"
                ><span class="identity-mark" aria-hidden="true"
                    ><i /><i /><i /><i /></span
                ><span
                    >Jelle<br />Stekelenburg<span class="identity-dot"
                        >.</span
                    ></span
                ></a
            >
            <nav aria-label="Main navigation" class="site-nav">
                <a href="#approach">Approach</a><a href="#learning">Learning</a
                ><a href="#contact"
                    >Contact <ArrowUpRight :size="14" aria-hidden="true"
                /></a>
            </nav>
        </header>
        <main id="main">
            <section id="home" class="hero shell">
                <div class="hero-label eyebrow">
                    <span class="status-square" /> Independent thinking.
                    Software engineering.
                </div>
                <div class="hero-layout">
                    <div class="hero-content">
                        <h1>
                            Build for<br />the moments<br /><em
                                >that matter.</em
                            >
                        </h1>
                        <p class="hero-lede">
                            I'm Jelle, an AI-native software engineer focused on
                            mission-critical software, secure architecture and
                            systems designed to last.
                        </p>
                        <a class="primary-link" href="#approach"
                            >Explore my approach
                            <ArrowDown :size="17" aria-hidden="true"
                        /></a>
                    </div>
                    <SystemsGrid />
                </div>
                <div class="hero-end eyebrow">
                    <span>Based in the Netherlands</span
                    ><span>01 — The work behind the work</span>
                </div>
            </section>
            <section id="approach" class="shell editorial-section">
                <div class="section-index eyebrow">
                    <span>01 / Engineering</span
                    ><span>Principles over tools</span>
                </div>
                <div class="section-intro">
                    <h2>Good software<br />is <em>quiet.</em></h2>
                    <p class="section-lede">
                        The best systems are often the ones nobody has to think
                        about. I care about what happens beneath the interface:
                        how data moves, how systems fail, and what it takes to
                        keep them dependable.
                    </p>
                </div>
                <div class="principles">
                    <article
                        v-for="principle in principles"
                        :key="principle.number"
                        class="principle-row"
                    >
                        <span class="eyebrow principle-number">{{
                            principle.number
                        }}</span>
                        <h3>{{ principle.title }}</h3>
                        <div>
                            <p>{{ principle.text }}</p>
                            <p class="keywords">{{ principle.keywords }}</p>
                        </div>
                    </article>
                </div>
                <ChangeRisk />
            </section>
            <section class="shell editorial-section work-section" id="work">
                <div class="section-index eyebrow">
                    <span>02 / Practice</span><span>Learning by building</span>
                </div>
                <div class="section-intro">
                    <h2>Ideas into<br /><em>systems.</em></h2>
                    <p class="section-lede">
                        Much of engineering happens outside a public portfolio.
                        Personal projects give me a place to explore how systems
                        work at a deeper level, from architecture to the details
                        that make a product useful.
                    </p>
                </div>
                <article class="work-feature">
                    <div class="work-image">
                        <img
                            src="/img/file-manager.webp"
                            alt="Nuvio file management application interface"
                            loading="lazy"
                        />
                    </div>
                    <div class="work-copy">
                        <p class="eyebrow">
                            Personal project / File management
                        </p>
                        <h3>Nuvio<span>.</span></h3>
                        <p>
                            A file management application built around Laravel,
                            Vue, Inertia and S3. An exploration of the
                            connection between cloud storage, application
                            architecture and a considered user experience.
                        </p>
                        <a
                            class="text-link"
                            href="https://github.com/jellestekelenburg/Nuvio"
                            target="_blank"
                            rel="noopener noreferrer"
                            >Source code
                            <ArrowUpRight :size="18" aria-hidden="true"
                        /></a>
                    </div>
                </article>
                <div class="tool-line">
                    <p class="eyebrow">My day-to-day toolkit</p>
                    <ul aria-label="Engineering tools">
                        <li v-for="tool in tools" :key="tool">{{ tool }}</li>
                    </ul>
                </div>
            </section>
            <section
                id="learning"
                class="shell editorial-section learning-section"
            >
                <div class="section-index eyebrow">
                    <span>03 / Beyond the code</span
                    ><span>Always a student</span>
                </div>
                <div class="section-intro">
                    <h2>Stay<br /><em>curious.</em></h2>
                    <p class="section-lede">
                        I enjoy learning beyond my own field. Books on business,
                        biographies and decision-making remind me that
                        engineering is ultimately about people, judgment and the
                        things we choose to build.
                    </p>
                </div>
                <div class="reading-intro">
                    <span class="eyebrow">From my reading list</span>
                    <p>Different perspectives, the same curiosity.</p>
                </div>
                <div class="reading-shelf">
                    <article
                        v-for="book in books"
                        :key="book.title"
                        class="book"
                    >
                        <div class="book-cover" aria-hidden="true">
                            <span>JS / READING</span>
                            <div>{{ book.title }}</div>
                            <span class="book-number">{{ book.number }}</span>
                        </div>
                        <div class="book-meta">
                            <h3>{{ book.title }}</h3>
                            <p>{{ book.author }}</p>
                            <span class="eyebrow">{{ book.theme }}</span>
                        </div>
                    </article>
                </div>
            </section>
            <section
                id="contact"
                class="shell editorial-section contact-section"
            >
                <div class="section-index eyebrow">
                    <span>04 / Connections</span
                    ><span>Good conversations welcome</span>
                </div>
                <div class="contact-layout">
                    <div>
                        <h2>Let's think<br /><em>together.</em></h2>
                        <p>
                            Interested in building reliable software, thoughtful
                            AI workflows or simply exchanging ideas? I'd love to
                            hear from you.
                        </p>
                        <a
                            class="primary-link"
                            href="mailto:jellemaarten02@gmail.com"
                            >Say hello
                            <ArrowUpRight :size="18" aria-hidden="true"
                        /></a>
                    </div>
                    <SystemsGrid :intensity="0.7" />
                </div>
            </section>
        </main>
        <footer class="shell site-footer">
            <span>© {{ new Date().getFullYear() }} Jelle Stekelenburg</span>
            <nav aria-label="Social links">
                <a
                    href="https://github.com/jellestekelenburg"
                    target="_blank"
                    rel="noopener noreferrer"
                    >GitHub <ArrowUpRight :size="13" aria-hidden="true" /></a
                ><a
                    href="https://www.linkedin.com/in/jelle-stekelenburg/"
                    target="_blank"
                    rel="noopener noreferrer"
                    >LinkedIn <ArrowUpRight :size="13" aria-hidden="true" /></a
                ><a href="#home">Back to top ↑</a>
            </nav>
        </footer>
    </div>
</template>
