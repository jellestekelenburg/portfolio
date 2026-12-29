<script setup lang="ts">
import { ArrowUpRight } from 'lucide-vue-next';
import AppHead from '@/components/AppHead.vue';
</script>

<template>
    <div
        class="engineering-site grid min-h-screen place-items-center px-6 text-center"
    >
        <AppHead
            title="Page not found"
            description="The requested page does not exist."
            noindex
        />
        <main>
            <p class="eyebrow">404 / Not found</p>
            <h1 class="mt-8! text-6xl md:text-8xl">
                A missing <em>piece.</em>
            </h1>
            <p class="mt-6! text-[#a7aaa0]">
                This page doesn't exist. Let's get you back on track.
            </p>
            <a href="/" class="primary-link"
                >Back to home <ArrowUpRight :size="18" aria-hidden="true"
            /></a>
        </main>
    </div>
</template>
