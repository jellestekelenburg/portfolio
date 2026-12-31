<script setup lang="ts">
import { ArrowUpRight } from 'lucide-vue-next';
</script>

<template>
    <footer class="border-t border-portfolio-line">
        <div
            class="site-footer content-frame flex flex-col flex-wrap items-start justify-between gap-4 py-[31px] text-xs text-portfolio-muted nav:flex-row nav:items-center nav:gap-6"
        >
            <div
                class="footer-identity inline-flex items-center gap-3 text-[13px] whitespace-nowrap text-portfolio-muted"
            >
                <img
                    src="/img/branding/logo-inverse.svg"
                    alt=""
                    width="40"
                    height="29"
                    class="block h-auto w-[23px] shrink-0"
                />
                <span>© {{ new Date().getFullYear() }} Jelle Stekelenburg</span>
            </div>
            <p
                class="footer-colophon flex flex-wrap items-center gap-x-2 gap-y-1 text-[12px] leading-relaxed text-portfolio-muted"
            >
                <span>Built with Laravel, Vue &amp; Inertia</span>
                <span aria-hidden="true" class="text-portfolio-accent">·</span>
                <a
                    href="https://github.com/jellestekelenburg/portfolio"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="inline-flex items-center gap-1 text-portfolio-secondary transition-colors hover:text-portfolio-accent"
                >
                    View source <ArrowUpRight :size="12" aria-hidden="true" />
                </a>
            </p>
            <nav
                aria-label="Social links"
                class="flex flex-wrap items-center gap-[17px] nav:gap-[22px]"
            >
                <a
                    href="https://github.com/jellestekelenburg"
                    class="inline-flex items-center gap-2 text-sm text-portfolio-secondary transition-colors duration-200 hover:text-portfolio-accent"
                    target="_blank"
                    rel="noopener noreferrer"
                    >GitHub <ArrowUpRight :size="14" aria-hidden="true" /></a
                ><a
                    href="https://www.linkedin.com/in/jelle-stekelenburg/"
                    class="inline-flex items-center gap-2 text-sm text-portfolio-secondary transition-colors duration-200 hover:text-portfolio-accent"
                    target="_blank"
                    rel="noopener noreferrer"
                    >LinkedIn <ArrowUpRight :size="14" aria-hidden="true"
                /></a>
            </nav>
        </div>
    </footer>
</template>
