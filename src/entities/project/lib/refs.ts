import { pick, type Locale } from "@shared/i18n";
import type { WorkRef } from "@shared/seo";
import { PROJECTS } from "../model/projects";

export function workRefs(locale: Locale): readonly WorkRef[] {
  return PROJECTS.map(({ name, url, what, tags, links = [] }) => ({
    name,
    url: pick(url, locale),
    description: pick(what, locale),
    keywords: tags,
    sameAs: links.map((link) => link.url),
  }));
}
