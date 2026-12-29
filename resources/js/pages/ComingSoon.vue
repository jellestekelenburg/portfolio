<script setup lang="ts">
import AppHead from '@/components/AppHead.vue';
</script>

<template>
    <div
        class="engineering-site grid min-h-screen place-items-center px-6 text-center"
    >
        <AppHead title="Maintenance" noindex />
        <main>
            <p class="eyebrow">503 / Temporarily unavailable</p>
            <h1 class="mt-8! text-6xl md:text-8xl">Back <em>shortly.</em></h1>
            <p class="mt-6! text-[#a7aaa0]">
                A little maintenance. Please try again later.
            </p>
            <a href="/" class="primary-link">Try again</a>
        </main>
    </div>
</template>
