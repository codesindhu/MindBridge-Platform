import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react-swc';
import { VitePWA } from 'vite-plugin-pwa';
import eslint from 'vite-plugin-eslint';
import path from 'path';

export default defineConfig(({ command, mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  
  return {
    plugins: [
      react({
        // Enable React Fast Refresh
        fastRefresh: true,
        // Use SWC for faster builds
        jsxImportSource: '@emotion/react',
        babel: false,
      }),
      
      // ESLint integration
      eslint({
        cache: false,
        include: ['./src/**/*.js', './src/**/*.jsx'],
        exclude: ['node_modules', 'dist'],
      }),
      
      // Progressive Web App
      VitePWA({
        registerType: 'prompt',
        includeAssets: [
          'favicon.ico',
          'apple-touch-icon.png',
          'mask-icon.svg'
        ],
        workbox: {
          globPatterns: [
            '**/*.{js,css,html,ico,png,svg,woff2}'
          ],
          runtimeCaching: [
            {
              urlPattern: /^https:\/\/api\.mindbridge\.app\//,
              handler: 'NetworkFirst',
              options: {
                cacheName: 'api-cache',
                expiration: {
                  maxEntries: 100,
                  maxAgeSeconds: 60 * 60 * 24 // 24 hours
                },
                cacheableResponse: {
                  statuses: [0, 200]
                }
              }
            },
            {
              urlPattern: /^https:\/\/fonts\.googleapis\.com\//,
              handler: 'StaleWhileRevalidate',
              options: {
                cacheName: 'google-fonts-stylesheets',
              }
            },
            {
              urlPattern: /^https:\/\/fonts\.gstatic\.com\//,
              handler: 'CacheFirst',
              options: {
                cacheName: 'google-fonts-webfonts',
                expiration: {
                  maxEntries: 30,
                  maxAgeSeconds: 60 * 60 * 24 * 365 // 1 year
                }
              }
            }
          ]
        },
        manifest: {
          name: 'MindBridge - Mental Health Support',
          short_name: 'MindBridge',
          description: 'Peer-to-peer mental health support platform',
          theme_color: '#667eea',
          background_color: '#ffffff',
          display: 'standalone',
          orientation: 'portrait',
          scope: '/',
          start_url: '/',
          icons: [
            {
              src: 'pwa-192x192.png',
              sizes: '192x192',
              type: 'image/png'
            },
            {
              src: 'pwa-512x512.png',
              sizes: '512x512',
              type: 'image/png'
            },
            {
              src: 'pwa-512x512.png',
              sizes: '512x512',
              type: 'image/png',
              purpose: 'any maskable'
            }
          ],
          categories: ['health', 'medical', 'lifestyle'],
          shortcuts: [
            {
              name: 'Start Chat',
              short_name: 'Chat',
              description: 'Start a peer support conversation',
              url: '/chat',
              icons: [{ src: '/icons/chat.png', sizes: '96x96' }]
            },
            {
              name: 'Mood Check',
              short_name: 'Mood',
              description: 'Track your current mood',
              url: '/mood',
              icons: [{ src: '/icons/mood.png', sizes: '96x96' }]
            },
            {
              name: 'Crisis Support',
              short_name: 'Crisis',
              description: 'Get immediate crisis support',
              url: '/crisis',
              icons: [{ src: '/icons/crisis.png', sizes: '96x96' }]
            }
          ]
        }
      })
    ],

    // Path resolution
    resolve: {
      alias: {
        '@': path.resolve(__dirname, './src'),
        '@components': path.resolve(__dirname, './src/components'),
        '@pages': path.resolve(__dirname, './src/pages'),
        '@hooks': path.resolve(__dirname, './src/hooks'),
        '@services': path.resolve(__dirname, './src/services'),
        '@utils': path.resolve(__dirname, './src/utils'),
        '@store': path.resolve(__dirname, './src/store'),
        '@assets': path.resolve(__dirname, './src/assets'),
        '@styles': path.resolve(__dirname, './src/styles')
      }
    },

    // Environment variables
    define: {
      __APP_VERSION__: JSON.stringify(process.env.npm_package_version),
      __API_URL__: JSON.stringify(env.VITE_API_URL || 'http://localhost:5000/api'),
      __SOCKET_URL__: JSON.stringify(env.VITE_SOCKET_URL || 'http://localhost:5000'),
    },

    // Development server configuration
    server: {
      port: 3000,
      host: true,
      open: true,
      cors: true,
      proxy: {
        '/api': {
          target: env.VITE_API_URL || 'http://localhost:5000',
          changeOrigin: true,
          secure: false,
          ws: true, // Enable WebSocket proxying
        },
        '/socket.io': {
          target: env.VITE_SOCKET_URL || 'http://localhost:5000',
          changeOrigin: true,
          ws: true,
        }
      }
    },

    // Build configuration
    build: {
      target: 'es2020',
      outDir: 'dist',
      assetsDir: 'assets',
      sourcemap: command === 'serve',
      minify: 'esbuild',
      
      // Chunk splitting for better caching
      rollupOptions: {
        output: {
          manualChunks: {
            vendor: ['react', 'react-dom'],
            router: ['react-router-dom'],
            ui: ['@headlessui/react', '@heroicons/react'],
            charts: ['react-chartjs-2', 'chart.js'],
            utils: ['date-fns', 'axios', 'socket.io-client']
          }
        }
      },

      // Performance optimizations
      chunkSizeWarningLimit: 1000,
      cssCodeSplit: true,
      reportCompressedSize: false,
    },

    // Preview configuration
    preview: {
      port: 3000,
      host: true,
      cors: true,
    },

    // Optimization
    optimizeDeps: {
      include: [
        'react',
        'react-dom',
        'react-router-dom',
        'axios',
        'socket.io-client',
        'date-fns',
        'framer-motion'
      ],
      exclude: ['@vite/client', '@vite/env']
    },

    // CSS configuration
    css: {
      postcss: './postcss.config.js',
      devSourcemap: command === 'serve'
    },

    // Testing configuration
    test: {
      globals: true,
      environment: 'jsdom',
      setupFiles: './src/test/setup.js',
      css: true,
      coverage: {
        provider: 'c8',
        reporter: ['text', 'json', 'html'],
        exclude: [
          'node_modules/',
          'src/test/',
          '**/*.test.{js,jsx}',
          '**/*.spec.{js,jsx}'
        ]
      }
    }
  };
});
