<!doctype html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}" data-theme="dark">
<head>
    @php
        $siteName = config('portfolio.site_name');
        $pages = config('portfolio.pages');
        $routeName = request()->route()?->getName() ?? '';
        $isPublicPage = isset($pages[$routeName]);
        $pageMeta = $pages[$routeName] ?? $pages['home'];
        $description = $pageMeta['description'];
        $title = $isPublicPage ? $pageMeta['title'] . ' - ' . $siteName : $siteName;
        $url = $isPublicPage ? request()->url() : url('/');
        $image = asset('img/og.webp');
    @endphp

    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="theme-color" content="#030303">
    <meta name="csrf-token" content="{{ csrf_token() }}">

    <link rel="preload" href="{{ asset('fonts/playfair-regular.woff') }}" as="font" type="font/woff" crossorigin>
    <link rel="preload" href="{{ asset('fonts/dm-regular.woff') }}" as="font" type="font/woff" crossorigin>

    <link rel="icon" type="image/x-icon" href="/favicon/favicon.ico">
    <link rel="icon" type="image/svg+xml" href="/favicon/favicon.svg">
    <link rel="apple-touch-icon" href="/apple-touch-icon.png">

    @vite(['resources/js/app.ts'])

    <x-inertia::head>
        <title>{{ $title }}</title>
        <meta data-inertia="description" name="description" content="{{ $description }}">
        <meta data-inertia="robots" name="robots" content="{{ $isPublicPage ? 'index, follow' : 'noindex, nofollow' }}">
        <link data-inertia="canonical" rel="canonical" href="{{ $url }}">
        <meta data-inertia="og:type" property="og:type" content="{{ $pageMeta['type'] }}">
        <meta data-inertia="og:title" property="og:title" content="{{ $title }}">
        <meta data-inertia="og:description" property="og:description" content="{{ $description }}">
        <meta data-inertia="og:url" property="og:url" content="{{ $url }}">
        <meta data-inertia="og:site_name" property="og:site_name" content="{{ $siteName }}">
        <meta data-inertia="og:locale" property="og:locale" content="en_US">
        <meta data-inertia="og:image" property="og:image" content="{{ $image }}">
        <meta data-inertia="og:image:type" property="og:image:type" content="image/webp">
        <meta data-inertia="og:image:width" property="og:image:width" content="1200">
        <meta data-inertia="og:image:height" property="og:image:height" content="630">
        <meta data-inertia="og:image:alt" property="og:image:alt" content="{{ $siteName }}">
        <meta data-inertia="twitter:card" name="twitter:card" content="summary_large_image">
        <meta data-inertia="twitter:title" name="twitter:title" content="{{ $title }}">
        <meta data-inertia="twitter:description" name="twitter:description" content="{{ $description }}">
        <meta data-inertia="twitter:image" name="twitter:image" content="{{ $image }}">
        <meta data-inertia="twitter:image:alt" name="twitter:image:alt" content="{{ $siteName }}">
        @if (($page['component'] ?? null) === 'Home' && !empty($page['props']['seo']['structuredData']))
            <script type="application/ld+json" data-inertia="structured-data">{!! $page['props']['seo']['structuredData'] !!}</script>
        @endif
    </x-inertia::head>
</head>
<body class="antialiased">
<x-inertia::app />
<div class="grain-overlay" aria-hidden="true"></div>
</body>
</html>
