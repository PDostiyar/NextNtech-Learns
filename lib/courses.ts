import "server-only";
import { cache } from "react";
import { prisma } from "./db";
import { parseLessonBody, parsePlayground } from "./lesson-blocks";

/**
 * Public content queries. These never select QuizQuestion.answerIdx —
 * grading happens on the server (Phase 2).
 */

export type CourseSummary = Awaited<ReturnType<typeof getCourses>>[number];

/** All published courses. Cached per request, so the footer and page share one query. */
export const getCourses = cache(async function getCourses() {
  const courses = await prisma.course.findMany({
    where: { published: true },
    orderBy: { order: "asc" },
    select: {
      id: true,
      key: true,
      slug: true,
      title: true,
      summary: true,
      emoji: true,
      color: true,
      modules: {
        orderBy: { order: "asc" },
        select: {
          title: true,
          _count: { select: { lessons: { where: { published: true } } } },
        },
      },
    },
  });
  return courses.map((c) => ({
    ...c,
    readyModules: c.modules.filter((m) => m._count.lessons > 0).length,
  }));
});

/** Real counts for the home page (never invented). */
export const getSiteStats = cache(async function getSiteStats() {
  const [courses, modules, lessons] = await Promise.all([
    prisma.course.count({ where: { published: true } }),
    prisma.module.count({ where: { course: { published: true } } }),
    prisma.lesson.count({ where: { published: true, module: { course: { published: true } } } }),
  ]);
  return { courses, modules, lessons };
});

/** The first published lesson of a course, in module order (the "start here" link). */
export const getFirstLesson = cache(async function getFirstLesson(courseSlug: string) {
  return prisma.lesson.findFirst({
    where: { published: true, module: { course: { slug: courseSlug, published: true } } },
    orderBy: [{ module: { order: "asc" } }, { order: "asc" }],
    select: { slug: true, title: true },
  });
});

export const getCourse = cache(async function getCourse(slug: string) {
  const course = await prisma.course.findFirst({
    where: { slug, published: true },
    select: {
      id: true,
      key: true,
      slug: true,
      title: true,
      summary: true,
      emoji: true,
      color: true,
      modules: {
        orderBy: { order: "asc" },
        select: {
          id: true,
          slug: true,
          title: true,
          lessons: {
            where: { published: true },
            orderBy: { order: "asc" },
            select: { slug: true, title: true },
          },
        },
      },
    },
  });
  return course;
});

export const getLesson = cache(async function getLesson(courseSlug: string, lessonSlug: string) {
  const lesson = await prisma.lesson.findFirst({
    where: { slug: lessonSlug, published: true, module: { course: { slug: courseSlug, published: true } } },
    select: {
      id: true,
      slug: true,
      title: true,
      body: true,
      videoUrl: true,
      audioWomanUrl: true,
      audioManUrl: true,
      playground: true,
      module: {
        select: {
          title: true,
          order: true,
          course: { select: { slug: true, title: true, color: true, emoji: true } },
        },
      },
    },
  });
  if (!lesson) return null;
  return {
    ...lesson,
    body: parseLessonBody(lesson.body),
    playground: parsePlayground(lesson.playground),
  };
});

/** All published lessons of a course in reading order (for previous/next navigation and the sitemap). */
export const getCourseLessons = cache(async function getCourseLessons(courseSlug: string) {
  return prisma.lesson.findMany({
    where: { published: true, module: { course: { slug: courseSlug, published: true } } },
    orderBy: [{ module: { order: "asc" } }, { order: "asc" }],
    select: { slug: true, title: true, updatedAt: true },
  });
});
