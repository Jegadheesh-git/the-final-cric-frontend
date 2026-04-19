import api from "./axios";

export const getMySubscription = () => api.get("/api/subscriptions/plans/me/");

export const getPlans = () => api.get("/api/subscriptions/plans/");

export const createSubscription = (planCode) =>
  api.post("/api/subscriptions/create/", {
    plan_code: planCode,
  });
