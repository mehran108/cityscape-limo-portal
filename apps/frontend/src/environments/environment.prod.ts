// BACKEND_URL is injected at Netlify build time via scripts/set-backend-url.js
// Set BACKEND_URL environment variable in Netlify dashboard to your Render backend URL
// e.g. https://tailor-app-backend.onrender.com
export const baseURL = `https://YOUR_RENDER_BACKEND_URL/api`;
export const environment = {
    GOOGLE: {
      CLIENT_ID: `933155221264-8onrdc0gm9psqksgvrg6maok7mml137q.apps.googleusercontent.com`,
      CLIENT_SECRET: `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`
    },
    OPEN_ROUTE_API_KEY:'5b3ce3597851110001cf6248e31edb8783f3493f8fbe8cb8bbb56eae',
    STRIPE_KEY: `pk_test_51Hj2gqB9ilB7jpgFN2bHruCWhqo0epRZ5NUBgtClQl2y2iK7ajR6vbUf1PzMwxI7T6CoyZNyPlRP31odDNxdpkGo00HYn4KU8o`,
    AppCustomer: `${baseURL}/customers`,
    AppBooking: `${baseURL}/bookings`,
    AppPayment: `${baseURL}/payments`,
  };