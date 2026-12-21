import type { SubmitEventHandler } from "react";
export type Submit = SubmitEventHandler<HTMLFormElement>;
export type Action = (key: string, value?: string) => void;
export const users = [
  { name: "윤하린", role: "마케터", avatar: "하", mail: "mkt@yeorum.example" },
  {
    name: "정다온",
    role: "마케팅 책임자",
    avatar: "다",
    mail: "lead@yeorum.example",
  },
  {
    name: "한서윤",
    role: "고객사 관리자",
    avatar: "서",
    mail: "owner@yeorum.example",
  },
  {
    name: "MOA 운영자",
    role: "MOA 운영자",
    avatar: "운",
    mail: "ops@moa.example",
  },
];
export type User = (typeof users)[number];
