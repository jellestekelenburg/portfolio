<?php

namespace App\Http\Middleware;

use Illuminate\Http\Request;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    /**
     * The root template that's loaded on the first page visit.
     *
     * @see https://inertiajs.com/server-side-setup#root-template
     *
     * @var string
     */
    protected $rootView = 'app';

    /**
     * Determines the current asset version.
     *
     * @see https://inertiajs.com/asset-versioning
     */
    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    /**
     * Define the props that are shared by default.
     *
     * @see https://inertiajs.com/shared-data
     *
     * @return array<string, mixed>
     */
    public function share(Request $request): array
    {
        $siteName = config('portfolio.site_name');
        $pages = config('portfolio.pages');
        $routeName = $request->route()?->getName() ?? '';
        $page = $pages[$routeName] ?? $pages['home'];

        return [
            ...parent::share($request),
            'name' => $siteName,
            'seo' => [
                'siteName' => $siteName,
                'title' => $page['title'],
                'description' => $page['description'],
                'type' => $page['type'],
                'url' => $request->url(),
                'image' => asset('img/og.webp'),
                'imageType' => 'image/webp',
                'imageWidth' => 1200,
                'imageHeight' => 630,
                'imageAlt' => $siteName,
                'locale' => 'en_US',
                'twitterCard' => 'summary_large_image',
            ],
        ];
    }
}
