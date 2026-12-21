import { lazy, useSyncExternalStore } from "react";

export const routes = {
  home: { title: "오늘 브리핑", group: "매일 운영", Page: null },
  approvals: {
    title: "승인 대기열",
    group: "매일 운영",
    Page: lazy(() => import("./features/governance/approvals/ApprovalsPage")),
  },
  inbox: {
    title: "통합 인박스",
    group: "매일 운영",
    Page: lazy(() => import("./features/engagement/sns/InboxPage")),
  },
  monitoring: {
    title: "관제센터",
    group: "매일 운영",
    Page: lazy(() => import("./features/operations/monitoring/MonitoringPage")),
  },
  campaigns: {
    title: "캠페인",
    group: "기획 · 제작",
    Page: lazy(() => import("./features/planning/campaigns/CampaignsPage")),
  },
  meetings: {
    title: "전략 회의",
    group: "기획 · 제작",
    Page: lazy(() => import("./features/planning/strategy/StrategyPage")),
  },
  influencers: {
    title: "인플루언서",
    group: "기획 · 제작",
    Page: lazy(() => import("./features/planning/influencers/InfluencersPage")),
  },
  content: {
    title: "콘텐츠",
    group: "기획 · 제작",
    Page: lazy(() => import("./features/engagement/creative/ContentPage")),
  },
  expo: {
    title: "가상 전시장",
    group: "기획 · 제작",
    Page: lazy(() => import("./features/planning/expo/ExpoPage")),
  },
  performance: {
    title: "성과",
    group: "분석 · 돌아보기",
    Page: lazy(() => import("./features/planning/performance/PerformancePage")),
  },
  shopper: {
    title: "미스터리 쇼퍼",
    group: "분석 · 돌아보기",
    Page: lazy(() => import("./features/operations/shopper/ShopperPage")),
  },
  mirror: {
    title: "브랜드 거울 리포트",
    group: "분석 · 돌아보기",
    Page: lazy(() => import("./features/operations/mirror/MirrorPage")),
  },
};
export type Route = keyof typeof routes;
export function routeFrom(hash: string): Route | null {
  const key = hash.split(/[/?]/)[1];
  return hash.startsWith("#/") && Object.hasOwn(routes, key)
    ? (key as Route)
    : null;
}
function subscribe(fn: () => void) {
  window.addEventListener("hashchange", fn);
  return () => window.removeEventListener("hashchange", fn);
}
export function useRoute() {
  return useSyncExternalStore(
    subscribe,
    () => routeFrom(location.hash) ?? "home",
  );
}
