const { getDefaultConfig } = require('expo/metro-config');
const config = getDefaultConfig(__dirname);

// expo-sqlite's browser implementation imports WebAssembly as an asset.
if (!config.resolver.assetExts.includes('wasm'))
  config.resolver.assetExts.push('wasm');

// SQLite web uses SharedArrayBuffer in its worker. These headers are required
// by the browser for the worker's cross-origin isolation context.
config.server.enhanceMiddleware = (middleware) => (req, res, next) => {
  res.setHeader('Cross-Origin-Opener-Policy', 'same-origin');
  res.setHeader('Cross-Origin-Embedder-Policy', 'credentialless');
  middleware(req, res, next);
};

module.exports = config;
