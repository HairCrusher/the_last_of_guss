import http from "k6/http";
import { check, sleep } from "k6";
import { Counter } from "k6/metrics";
import { randomIntBetween } from "https://jslib.k6.io/k6-utils/1.4.0/index.js";
import { textSummary } from "https://jslib.k6.io/k6-summary/0.0.2/index.js";

export const options = {
  vus: Number(__ENV.LT_VUS ?? 10),
  duration: __ENV.LT_DURATION ?? "50s",
  thresholds: {
    http_req_failed: ["rate<0.01"],
    http_req_duration: ["p(95)<300"],
  },
};

const API_BASE_URL = __ENV.BASE_URL ?? "http://localhost:3000/api";
const ADMIN_USERNAME = __ENV.ADMIN_USERNAME ?? "admin";
const ADMIN_PASSWORD = __ENV.ADMIN_PASSWORD ?? "admin123";
const SURVIVOR_PASSWORD = __ENV.SURVIVOR_PASSWORD ?? "survivor123";
const SURVIVOR_COUNT = Number(__ENV.SURVIVOR_COUNT ?? 10);
const MAX_WAIT_FOR_ACTIVE_SECONDS = Number(
  __ENV.MAX_WAIT_FOR_ACTIVE_SECONDS ?? 60,
);

const tapCounts = new Counter("guss_tap_counts");

function login(username, password) {
  const response = http.post(
    `${API_BASE_URL}/auth/login`,
    JSON.stringify({ username, password }),
    {
      headers: { "Content-Type": "application/json" },
    },
  );

  check(response, {
    "login status 200": (res) => res.status === 200,
  });

  const body = response.json();
  return {
    token: body.token,
    user: body.user,
  };
}

function waitForRoundActive(roundId, adminToken) {
  const headers = {
    Authorization: `Bearer ${adminToken}`,
    "Content-Type": "application/json",
  };

  for (let second = 0; second < MAX_WAIT_FOR_ACTIVE_SECONDS; second += 1) {
    const response = http.get(`${API_BASE_URL}/rounds/${roundId}`, { headers });
    if (response.status === 200) {
      const status = response.json().status;
      if (status === "active") {
        return;
      }
    }
    if (response.status !== 200) {
      throw new Error(`waitForRoundActive response ${response.status}`);
    }
    sleep(1);
  }

  throw new Error("Round did not become active within allotted time");
}

export function setup() {
  const admin = login(ADMIN_USERNAME, ADMIN_PASSWORD);
  const adminToken = admin.token;

  const survivors = [];
  for (let i = 1; i <= SURVIVOR_COUNT; i += 1) {
    const username = `loadtest-user-${i}`;
    const survivor = login(username, SURVIVOR_PASSWORD);
    survivors.push({
      id: survivor.user.id,
      token: survivor.token,
      username,
      index: i - 1,
    });
  }

  const roundResponse = http.post(
    `${API_BASE_URL}/rounds`,
    JSON.stringify({}),
    {
      headers: {
        Authorization: `Bearer ${adminToken}`,
        "Content-Type": "application/json",
      },
    },
  );

  check(roundResponse, {
    "round created": (res) => res.status === 201,
  });

  const round = roundResponse.json();
  waitForRoundActive(round.id, adminToken);

  return {
    roundId: round.id,
    adminToken,
    survivors,
    cleanup: {
      roundId: round.id,
      userIds: survivors.map((s) => s.id),
    },
  };
}

export default function (data) {
  const survivors = data.survivors;
  const survivor = survivors[(__VU - 1) % survivors.length];

  const headers = {
    Authorization: `Bearer ${survivor.token}`,
    "Content-Type": "application/json",
  };

  const response = http.post(
    `${API_BASE_URL}/rounds/${data.roundId}/tap`,
    JSON.stringify({}),
    { headers },
  );

  check(response, {
    "tap accepted": (res) => res.status === 200,
  });

  if (response.status === 200) {
    tapCounts.add(1, { user: survivor.username });
  }

  sleep(randomIntBetween(250, 500) / 1000);
}

export function teardown(data) {
  const detailResponse = http.get(
    `${API_BASE_URL}/rounds/${data.cleanup.roundId}`,
    {
      headers: {
        Authorization: `Bearer ${data.adminToken}`,
        "Content-Type": "application/json",
      },
    },
  );

  check(detailResponse, {
    "round detail fetched": (res) => res.status === 200,
  });

  if (detailResponse.status === 200) {
    const detail = detailResponse.json();

    const totalLeaderboardTaps = detail.leaderboard.reduce(
      (acc, entry) => acc + entry.taps,
      0,
    );

    const totalLeaderboardPoints = detail.leaderboard.reduce(
      (acc, entry) => acc + entry.points,
      0,
    );

    check(detail, {
      "teardown: total taps match leaderboard": () =>
        detail.totalTaps === totalLeaderboardTaps,
      "teardown: total points match leaderboard": () =>
        detail.totalPoints === totalLeaderboardPoints,
    });
  }

  const payload = {
    roundId: data.cleanup.roundId,
    userIds: data.cleanup.userIds,
  };

  const cleanupResponse = http.post(
    `${API_BASE_URL}/admin/test-data/cleanup`,
    JSON.stringify(payload),
    {
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${data.adminToken}`,
      },
    },
  );

  check(cleanupResponse, {
    "cleanup succeeded": (res) => res.status === 200,
  });
}

export function handleSummary(data) {
  // Here we could check the tap counts for each user
  // but guss_tap_counts counter do not save tags
  // so we can't check it
  // TODO: fix it

  return {
    stdout: textSummary(data, { indent: "→", enableColors: true }),
  };
}
