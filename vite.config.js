import { defineConfig } from 'vite';

export default defineConfig({
  build: {
    rollupOptions: {
      input: {
        main: 'index.html',
        services: 'services.html',
        booking: 'booking.html',
        prescription: 'prescription.html',
        contact: 'contact.html',
        portal: 'portal.html'
      }
    }
  }
});
