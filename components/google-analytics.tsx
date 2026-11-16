import Script from "next/script";
import { connection } from "next/server";

export default async function GoogleAnalytics() {
  await connection();

  const measurementId = process.env.GA4_MEASUREMENT_ID?.trim();
  if (process.env.NODE_ENV !== "production" || !measurementId || !/^G-[A-Z0-9]+$/.test(measurementId)) {
    return null;
  }

  return (
    <>
      <Script src={`https://www.googletagmanager.com/gtag/js?id=${measurementId}`} strategy="afterInteractive" />
      <Script id="google-analytics" strategy="afterInteractive">
        {`window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());
gtag('config', '${measurementId}');`}
      </Script>
    </>
  );
}
