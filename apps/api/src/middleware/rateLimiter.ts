import rateLimit from 'express-rate-limit';

export const createRateLimiter = (
  windowMs = 15 * 60 * 1000, // 15 minutes
  max = 100,
  message = 'Too many requests from this IP, please try again after 15 minutes',
) => {
  return rateLimit({
    windowMs,
    max,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
      success: false,
      message,
    },
  });
};

export const apiRateLimiter = createRateLimiter(15 * 60 * 1000, 200);
export const authRateLimiter = createRateLimiter(
  15 * 60 * 1000,
  20,
  'Too many login/auth attempts, please try again later',
);
