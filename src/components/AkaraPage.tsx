import Script from "next/script";

export default function AkaraPage({
  title,
  css,
  bodyHtml,
  scripts,
}: {
  title: string;
  css: string;
  bodyHtml: string;
  scripts?: string[];
}) {
  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: css }} />
      <div dangerouslySetInnerHTML={{ __html: bodyHtml }} />
      {(scripts ?? []).map((code, idx) => (
        <Script
          key={idx}
          id={`akara-inline-${idx}`}
          strategy="afterInteractive"
          dangerouslySetInnerHTML={{ __html: code }}
        />
      ))}
    </>
  );
}
