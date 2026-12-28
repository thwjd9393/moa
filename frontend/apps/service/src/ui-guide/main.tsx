import { useEffect, useState, type ReactNode } from "react";
import { createRoot } from "react-dom/client";
import "../styles/studio.css";
import { apply, palette, presets } from "../theme";
import { plain } from "../Ambient";
import { Button, Badge, DataTable, ProgressBar, BarChart } from "../ui";
import "./guide.css";

const sections = [
  ["Button", "버튼"], ["Badge", "배지"], ["DataTable", "데이터 표"],
  ["ProgressBar", "달성률 막대"], ["BarChart", "가로 막대 차트"], ["Tokens", "디자인 토큰"],
];
const themes = ["기본", "다크", "라벤더"];
const colors = [
  ["primary","주요 동작"], ["accent","강조"], ["surface","카드"], ["ink","제목"],
  ["good","성공"], ["warn","주의"], ["bad","오류"], ["chart","차트"],
];
const stages = [
  ["success", "승인 완료"], ["warning", "승인 대기"], ["danger", "반려"],
  ["info", "진행 중"], ["neutral", "종료"],
] as const;
const campaigns = [
  { id: "sun", name: "여름 선케어 상담", result: "74건", stage: 3 },
  { id: "duo", name: "선케어 듀오 기획전", result: "120건", stage: 4 },
  { id: "voice", name: "여름빛 고객 인터뷰", result: "8건", stage: 3 },
];
const chartItems = [{ label: "인스타그램", value: 75 }, { label: "네이버 검색", value: 45 }];
const samples = [62, 0, 125, null, null];
const importLine = (name: string) => 'import { ' + name + ' } from "../ui";\n\n';

function Choices({ label, options, active, change }: {
  label: string; options: string[]; active: number; change: (value: number) => void;
}) {
  return <div className="guide-choices" role="group" aria-label={label}>
    {options.map((option, i) => <button key={option} type="button"
      aria-pressed={i === active} onClick={() => change(i)}>{option}</button>)}
  </div>;
}

