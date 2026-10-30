export default function CampusMap() {
  return (
    <svg className="about-campus-map" viewBox="0 0 610 590" role="img" aria-labelledby="campus-map-title campus-map-description">
      <title id="campus-map-title">공주대학교 천안캠퍼스 전시장 안내도</title>
      <desc id="campus-map-description">정문에서 직진한 뒤 오른쪽으로 이동하면 10공학관 1층 다목적홀에 도착합니다. 정문 주변에 롯데리아와 세븐일레븐이 있습니다.</desc>
      <defs><clipPath id="campus-map-crop"><rect width="610" height="590" /></clipPath></defs>
      <g clipPath="url(#campus-map-crop)">
        <image href="/images/about/campus-map.png" x={-111.142} y={-18.29} width={867.298} height={608.467} preserveAspectRatio="none" />
      </g>
      <image href="/images/about/map-dot-lotteria.svg" x={174} y={474} width={17} height={17} />
      <image href="/images/about/map-dot-building.svg" x={478} y={272} width={17} height={16} />
      <image href="/images/about/map-dot-entrance.svg" x={348} y={508} width={17} height={17} />
      <image href="/images/about/map-dot-store.svg" x={300} y={482} width={16} height={17} />
      <image href="/images/about/map-route-vertical.svg" width={313} height={2} transform="translate(355 516) rotate(-90)" />
      <image href="/images/about/map-route-horizontal.svg" x={356} y={203} width={132} height={2} />
      <image href="/images/about/map-route-arrow.svg" width={24} height={14.7279} transform="translate(494.364 204) rotate(90)" />
      <g fill="#111318" fontSize={14} letterSpacing={0.08}>
        <text x={157} y={466}>롯데리아</text>
        <text x={272} y={474}>세븐일레븐</text>
      </g>
      <g fill="#ff483c" fontSize={18} fontWeight={600} letterSpacing={0.08}>
        <text x={507} y={285}>10 공학관</text>
        <text x={377} y={522}>공주대학교 정문</text>
      </g>
    </svg>
  );
}
