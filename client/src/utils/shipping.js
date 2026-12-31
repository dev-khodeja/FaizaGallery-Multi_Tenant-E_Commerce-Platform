// Delivery charge: Dhaka 80 TK, everywhere else 150 TK (the server re-checks this on every order).
export const DHAKA_SHIPPING_PRICE = 80;
export const OUTSIDE_DHAKA_SHIPPING_PRICE = 150;

export const isDhaka = (city) => typeof city === 'string' && /dhaka|dacca|ঢাকা/i.test(city);

export const getShippingPrice = (city) => (isDhaka(city) ? DHAKA_SHIPPING_PRICE : OUTSIDE_DHAKA_SHIPPING_PRICE);
