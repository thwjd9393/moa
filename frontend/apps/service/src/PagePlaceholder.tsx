import "./styles/page.css";

export function PagePlaceholder({ title }: { title: string }) {
  return (
    <section className="service-page">
      <h1>{title}</h1>
      <div className="service-panel">
        <h2>화면 준비 중</h2>
        <p>이 메뉴는 아직 개발 중이에요.</p>
        <a className="primary" href="#/home">
          오늘 브리핑으로
        </a>
      </div>
    </section>
  );
}
