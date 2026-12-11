import http from 'k6/http';
import { check } from 'k6';

const BASE_URL = __ENV.API_BASE_URL || 'http://host.docker.internal:8080';

export const options = {
  vus: 5,
  iterations: 45,
};

export default function () {
  const res = http.post(
    `${BASE_URL}/api/auth/login`,
    JSON.stringify({ email: 'nadia@arkana.id', password: 'WrongPassword!' }),
    {
      headers: {
        'Content-Type': 'application/json',
        'X-Forwarded-For': '10.99.88.11',
      },
    }
  );

  check(res, {
    'status is 401 or 429': (r) => r.status === 401 || r.status === 429,
    'has rate limit headers': (r) => Boolean(r.headers['X-Ratelimit-Limit'] || r.headers['X-RateLimit-Limit']),
  });
}
