import { withPayload } from '@payloadcms/next/withPayload';

/**
 * Split-chunk test for JS from the given node_modules packages. CSS is left
 * to Next, otherwise the Payload admin styles land in a shared chunk that
 * every site page loads.
 */
const jsFrom = pattern => module =>
  pattern.test(module.resource || '') &&
  !/\.(css|scss|sass)$/.test(module.resource || '');

/** @type {import('next').NextConfig} */
const nextConfig = {
  distDir: 'build',
  async headers() {
    return [
      {
        // Uploaded CMS files are user content; never let a browser sniff a
        // different type than the one sent.
        source: '/api/:collection(afbeeldingen|bijlagen)/file/:path*',
        headers: [{ key: 'X-Content-Type-Options', value: 'nosniff' }],
      },
    ];
  },
  async redirects() {
    return [
      {
        source: '/bestanden',
        destination: '/downloads',
        permanent: true,
      },
      {
        source: '/bestanden/',
        destination: '/downloads',
        permanent: true,
      },
      // Old insurance URLs; each one points at its closest new page so the
      // rankings those pages built up are not lost.
      {
        source: '/verzekeringen',
        destination: '/zakelijke-verzekeringen',
        permanent: true,
      },
      {
        source: '/verzekeringen/zakelijk',
        destination: '/zakelijke-verzekeringen',
        permanent: true,
      },
      {
        source: '/verzekeringen/particulier',
        destination: '/particuliere-verzekeringen',
        permanent: true,
      },
      {
        source: '/taxi',
        destination: '/taxi-en-wagenparkverzekering',
        permanent: true,
      },
      {
        source: '/risk-management',
        destination: '/risicoadvies',
        permanent: true,
      },
      // This address still appears in circulated material and in inbound
      // links, so it has to keep resolving.
      {
        source: '/meld-schade',
        destination: '/schade-melden',
        permanent: true,
      },
      // Keyword spellings people type and link to.
      {
        source: '/taxiverzekering',
        destination: '/taxi-en-wagenparkverzekering',
        permanent: true,
      },
      {
        source: '/taxi-verzekering',
        destination: '/taxi-en-wagenparkverzekering',
        permanent: true,
      },
      // Safety net for www traffic that reaches the app: one hop to the apex.
      // nginx should answer www itself so the hop never gets this far.
      {
        source: '/:path*',
        has: [{ type: 'host', value: 'www.tisrm.nl' }],
        destination: 'https://tisrm.nl/:path*',
        permanent: true,
      },
    ];
  },
  images: {
    formats: ['image/webp', 'image/avif'],
    deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048, 3840],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
    minimumCacheTTL: 60 * 60 * 24 * 30,
    dangerouslyAllowSVG: true,
    contentDispositionType: 'attachment',
    contentSecurityPolicy: "default-src 'self'; script-src 'none'; sandbox;",
    remotePatterns: [],
    // Site images under /public and CMS uploads, served by Payload at
    // /api/afbeeldingen/file/…; no query strings.
    localPatterns: [
      { pathname: '/api/afbeeldingen/file/**', search: '' },
      { pathname: '/**', search: '' },
    ],
    unoptimized: false,
    loader: 'default',
    path: '/_next/image',
    domains: [],
    loaderFile: undefined,
    disableStaticImages: false,
  },
  typedRoutes: true,
  experimental: {
    // typescript is aliased to @typescript/typescript6 for the compiler API;
    // @typescript/native provides tsc 7. Disable CLI mode so Next uses the API.
    useTypeScriptCli: false,
    // Unknown URLs: the site and the Payload admin have separate root
    // layouts, so the app-wide 404 is src/app/global-not-found.tsx.
    globalNotFound: true,
    ...(process.env.TURBOPACK !== '1' && {
      optimizePackageImports: [
        'framer-motion',
        'react-icons',
        'react-hook-form',
        'axios',
        'clsx',
      ],
      optimizeCss: true,
      scrollRestoration: true,
      optimizeServerReact: true,
      webVitalsAttribution: ['CLS', 'LCP', 'FCP', 'INP', 'TTFB'],
    }),
  },
  serverExternalPackages: ['@next/bundle-analyzer'],
  turbopack: {
    rules: {
      '*.svg': {
        loaders: ['@svgr/webpack'],
        as: '*.js',
      },
    },
    resolveAlias: {
      '@': './src',
    },
  },
  compiler: {
    // Keep error and warn: Payload hooks and the job runner log through them.
    removeConsole:
      process.env.NODE_ENV === 'production'
        ? { exclude: ['error', 'warn'] }
        : false,
    reactRemoveProperties: process.env.NODE_ENV === 'production',
  },
  generateEtags: true,
  poweredByHeader: false,
  compress: true,
  reactStrictMode: true,
  ...(process.env.TURBOPACK !== '1' && {
    // Prefer optimizePackageImports over modularizeImports for react-icons —
    // per-icon file transforms break on react-icons >=5.7 packaging.
    modularizeImports: {},
  }),
  bundlePagesRouterDependencies: true,
  webpack: (config, { isServer, dev, webpack }) => {
    if (isServer) {
      config.resolve.fallback = {
        ...config.resolve.fallback,
        fs: false,
      };
      
      config.plugins.push(
        new webpack.BannerPlugin({
          banner: "if (typeof global !== 'undefined' && typeof global.File === 'undefined') { global.File = class File { constructor() { return {}; } }; }",
          raw: true,
          entryOnly: false,
        })
      );
    }

    // Production optimizations
    if (!dev && !isServer) {
      // Enhanced code splitting
      config.optimization.splitChunks = {
        chunks: 'all',
        minSize: 30000,
        maxSize: 500000,
        minChunks: 1,
        cacheGroups: {
          ...config.optimization.splitChunks.cacheGroups,
          vendor: {
            test: jsFrom(/[\\/]node_modules[\\/]/),
            name: 'vendors',
            chunks: 'all',
            priority: 10,
            minSize: 50000,
            maxSize: 500000,
          },
          chakra: {
            test: jsFrom(/[\\/]node_modules[\\/]@chakra-ui[\\/]/),
            name: 'chakra',
            chunks: 'all',
            priority: 25,
            minSize: 30000,
            maxSize: 300000,
          },
          framer: {
            test: jsFrom(/[\\/]node_modules[\\/]framer-motion[\\/]/),
            name: 'framer',
            chunks: 'all',
            priority: 25,
            minSize: 30000,
            maxSize: 200000,
          },
          react: {
            test: jsFrom(/[\\/]node_modules[\\/](react|react-dom)[\\/]/),
            name: 'react',
            chunks: 'all',
            priority: 20,
            minSize: 30000,
            maxSize: 200000,
          },
        },
      };

      // Add performance hints
      config.performance = {
        hints: 'warning',
        maxEntrypointSize: 400000,
        maxAssetSize: 300000,
      };
    }

    // Add webpack optimizations for all builds
    // sideEffects stays at webpack's default: forcing it off drops the
    // Payload admin's CSS imports.
    config.optimization.usedExports = true;

    return config;
  },
};

export default withPayload(nextConfig, { devBundleServerPackages: false });
