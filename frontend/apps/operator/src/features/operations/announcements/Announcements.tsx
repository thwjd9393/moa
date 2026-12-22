import { dispatch } from "../../../Screen";
import {
  ox,
  oxStatus,
  icon,
  esc,
  oxDay,
  dialog,
  form,
  input,
  area,
  select,
  oxTenant,
  submit,
  forms,
  isOps,
  err,
  oxSave,
  oxCard,
  oxTable,
  badge,
  opsT,
  oxB,
  commands,
} from "../../../store";
import { Screen } from "../../../Screen";
/* 서비스 홈(/home) 위에 띄우는 공지 · 시연 고객사는 여름빛(t-1) */
export function oxBanner() {
  const banners = ox()
    .posts.filter(
      (x: import("../../../store").Post) =>
        oxStatus(x) === "게시 중" && ["all", "t-1"].includes(x.target),
    )
    .map((x: import("../../../store").Post, index) => (
      <section key={index} className="paper oxNotice">
        {icon("bell", 15)} <strong>{esc(x.title)}</strong>　{esc(x.body)}
      </section>
    ));
  return banners.length ? banners : null;
}
export function oxPost(i = -1) {
  const x = ox().posts[i] || {
    title: "",
    body: "",
    start: oxDay(),
    end: oxDay(),
    target: "all",
  };
  dialog(
    "공지 작성 및 수정",
    form(
      "oxPost",
      <>
        {input("제목", "title", x.title)}
        {area("내용", "body", x.body)}
        {select(
          "노출 대상",
          "target",
          [["all", "전체 고객사"], ...oxTenant()],
          x.target,
        )}
        <div className="fields">
          {input("시작일", "start", x.start, { type: "date" })}
          {input("종료일", "end", x.end, { type: "date" })}
        </div>
        {submit("게시 일정 저장")}
      </>,
      String(i),
    ),
  );
}
forms.oxPost = (d, f, v) => {
  if (!isOps()) return;
  if (d.start > d.end || !d.body.trim() || !d.title.trim())
    return err(f, "게시 기간과 내용을 확인하세요.");
  const { title, body, start, end, target } = d;
  const post = { title, body, start, end, target };
  if (+v < 0) ox().posts.unshift(post);
  else ox().posts[Number(v)] = post;
  oxSave("공지 일정 저장 완료");
};
const body = () => (
  <>
    {oxCard(
      "공지 목록",
      oxTable(
        ["상태", "제목 및 내용", "대상", "노출 기간", "관리"],
        ox().posts.map((x, i) => [
          badge(oxStatus(x)),
          <>
            {esc(x.title)}
            <small>{esc(x.body)}</small>
          </>,
          esc(opsT().find((t) => t.id === x.target)?.n || "전체"),
          esc(x.start) + " ~ " + esc(x.end),
          <>
            {oxB("수정", "oxPost|" + i, "textlink")}{" "}
            {oxStatus(x) !== "종료"
              ? oxB("종료", "stopPost|" + i, "quiet")
              : ""}
          </>,
        ]),
      ),

      <button
        type="button"
        className="primary"
        onClick={(e) => dispatch("oxPost", e.currentTarget)}
      >
        {icon("plus", 16)}공지 작성
      </button>,
    )}
    {oxCard(
      "여름빛 홈 미리보기",
      oxBanner() || <small>현재 여름빛에 노출되는 공지가 없어요.</small>,
    )}
  </>
);

commands.oxPost = (_, [i]) => oxPost(i === undefined ? -1 : Number(i));
commands.stopPost = (_, [i]) => {
  ox().posts[Number(i)].stop = true;
  oxSave("게시 종료");
};

export function AnnouncementsPage() {
  return (
    <Screen
      route="announcements"
      title="공지"
      description="고객사 홈에 표시할 공지와 노출 기간을 관리합니다."
      feature="F-091"
      source={body()}
    />
  );
}