function Example({ index, desc, code, children, controls }: {
  index: number; desc: string; code: string; children: ReactNode; controls?: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const [feedback, setFeedback] = useState("");
  const [id, title] = sections[index];
  async function copy() {
    try {
      await navigator.clipboard.writeText(code);
      setFeedback("복사했어요");
    } catch {
      setFeedback("코드를 직접 선택해 복사해 주세요");
    }
  }
  return <section id={id} aria-labelledby={id + "-title"} className="guide-example">
    <header>
      <div><h2 id={id + "-title"}>{title} <code>{id}</code></h2><p>{desc}</p></div>
      <button className="guide-code-toggle" type="button" aria-expanded={open}
        aria-controls={id + "-code"} onClick={() => { setOpen(!open); setFeedback(""); }}>
        <span aria-hidden="true">&lt;/&gt;</span> {open ? "코드 닫기" : "코드 보기"}</button>
    </header>
    <div className="guide-preview">{children}</div>
    {controls && <div className="guide-options">{controls}</div>}
    <div className="guide-snippet" id={id + "-code"} hidden={!open}>
      <div><small>{id === "Tokens" ? "CSS" : "TSX · 파일 위치에 맞춰 ui 경로를 수정하세요"}</small>
        <span role="status">{feedback}</span><button type="button" onClick={copy}>복사</button></div>
      <pre><code>{code}</code></pre>
    </div>
  </section>;
}

function ButtonExample() {
  const [mode, setMode] = useState(0);
  const [notice, setNotice] = useState("");
  const variants = ["primary", "secondary", "quiet", "danger"] as const;
  const labels = ["후보 저장", "다시 선택", "상세 보기", "후보 제외"];
  return <Example index={0} desc="실행할 작업의 중요도에 따라 버튼을 골라요."
    controls={<Choices label="버튼 상태" options={["기본", "로딩", "비활성"]} active={mode}
      change={i => { setMode(i); setNotice(""); }} />}
    code={importLine("Button") + variants.map((v,i) =>
      '<Button variant="' + v + '"' + (mode === 1 ? " loading" : mode === 2 ? " disabled" : "") +
      ' onClick={() => console.log("' + labels[i] + '")}>' + labels[i] + '</Button>').join("\n")}>
    <div className="guide-row">{variants.map((v, i) => <Button key={v} variant={v}
      loading={mode === 1} disabled={mode === 2} onClick={() => setNotice(labels[i] + " 버튼을 눌렀어요.")}>
      {labels[i]}</Button>)}</div>
    <span className="guide-notice" role="status">{notice}</span>
  </Example>;
}

function TableExample() {
  const [mode, setMode] = useState(0);
  const [selected, setSelected] = useState("");
  function change(i: number) { setMode(i); setSelected(""); }
  const tableCode = importLine("DataTable, Badge") +
    'const rows = ' + JSON.stringify(campaigns.map(r => ({ name:r.name, result:r.result,
      status:stages[r.stage][1], tone:stages[r.stage][0] })),null,2) + ' as const;\n\n' +
    '<DataTable caption="캠페인 실적" rows={' + (mode === 1 ? 'rows.slice(0, 0)' : 'rows') +
    '} rowKey={r => r.name}' + (mode === 2 ? ' loading' : mode === 3 ? ' error="조회 실패" onRetry={() => console.log("재시도")}' : '') +
    '\n  columns={[\n    { key: "name", label: "캠페인", cell: r => <button onClick={() => console.log(r.name)}>{r.name}</button> },\n    { key: "status", label: "상태", cell: r => <Badge tone={r.tone}>{r.status}</Badge> },\n    { key: "result", label: "실적", align: "right", cell: r => r.result },\n  ]}\n/>';
  return <Example index={2} desc="캠페인 이름을 누르거나 조회 상태를 바꿔 보세요." code={tableCode}
    controls={<Choices label="표 조회 상태" options={["정상", "빈 목록", "로딩", "오류"]} active={mode} change={change} />}>
    <DataTable caption="캠페인 실적" rows={mode === 1 ? [] : campaigns} rowKey={r => r.id}
      loading={mode === 2} error={mode === 3 ? "실적을 불러오지 못했어요." : undefined}
      onRetry={() => change(0)}
      columns={[
        { key:"name", label:"캠페인", cell: r => <button type="button" className="guide-link" onClick={() => setSelected(r.name)}>{r.name}</button> },
        { key:"state", label:"상태", cell: r => <Badge tone={stages[r.stage][0]}>{stages[r.stage][1]}</Badge> },
        { key:"result", label:"실적", align:"right", cell: r => r.result },
      ]} />
    <span className="guide-notice" role="status">{selected && "선택한 캠페인 · " + selected}</span>
  </Example>;
}

function Guide() {
  const [theme, setTheme] = useState(0);
  const [pct, setPct] = useState(0);
  const [chart, setChart] = useState(0);
  const [current, setCurrent] = useState(location.hash.slice(1) || "Button");
  useEffect(() => {
    function followScroll() {
      const bottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
      const visible = sections.filter(([id]) => (document.getElementById(id)?.getBoundingClientRect().top ?? Infinity) <= 130);
      setCurrent(bottom ? "Tokens" : visible.at(-1)?.[0] ?? "Button");
    }
    window.addEventListener("scroll", followScroll, { passive: true });
    return () => window.removeEventListener("scroll", followScroll);
  }, []);
  const items = chart === 1 ? chartItems.map((r,i) => ({ ...r, value: i ? null : 0 })) : chart === 2 ? [] : chartItems;
  function switchTheme(i: number) {
    apply(i ? palette(presets.find(x => x[0] === themes[i])!) : plain);
    setTheme(i);
  }
  return <>
    <header className="guide-top"><div>
      <a href="#top" className="guide-logo" onClick={() => setCurrent("Button")}>
        <img src="/assets/moa-fav.svg" width="30" height="30" alt="" />MOA <span>UI 가이드</span>
      </a>
      <Choices options={themes} label="가이드 테마" active={theme} change={switchTheme} />
    </div></header>
    <div className="guide-layout">
      <nav aria-label="부품 목록"><small>컴포넌트</small>
        {sections.map(([id, title], i) => <a key={id} href={"#" + id}
          onClick={() => setCurrent(id)} aria-current={current===id ? "location" : undefined}>
          <span>{i === 5 ? "◇" : "0" + (i + 1)}</span>{title}</a>)}
      </nav>
      <main id="top">
        <div className="guide-intro">
          <div><strong>개발용 미리보기</strong><h1>공통 UI 가이드</h1>
            <p>상태를 바꾸고 필요한 코드를 복사하세요.<br/>시연 데이터로 작동하며 실제 업무에는 반영되지 않아요.</p></div>
          <svg viewBox="0 0 220 132" width="220" aria-hidden="true">
            {[0,1,2].map(i => <g key={i} transform={"translate(" + (4+i*28) + "," + (54-i*22) + ")"}>
              <rect x="0" width="140" height="70" rx="14" fill={["#ab7beb","#ccb0fa","#fff"][i]} stroke="#7146ae" strokeOpacity=".35"/>
              <rect x="15" y="16" width="24" height="24" rx="8" fill="#e9deff"/>
              <path d="M21 28l4 4 8-9" fill="none" stroke="#6736bb" strokeWidth="2.6" strokeLinecap="round"/>
              <path d="M53 21h65M53 33h43M18 53h91" stroke="#8250d3" strokeWidth="5" strokeLinecap="round"/>
            </g>)}
          </svg>
        </div>
        <ButtonExample />
        <Example index={1} desc="상태에 맞는 색상과 문구를 함께 사용해요."
          code={importLine("Badge") + stages.map(([tone, label]) =>
            '<Badge tone="' + tone + '">' + label + '</Badge>').join("\n")}>
          <div className="guide-row">{stages.map(([tone,label]) => <Badge key={tone} tone={tone}>{label}</Badge>)}</div>
        </Example>
        <TableExample />
        <Example index={3} desc="목표를 넘기면 실제 비율은 남기고 막대는 100%까지만 채워요."
          controls={<Choices label="달성률 사례" options={["62%", "0%", "125%", "집계 전", "목표 미설정"]} active={pct} change={setPct} />}
          code={importLine("ProgressBar") + '<ProgressBar label="방문 목표 달성률" value={' + samples[pct] + '}' +
            (pct === 4 ? ' missing="no-target"' : '') + ' />'}>
          <ProgressBar label="방문 목표 달성률" value={samples[pct]} missing={pct === 4 ? "no-target" : "pending"} />
        </Example>
        <Example index={4} desc="가장 큰 값에 맞춰 같은 단위의 실적을 비교해요."
          controls={<Choices label="차트 사례" options={["정상", "0건과 집계 전", "빈 목록"]} active={chart} change={setChart} />}
          code={importLine("BarChart") + '<BarChart label="채널별 구매" unit="건" items={' + JSON.stringify(items,null,2) + '} />'}>
          <BarChart label="채널별 구매" unit="건" items={items} />
        </Example>
        <Example index={5} desc="앱의 테마를 그대로 사용해요. 위에서 테마를 바꾸면 적용된 색상이 표시돼요."
          code={'.example {\n' + colors.map(([key]) => '  --example-' + key + ': var(--' + key + ');').join("\n") + '\n}'}>
          <div className="guide-colors">{colors.map(([key, label]) =>
            <div key={key}><span style={{background:'var(--'+key+')'}}/><b>{label}</b>
            <code>--{key}</code><small>{getComputedStyle(document.documentElement).getPropertyValue('--'+key).trim()}</small></div>)}</div>
        </Example>
      </main>
    </div>
  </>;
}

if (import.meta.env.DEV) createRoot(document.getElementById("guide")!).render(<Guide />);
