/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  webpack: (config, { isServer }) => {
    // Ignore node-specific modules when bundling for the browser
    if (!isServer) {
      config.resolve.fallback = {
        ...config.resolve.fallback,
        fs: false,
        net: false,
        tls: false,
        'pino-pretty': false,
        '@react-native-async-storage/async-storage': false,
      };
    }

    // Ignore warnings for optional dependencies
    config.ignoreWarnings = [
      { module: /pino/ },
      { module: /@react-native-async-storage/ },
    ];

    return config;
  },
}

module.exports = nextConfig
