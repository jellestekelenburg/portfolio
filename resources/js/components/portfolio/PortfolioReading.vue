<script setup lang="ts">
import { motion, useReducedMotion } from 'motion-v';
import EditorialMotif from '@/components/EditorialMotif.vue';
import PixelPeriod from '@/components/PixelPeriod.vue';

const { paused } = defineProps<{ paused: boolean }>();
const reduce = useReducedMotion();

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
        theme: 'Getting closer to the source',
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
</script>

<template>
    <section id="learning" tabindex="-1" class="learning-section">
        <div class="learning-heading shell chapter-heading">
            <motion.h2
                class="display-title"
                :initial="reduce ? false : { opacity: 0, y: 28 }"
                :while-in-view="{ opacity: 1, y: 0 }"
                :viewport="{ once: true, amount: 0.35 }"
                :transition="{ duration: reduce ? 0 : 0.7 }"
                >Stay <em>curious<PixelPeriod /></em
            ></motion.h2>
            <p class="mx-auto section-lede max-w-[810px]">
                I enjoy learning beyond my own field. Books on business,
                biographies and decision-making remind me that engineering is
                ultimately about people, judgment and the things we choose to
                build.
            </p>
        </div>
        <div
            class="learning-list grid border-y border-portfolio-line split:grid-cols-2"
        >
            <div
                class="reading-intro flex flex-col justify-center px-(--gutter) py-[35px] split:py-[clamp(35px,5vw,75px)]"
            >
                <span class="eyebrow">A selection from my bookshelf</span>
                <p
                    class="mt-[18px] text-[29px] leading-[1.2] tracking-[-0.035em] nav:text-[clamp(27px,3vw,43px)]"
                >
                    Different perspectives,<br />
                    the same curiosity.
                </p>
                <p
                    class="reading-reflection mt-[23px] max-w-[470px] text-[clamp(16px,1.35vw,19px)] leading-[1.65] tracking-normal text-portfolio-muted"
                >
                    Reading is how I challenge my own assumptions. I would
                    rather change my mind when the evidence changes than defend
                    an idea just because it is mine. Learning isn't about
                    collecting information. It's about recalling, questioning
                    and applying it when it matters.
                </p>
                <EditorialMotif
                    variant="reading"
                    :paused="paused"
                    class="reading-motif mt-8 split:mt-10"
                />
            </div>
            <div
                class="reading-rows border-t border-portfolio-line split:border-t-0 split:border-l"
            >
                <article
                    v-for="book in books"
                    :key="book.title"
                    class="reading-row grid grid-cols-[20px_minmax(0,1fr)] gap-x-3.5 gap-y-2 border-b border-portfolio-line px-(--gutter) py-5 last:border-b-0 nav:grid-cols-[22px_minmax(0,1fr)] nav:gap-x-[22px] nav:gap-y-[11px] nav:py-6"
                >
                    <span class="pt-[7px] eyebrow text-portfolio-accent">{{
                        book.number
                    }}</span>
                    <div>
                        <h3
                            class="text-2xl leading-[1.2] tracking-[-0.028em] nav:text-[clamp(23px,2.1vw,30px)]"
                        >
                            {{ book.title }}
                        </h3>
                        <p class="mt-[5px] text-sm text-portfolio-muted">
                            {{ book.author }}
                        </p>
                    </div>
                    <span
                        class="book-theme col-start-2 font-grotesk text-[13px] leading-normal text-[#b0c775]"
                        >{{ book.theme }}</span
                    >
                </article>
            </div>
        </div>
    </section>
</template>
