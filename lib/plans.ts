export const PLAN_CONFIG = {
  FREE: {
    credits: 50,
    monthlyPrice: 0,
    yearlyPrice: 0,
  },
  PRO: {
    credits: 100,
    monthlyPrice: 499,
    yearlyPrice: 399 * 12, // ₹4,788
  },
  MAX: {
    credits: 300,
    monthlyPrice: 999,
    yearlyPrice: 899 * 12, // ₹10,788
  },
};

export function calculatePrice(plan: "PRO" | "MAX", interval: "MONTHLY" | "YEARLY") {
  return interval === "MONTHLY" 
    ? PLAN_CONFIG[plan].monthlyPrice 
    : PLAN_CONFIG[plan].yearlyPrice;
}
