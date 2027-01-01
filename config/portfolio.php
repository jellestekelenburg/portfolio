<?php

$siteName = 'Jelle Stekelenburg';
$homeUrl = 'https://jellestek.com/';
$homeDescription = 'Jelle Stekelenburg, an AI-native software engineer in the Netherlands. Focused on dependable systems, security, and long-term engineering thinking.';

return [
    'site_name' => $siteName,

    'pages' => [
        'home' => [
            'title' => 'AI-native software engineer',
            'description' => $homeDescription,
            'structured_data' => [
                '@context' => 'https://schema.org',
                '@graph' => [
                    [
                        '@type' => 'WebSite',
                        '@id' => $homeUrl.'#website',
                        'name' => $siteName,
                        'url' => $homeUrl,
                    ],
                    [
                        '@type' => 'ProfilePage',
                        '@id' => $homeUrl.'#profile',
                        'url' => $homeUrl,
                        'isPartOf' => ['@id' => $homeUrl.'#website'],
                        'mainEntity' => [
                            '@type' => 'Person',
                            '@id' => $homeUrl.'#person',
                            'name' => $siteName,
                            'url' => $homeUrl,
                            'jobTitle' => 'AI-native software engineer',
                            'description' => $homeDescription,
                            'sameAs' => [
                                'https://github.com/jellestekelenburg',
                                'https://www.linkedin.com/in/jelle-stekelenburg/',
                            ],
                        ],
                    ],
                ],
            ],
            'type' => 'website',
        ],
        'projects.nuvio' => [
            'title' => 'Nuvio',
            'description' => 'A closer look at Nuvio, a personal cloud file manager, and the engineering decisions behind a simple file upload.',
            'type' => 'article',
        ],
    ],
];
