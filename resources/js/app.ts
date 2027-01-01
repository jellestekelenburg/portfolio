import { createInertiaApp } from '@inertiajs/vue3';
import { resolvePageComponent } from 'laravel-vite-plugin/inertia-helpers';
import type { DefineComponent } from 'vue';
import { createApp, createSSRApp, h } from 'vue';
import '../css/app.css';

const appName = 'Jelle Stekelenburg';

createInertiaApp({
    title: (title) => (title ? `${title} - ${appName}` : appName),
    resolve: (name) =>
        resolvePageComponent(
            `./pages/${name}.vue`,
            import.meta.glob<DefineComponent>('./pages/**/*.vue'),
        ),
    setup({ el, App, props, plugin }) {
        const hydrating = el?.hasChildNodes() ?? false;
        const alreadyVisible =
            hydrating && el
                ? Array.from(
                      el.querySelectorAll<HTMLElement>(
                          '[data-editorial-reveal]',
                      ),
                  ).filter((element) => {
                      const bounds = element.getBoundingClientRect();
                      return (
                          bounds.bottom > 0 && bounds.top < window.innerHeight
                      );
                  })
                : [];
        const create = hydrating ? createSSRApp : createApp;
        create({ render: () => h(App, props) })
            .use(plugin)
            .mount(el);
        // Do not conceal content that the server has already painted while
        // the client bundle was loading. Below-the-fold reveals still animate.
        alreadyVisible.forEach((element) => {
            element.dataset.alreadyVisible = 'true';
        });
        document.documentElement.dataset.portfolioEnhanced = 'true';
    },
    progress: { color: '#c9e78b' },
});
