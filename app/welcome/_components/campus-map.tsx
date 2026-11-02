import Image from "next/image";

export default function WelcomeCampusMap() {
  return <Image className="welcome-campus-map block h-[66svh] w-full max-w-[610px] self-center justify-self-center object-contain [@media(max-width:600px)]:h-[38svh]" src="/images/shared/campus-map/location-map.png" width={1830} height={1770}
    sizes="(max-width: 600px) calc(100vw - 64px), (max-width: 900px) calc(100vw - 80px), 610px"
    alt="공주대학교 천안캠퍼스 전시장 안내도. 정문에서 붉은 안내 경로를 따라 왼쪽으로 이동한 뒤 위쪽 길을 지나 오른쪽의 10공학관 1층 다목적홀로 오실 수 있습니다. 주차장과 롯데리아, 세븐일레븐이 표시되어 있습니다." />;
}
