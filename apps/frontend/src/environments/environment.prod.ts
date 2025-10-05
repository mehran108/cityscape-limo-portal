export const baseURL = `https://api.cityscapelimo.com/api`;
export const environment = {
  apiUrl: baseURL,
  GOOGLE: {
    CLIENT_ID: `933155221264-8onrdc0gm9psqksgvrg6maok7mml137q.apps.googleusercontent.com`,
    CLIENT_SECRET: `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`
  },
  OPEN_ROUTE_API_KEY:'5b3ce3597851110001cf6248e31edb8783f3493f8fbe8cb8bbb56eae',
  STRIPE_KEY: `pk_live_51R4QI0HFyqbH2YcnOfzoGMxz5Mqfsm8jmdWnkc3JqdeqmfuniQVc6P96FJgSICscKju7d0XOLMny1tjqe0bJIlfZ00a4hj3fsB`,
  AppCustomer: `${baseURL}/customers`,
  AppBooking: `${baseURL}/bookings`,
  AppPayment: `${baseURL}/payments`,
  AppUser: `${baseURL}/users`,
};
