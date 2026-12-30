<script setup lang="ts">
import AppHead from '@/components/AppHead.vue';
</script>

<template>
    <div
        class="engineering-site grid min-h-screen place-items-center overflow-clip bg-portfolio-ink px-6 text-center font-sans text-[17px] leading-[1.65] text-portfolio-paper"
    >
        <AppHead title="Maintenance" noindex />
        <main>
            <p class="eyebrow">503 / Temporarily unavailable</p>
            <h1 class="mt-8! text-6xl md:text-8xl">Back <em>shortly.</em></h1>
            <p class="mt-6! text-[#a7aaa0]">
                A little maintenance. Please try again later.
            </p>
            <a
                href="/"
                class="primary-link mt-[26px] inline-flex w-fit items-center gap-[15px] rounded-none bg-portfolio-accent px-[18px] py-3.5 text-[15px] font-bold text-[#111507] transition hover:-translate-y-0.5 hover:bg-[#dcff80] nav:mt-8 nav:gap-[21px] nav:px-6 nav:py-[17px] nav:text-lg"
                >Try again</a
            >
        </main>
    </div>
</template>
