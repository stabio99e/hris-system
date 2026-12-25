<?php

return [
    'ops_domain' => env('OPS_DOMAIN', 'ops.tepathr.id'),
    'ops_subdomain_only' => filter_var(env('OPS_SUBDOMAIN_ONLY', false), FILTER_VALIDATE_BOOLEAN),
    'ops_require_cf_access' => filter_var(env('OPS_REQUIRE_CF_ACCESS', false), FILTER_VALIDATE_BOOLEAN),
    'api_domain' => env('API_DOMAIN', 'api.tepathr.id'),
    'cdn_base_url' => env('CDN_BASE_URL', ''),
    'admin_emails' => array_values(array_filter(array_map(
        fn ($v) => strtolower(trim($v)),
        explode(',', (string) env('PLATFORM_ADMIN_EMAILS', ''))
    ))),
];
