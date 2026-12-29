<script setup lang="ts">
import { computed, ref } from 'vue';

const tiers = [
    {
        name: 'Small',
        example: 'A text or spacing change',
        radius: 1,
        method: 'A lightweight model, focused checks and proportionate review.',
        note: 'Local impact. Verify layout and accessibility; keep the existing release safeguards.',
    },
    {
        name: 'Connected',
        example: 'A change to a shared calculation',
        radius: 3,
        method: 'More reasoning, targeted regression tests and review of dependants.',
        note: 'A correct-looking change can affect several consumers.',
    },
    {
        name: 'Critical',
        example: 'Authorization, payment or data integrity',
        radius: 5,
        method: 'A capable model, explicit threat and failure analysis, independent human review.',
        note: 'Trace the entire path, including retries, races and rollback.',
    },
] as const;

const selected = ref(1);
const tier = computed(() => tiers[selected.value]!);
const cells = Array.from({ length: 121 }, (_, index) => ({
    index,
    distance: Math.abs((index % 11) - 5) + Math.abs(Math.floor(index / 11) - 5),
}));
</script>

<template>
    <div class="risk-experiment">
        <div class="risk-copy">
            <p class="eyebrow">A small experiment / 01</p>
            <h3>How far can a change reach?</h3>
            <p>
                I like to think in blast radius. The more consequences a change
                can have, the more care should go into how it is designed,
                generated and reviewed.
            </p>
            <div class="risk-options" role="group" aria-label="Change impact">
                <button
                    v-for="(choice, index) in tiers"
                    :key="choice.name"
                    type="button"
                    :aria-pressed="selected === index"
                    @click="selected = index"
                >
                    {{ choice.name }}
                </button>
            </div>
            <div class="risk-result" aria-live="polite" aria-atomic="true">
                <p class="risk-example">{{ tier.example }}</p>
                <p>{{ tier.method }}</p>
                <p class="risk-note">{{ tier.note }}</p>
            </div>
        </div>
        <div class="risk-visual" aria-hidden="true">
            <div class="risk-grid">
                <span
                    v-for="cell in cells"
                    :key="cell.index"
                    :class="{
                        'risk-cell--affected': cell.distance <= tier.radius,
                        'risk-cell--origin': cell.distance === 0,
                    }"
                    :style="{ '--distance': cell.distance }"
                />
            </div>
            <div class="risk-key">
                <span><i /> Change</span><span><i /> Possible impact</span
                ><span><i /> Unaffected</span>
            </div>
        </div>
    </div>
</template>
