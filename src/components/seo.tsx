import { useEffect } from "react";

type SeoProps = {
  title: string;
  description: string;
  url?: string;
  image?: string;
  type?: string;
  twitterCard?: string;
  robots?: string;
  jsonLd?: Record<string, unknown>;
};

const upsertMeta = (attrName: string, attrValue: string, content: string) => {
  const selector = `meta[${attrName}='${attrValue}']`;
  let element = document.head.querySelector<HTMLMetaElement>(selector);

  if (!element) {
    element = document.createElement("meta");
    element.setAttribute(attrName, attrValue);
    document.head.appendChild(element);
  }

  element.setAttribute("content", content);
};

const upsertLink = (rel: string, href: string) => {
  let element = document.head.querySelector<HTMLLinkElement>(`link[rel='${rel}']`);

  if (!element) {
    element = document.createElement("link");
    element.setAttribute("rel", rel);
    document.head.appendChild(element);
  }

  element.setAttribute("href", href);
};

const getAbsoluteUrl = (value: string) => {
  try {
    return new URL(value, window.location.origin).toString();
  } catch {
    return value;
  }
};

const defaultJsonLd = (title: string, description: string, url: string, image?: string) => ({
  "@context": "https://schema.org",
  "@type": "Organization",
  name: title,
  description,
  url,
  logo: image,
});

export default function Seo({
  title,
  description,
  url,
  image,
  type = "website",
  twitterCard = "summary_large_image",
  robots = "index, follow",
  jsonLd,
}: SeoProps) {
  useEffect(() => {
    const finalUrl = url || window.location.href;
    const finalImage = image ? getAbsoluteUrl(image) : undefined;

    document.title = title;
    upsertMeta("name", "description", description);
    upsertMeta("name", "robots", robots);
    upsertMeta("property", "og:title", title);
    upsertMeta("property", "og:description", description);
    upsertMeta("property", "og:type", type);
    upsertMeta("property", "og:url", finalUrl);
    if (finalImage) {
      upsertMeta("property", "og:image", finalImage);
      upsertMeta("name", "twitter:image", finalImage);
    }
    upsertMeta("name", "twitter:card", twitterCard);
    upsertMeta("name", "twitter:title", title);
    upsertMeta("name", "twitter:description", description);

    upsertLink("canonical", finalUrl);

    const jsonLdPayload = jsonLd ?? defaultJsonLd(title, description, finalUrl, finalImage);
    const scriptId = "seo-json-ld";
    let jsonLdScript = document.head.querySelector<HTMLScriptElement>(`script#${scriptId}`);

    if (!jsonLdScript) {
      jsonLdScript = document.createElement("script");
      jsonLdScript.id = scriptId;
      jsonLdScript.type = "application/ld+json";
      document.head.appendChild(jsonLdScript);
    }

    jsonLdScript.textContent = JSON.stringify(jsonLdPayload, null, 2);
  }, [title, description, url, image, type, twitterCard, robots, jsonLd]);

  return null;
}
