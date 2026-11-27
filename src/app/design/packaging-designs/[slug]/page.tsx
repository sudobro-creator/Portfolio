import {
  notFound,
} from "next/navigation";

import CaseStudySidebar from "@/components/case-study/CaseStudySidebar";

import ProjectShowcase, {
  PROJECT_SECTIONS,
  type ProjectPage,
} from "@/components/project/ProjectShowcase";

import {
  sanityClient,
} from "@/sanity/client";

import {
  PROJECT_BY_SLUG_QUERY,
} from "@/sanity/queries";


type PageProps = {
  params: Promise<{
    slug: string;
  }>;
};


export default async function PackagingProjectPage({
  params,
}: PageProps) {

  const {
    slug,
  } =
    await params;


  const project =
    await sanityClient.fetch<
      ProjectPage | null
    >(
      PROJECT_BY_SLUG_QUERY,
      {
        slug,
      }
    );


  if (!project) {
    notFound();
  }


  return (
    <main className="case-study-page">

      {/* ============================================================
          LEFT
      ============================================================= */}

      <CaseStudySidebar
        sections={PROJECT_SECTIONS}
        backHref="/design/packaging-designs"
        backLabel="Back to Packaging"
      />


      {/* ============================================================
          RIGHT
      ============================================================= */}

      <div className="case-study-main project-main">

        <ProjectShowcase
          project={project}
        />

      </div>

    </main>
  );
}
