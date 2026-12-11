import http from 'k6/http';
import { check, sleep } from 'k6';

const BASE_URL = __ENV.API_BASE_URL || 'http://host.docker.internal:8080';

export const options = {
  stages: [
    { duration: '5s', target: 50 },
    { duration: '15s', target: 150 },
    { duration: '10s', target: 250 },
    { duration: '5s', target: 0 },
  ],
  thresholds: {
    http_req_failed: ['rate<0.01'],
    'http_req_duration{endpoint:health}': ['p(95)<100'],
    'http_req_duration{endpoint:paginated}': ['p(95)<250'],
    'http_req_duration{endpoint:bootstrap}': ['p(95)<900'],
  },
};

export function setup() {
  const loginRes = http.post(
    `${BASE_URL}/api/auth/login`,
    JSON.stringify({ email: 'nadia@arkana.id', password: 'Minutly123!' }),
    {
      headers: {
        'Content-Type': 'application/json',
        'X-Forwarded-For': '10.10.0.1',
      },
    }
  );
  const saRes = http.post(
    `${BASE_URL}/api/auth/login`,
    JSON.stringify({ email: 'superadmin@minutly.id', password: 'Minutly123!' }),
    {
      headers: {
        'Content-Type': 'application/json',
        'X-Forwarded-For': '10.10.0.2',
      },
    }
  );

  check(loginRes, { 'setup user login 200': (r) => r.status === 200 });
  check(saRes, { 'setup superadmin login 200': (r) => r.status === 200 });

  return {
    userToken: loginRes.json('data.accessToken'),
    saToken: saRes.json('data.accessToken'),
  };
}

export default function (data) {
  const virtualIP = `10.20.${Math.floor(__VU / 250)}.${(__VU % 250) + 1}`;
  const userHeaders = {
    Authorization: `Bearer ${data.userToken}`,
    'X-Forwarded-For': virtualIP,
  };
  const saHeaders = {
    Authorization: `Bearer ${data.saToken}`,
    'X-Forwarded-For': virtualIP,
  };

  // 1. Healthcheck (PostgreSQL via PgBouncer + Redis)
  const health = http.get(`${BASE_URL}/api/health`, {
    headers: { 'X-Forwarded-For': virtualIP },
    tags: { endpoint: 'health' },
  });
  check(health, {
    'health 200': (r) => r.status === 200,
    'redis connected': (r) => r.json('data.redisStatus') === 'connected',
    'pgbouncer active': (r) => r.json('data.databasePoolMode') === 'pgbouncer:transaction',
  });

  // 2. User Workspace Bootstrap (setiap 5 iterasi - pola SPA initial load)
  if (__ITER % 5 === 0) {
    const boot = http.get(`${BASE_URL}/api/user/bootstrap`, {
      headers: userHeaders,
      tags: { endpoint: 'bootstrap' },
    });
    check(boot, { 'user bootstrap 200': (r) => r.status === 200 });
  }

  // 3. Server-Side Paginated Endpoints (navigasi tabel/halaman)
  const meetings = http.get(`${BASE_URL}/api/user/meetings?page=1&limit=20`, {
    headers: userHeaders,
    tags: { endpoint: 'paginated' },
  });
  check(meetings, {
    'user meetings paginated 200': (r) => r.status === 200,
    'has pagination meta': (r) => r.json('data.pagination.limit') === 20,
  });

  const todos = http.get(`${BASE_URL}/api/user/todos?page=1&limit=20`, {
    headers: userHeaders,
    tags: { endpoint: 'paginated' },
  });
  check(todos, { 'user todos paginated 200': (r) => r.status === 200 });

  if (__ITER % 3 === 0) {
    const ws = http.get(`${BASE_URL}/api/superadmin/workspaces?page=1&limit=20`, {
      headers: saHeaders,
      tags: { endpoint: 'paginated' },
    });
    check(ws, { 'superadmin workspaces 200': (r) => r.status === 200 });

    const audit = http.get(`${BASE_URL}/api/superadmin/audit-logs?page=1&limit=20`, {
      headers: saHeaders,
      tags: { endpoint: 'paginated' },
    });
    check(audit, { 'superadmin audit-logs 200': (r) => r.status === 200 });

    const fin = http.get(`${BASE_URL}/api/superadmin/finance?period=Bulanan&page=1&limit=20`, {
      headers: saHeaders,
      tags: { endpoint: 'paginated' },
    });
    check(fin, { 'superadmin finance 200': (r) => r.status === 200 });
  }

  sleep(0.8);
}
