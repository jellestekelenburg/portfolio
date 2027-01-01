<script setup lang="ts">
import {
    useDocumentVisibility,
    useEventListener,
    useMediaQuery,
} from '@vueuse/core';
import { computed, onMounted, ref, watch } from 'vue';

const pointerCapable = useMediaQuery(
    '(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference) and (forced-colors: none)',
);
const mounted = ref(false);
const enabled = computed(() => mounted.value && pointerCapable.value);
onMounted(() => {
    mounted.value = true;
});
const follower = ref<HTMLElement | null>(null);
const visible = ref(false);
const interactive = ref(false);

function hide() {
    visible.value = false;
    interactive.value = false;
}

function move(event: PointerEvent) {
    if (!enabled.value || event.pointerType !== 'mouse') {
        hide();
        return;
    }

    const target = event.target;
    if (!(target instanceof Element) || !target.closest('.engineering-site')) {
        hide();
        return;
    }

    const link = target.closest('a[href], button:not(:disabled)');
    // Keep an ordinary I-beam over selectable content, and let the existing
    // animated CTA remain the strongest interaction on the page.
    if (
        (!link &&
            target.closest('h1, h2, h3, p, .book-theme, input, textarea')) ||
        link?.classList.contains('source-primary')
    ) {
        hide();
        return;
    }

    if (!follower.value) return;

    follower.value.style.transform = `translate3d(${event.clientX}px, ${event.clientY}px, 0)`;
    interactive.value = Boolean(link);
    visible.value = true;
}

useEventListener('pointermove', move, { passive: true });
useEventListener('pointerout', (event) => {
    if (!event.relatedTarget) hide();
});
useEventListener('blur', hide);
watch(useDocumentVisibility(), hide);
watch(enabled, hide);
</script>

<template>
    <div
        v-if="enabled"
        ref="follower"
        aria-hidden="true"
        class="portfolio-cursor pointer-events-none fixed top-0 left-0 z-[90]"
        :class="{
            'is-visible': visible,
            'is-interactive': interactive,
        }"
    >
        <span
            class="portfolio-cursor__corners absolute block size-7 -translate-x-1/2 -translate-y-1/2"
        />
    </div>
</template>
