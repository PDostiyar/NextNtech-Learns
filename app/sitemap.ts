import type { MetadataRoute } from "next";
import { routing } from "@/i18n/routing";
import { prisma } from "@/lib/db";
import { localeUrl } from "@/lib/seo";

// Built on request (not at build time), so `npm run build` never needs the database.
export const dynamic = "force-dynamic";

/** Every public page in every language, with hreflang alternates. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const courses = await prisma.course.findMany({
    where: { published: true },
    orderBy: { order: "asc" },
    select: {
      slug: true,
      updatedAt: true,
      modules: {
        select: { lessons: { where: { published: true }, select: { slug: true, updatedAt: true } } },
      },
    },
  });

  const entry = (path: string, lastModified?: Date, priority = 0.6): MetadataRoute.Sitemap =>
    routing.locales.map((locale) => ({
      url: localeUrl(locale, path),
      lastModified,
      priority,
      alternates: { languages: Object.fromEntries(routing.locales.map((l) => [l, localeUrl(l, path)])) },
    }));

  return [
    ...entry("", undefined, 1),
    ...entry("/courses", undefined, 0.9),
    ...entry("/about", undefined, 0.5),
    ...courses.flatMap((c) => [
      ...entry(`/courses/${c.slug}`, c.updatedAt, 0.8),
      ...c.modules.flatMap((m) =>
        m.lessons.flatMap((l) => entry(`/courses/${c.slug}/${l.slug}`, l.updatedAt, 0.7)),
      ),
    ]),
  ];
}
