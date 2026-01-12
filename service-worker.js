// Tên cache
const CACHE_NAME = 'toan-co-ban-v1';

// Files để cache
const filesToCache = [
  './',
  './index.html',
  './app.js',
  './style.css',
  './manifest.json'
];

// Cài đặt Service Worker
self.addEventListener('install', event => {
  console.log('[Service Worker] Đang cài đặt...');
  
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => {
        console.log('[Service Worker] Đang cache app files');
        return cache.addAll(filesToCache);
      })
      .then(() => {
        console.log('[Service Worker] Cài đặt thành công');
        return self.skipWaiting();
      })
  );
});

// Kích hoạt Service Worker
self.addEventListener('activate', event => {
  console.log('[Service Worker] Đang kích hoạt...');
  
  // Xóa cache cũ
  event.waitUntil(
    caches.keys().then(cacheNames => {
      return Promise.all(
        cacheNames.map(cacheName => {
          if (cacheName !== CACHE_NAME) {
            console.log('[Service Worker] Xóa cache cũ:', cacheName);
            return caches.delete(cacheName);
          }
        })
      );
    }).then(() => {
      console.log('[Service Worker] Kích hoạt thành công');
      return self.clients.claim();
    })
  );
});

// Xử lý fetch requests
self.addEventListener('fetch', event => {
  // Bỏ qua các request không phải HTTP
  if (!event.request.url.startsWith('http')) return;
  
  event.respondWith(
    caches.match(event.request)
      .then(response => {
        // Trả về từ cache nếu có
        if (response) {
          console.log('[Service Worker] Đang phục vụ từ cache:', event.request.url);
          return response;
        }
        
        // Nếu không có trong cache, fetch từ network
        console.log('[Service Worker] Đang fetch từ network:', event.request.url);
        return fetch(event.request)
          .then(response => {
            // Kiểm tra response hợp lệ
            if (!response || response.status !== 200 || response.type !== 'basic') {
              return response;
            }
            
            // Clone response để cache
            const responseToCache = response.clone();
            
            caches.open(CACHE_NAME)
              .then(cache => {
                cache.put(event.request, responseToCache);
                console.log('[Service Worker] Đã cache mới:', event.request.url);
              });
            
            return response;
          })
          .catch(error => {
            console.log('[Service Worker] Fetch thất bại:', error);
            // Có thể trả về trang offline ở đây
          });
      })
  );
});

// Xử lý message từ app
self.addEventListener('message', event => {
  if (event.data.action === 'skipWaiting') {
    self.skipWaiting();
  }
});