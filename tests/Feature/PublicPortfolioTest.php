<?php

use Inertia\Testing\AssertableInertia as Assert;

beforeEach(function () {
    $this->withoutVite();
});

it('serves the public engineering portfolio with meaningful metadata', function () {
    $this->get(route('home'))
        ->assertOk()
        ->assertSee('AI-native software engineer')
        ->assertInertia(fn (Assert $page) => $page
            ->component('Home')
            ->where('seo.siteName', 'Jelle Stekelenburg')
            ->where('seo.description', 'Jelle Stekelenburg, an AI-native software engineer in the Netherlands. Focused on dependable systems, security, and long-term engineering thinking.'));
});

it('serves the public Nuvio project story with its own crawlable metadata', function () {
    $this->get(route('projects.nuvio'))
        ->assertOk()
        ->assertSee('Nuvio - Jelle Stekelenburg')
        ->assertSee(route('projects.nuvio'))
        ->assertInertia(fn (Assert $page) => $page
            ->component('projects/Nuvio')
            ->where('seo.title', 'Nuvio')
            ->where('seo.type', 'article')
            ->where('seo.url', route('projects.nuvio')));
});

it('returns a proper not-found page for unknown and removed authentication routes', function (string $path) {
    $this->get($path)
        ->assertNotFound()
        ->assertInertia(fn (Assert $page) => $page->component('NotFound'));
})->with(['/missing-page', '/login', '/register', '/forgot-password']);

it('does not expose authentication or private storage endpoints', function () {
    expect(app('router')->getRoutes()->hasNamedRoute('register'))->toBeFalse()
        ->and(app('router')->getRoutes()->hasNamedRoute('login'))->toBeFalse()
        ->and(app('router')->getRoutes()->hasNamedRoute('storage.local.upload'))->toBeFalse();
});

it('advertises exactly the indexable portfolio pages in the canonical sitemap', function () {
    $sitemap = simplexml_load_file(public_path('sitemap.xml'));
    expect($sitemap)->not->toBeFalse();

    $urls = array_map(fn ($url): string => (string) $url->loc, iterator_to_array($sitemap->url, false));
    $base = 'https://jellestek.com';
    $expectedUrls = array_map(fn (string $name): string => $base.route($name, absolute: false), array_keys(config('portfolio.pages')));

    expect($urls)->toEqualCanonicalizing($expectedUrls)
        ->and(file_get_contents(public_path('robots.txt')))->toContain('Sitemap: '.$base.'/sitemap.xml');
});

it('publishes the same structured identity in initial HTML and Inertia props', function () {
    $response = $this->get(route('home'))->assertOk();
    $document = new DOMDocument;
    $document->loadHTML($response->getContent(), LIBXML_NOERROR | LIBXML_NOWARNING);
    $scripts = (new DOMXPath($document))->query('//head/script[@type="application/ld+json"]');

    expect($scripts->length)->toBe(1);
    $json = $scripts->item(0)->textContent;
    $data = json_decode($json, true, flags: JSON_THROW_ON_ERROR);
    [$website, $profile] = $data['@graph'];

    expect($data['@context'])->toBe('https://schema.org')
        ->and($website['@type'])->toBe('WebSite')
        ->and($website['url'])->toBe('https://jellestek.com/')
        ->and($website['name'])->toBe('Jelle Stekelenburg')
        ->and($profile['@type'])->toBe('ProfilePage')
        ->and($profile['isPartOf']['@id'])->toBe($website['@id'])
        ->and($profile['mainEntity']['@type'])->toBe('Person')
        ->and($profile['mainEntity']['name'])->toBe('Jelle Stekelenburg')
        ->and($profile['mainEntity']['sameAs'])->toBe([
            'https://github.com/jellestekelenburg',
            'https://www.linkedin.com/in/jelle-stekelenburg/',
        ]);

    $response->assertInertia(fn (Assert $page) => $page->where('seo.structuredData', $json));
});

it('does not present project or missing pages as a profile page', function (string $path, int $status) {
    $this->get($path)
        ->assertStatus($status)
        ->assertDontSee('<script type="application/ld+json"', false);
})->with([
    ['/projects/nuvio', 200],
    ['/missing-page', 404],
]);
