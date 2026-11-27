import {
  ArrowRight,
  ImagePlus,
} from "lucide-react";

import type {
  ReactNode,
} from "react";

import CaseStudyMedia from "@/components/case-study/CaseStudyMedia";

import SectionDivider from "@/components/SectionDivider";

import type {
  CaseStudyMedia as Media,
  CaseStudySection,
} from "@/components/case-study/types";


/* ================================================================
   TYPES
================================================================ */

export type ProjectMediaSlots = {
  hero?: Media | null;
  goal?: Media | null;
  pairOneLeft?: Media | null;
  pairOneRight?: Media | null;
  research?: Media | null;
  resultOne?: Media | null;
  resultTwo?: Media | null;
  banner?: Media | null;
  pairTwoLeft?: Media | null;
  pairTwoRight?: Media | null;
};


export type ProjectPage = {
  _id: string;

  title: string;

  projectBrand?: string;

  projectIntro?: string;

  projectGoal?: string;

  projectResearch?: string;

  projectResult?: string;

  projectLink?: string;

  projectLinkLabel?: string;

  projectMedia?: ProjectMediaSlots | null;
};


/* ================================================================
   MEDIA SLOT

   Shows the uploaded image, GIF or video. Until something is
   uploaded, a placeholder keeps the layout in shape.
================================================================ */

type SlotShape =
  | "wide"
  | "tall"
  | "banner";


function hasMedia(
  media?: Media | null
): media is Media {
  if (!media) {
    return false;
  }

  return media.mediaType === "video"
    ? Boolean(media.video?.asset?.url)
    : Boolean(media.image?.asset?.url);
}


function MediaSlot({
  media,
  shape = "wide",
}: {
  media?: Media | null;
  shape?: SlotShape;
}) {
  if (hasMedia(media)) {
    return (
      <div className="project-media">
        <CaseStudyMedia
          media={media}
        />
      </div>
    );
  }


  return (
    <div
      className={`project-placeholder project-placeholder-${shape}`}
    >

      <ImagePlus
        size={shape === "banner" ? 18 : 26}
        strokeWidth={1.5}
        aria-hidden="true"
      />

      {shape !== "banner" && (
        <span>
          Image, GIF or video coming soon
        </span>
      )}

    </div>
  );
}


function MediaPair({
  left,
  right,
}: {
  left?: Media | null;
  right?: Media | null;
}) {
  return (
    <div className="project-media-pair">

      <MediaSlot
        media={left}
        shape="tall"
      />

      <MediaSlot
        media={right}
        shape="tall"
      />

    </div>
  );
}


function TextBlock({
  title,
  text,
}: {
  title: string;
  text?: string;
}) {
  if (!text) {
    return null;
  }

  return (
    <div className="project-text-block">

      <h2>
        {title}
      </h2>

      <p>
        {text}
      </p>

    </div>
  );
}


function ProjectText({
  title,
  text,
}: {
  title: string;
  text?: string;
}) {
  if (!text) {
    return null;
  }

  return (
    <div className="project-text">
      <TextBlock
        title={title}
        text={text}
      />
    </div>
  );
}


/* ================================================================
   SECTIONS

   Shared by the page body and the left sidebar, so the
   sidebar links always match the sections on the page.
================================================================ */

export const PROJECT_SECTIONS: CaseStudySection[] = [
  "Overview",
  "Goal",
  "Research",
  "Result",
  "Gallery",
].map((title) => ({
  _key: title.toLowerCase(),
  title,
  anchor: {
    current: title.toLowerCase(),
  },
}));


function ProjectSection({
  id,
  children,
}: {
  id: string;
  children: ReactNode;
}) {
  return (
    <section
      id={id}
      className="project-section"
    >
      {children}
    </section>
  );
}


/* ================================================================
   PROJECT SHOWCASE

   Layout, top to bottom, with a divider between each section:
   overview (hero · intro) · goal (text · full · pair) ·
   research (full · text) · result (text · full · full) ·
   gallery (banner · pair) · thank you
================================================================ */

export default function ProjectShowcase({
  project,
}: {
  project: ProjectPage;
}) {
  const media =
    project.projectMedia ??
    {};


  return (
    <article className="project-showcase">

      <ProjectSection id="overview">

        <MediaSlot
          media={media.hero}
        />


        {project.projectIntro && (

          <div className="project-text">

            <p className="project-intro">

              {project.projectBrand && (
                <>
                  <strong data-no-translate>
                    {project.projectBrand}
                  </strong>
                  {" — "}
                </>
              )}

              {project.projectIntro}

            </p>

          </div>

        )}

      </ProjectSection>


      <SectionDivider />


      <ProjectSection id="goal">

        <ProjectText
          title="Goal"
          text={project.projectGoal}
        />


        <MediaSlot
          media={media.goal}
        />


        <MediaPair
          left={media.pairOneLeft}
          right={media.pairOneRight}
        />

      </ProjectSection>


      <SectionDivider />


      <ProjectSection id="research">

        <MediaSlot
          media={media.research}
        />


        <ProjectText
          title="Research"
          text={project.projectResearch}
        />

      </ProjectSection>


      <SectionDivider />


      <ProjectSection id="result">

        <ProjectText
          title="Result"
          text={project.projectResult}
        />


        <MediaSlot
          media={media.resultOne}
        />


        <MediaSlot
          media={media.resultTwo}
        />

      </ProjectSection>


      <SectionDivider />


      <ProjectSection id="gallery">

        <MediaSlot
          media={media.banner}
          shape="banner"
        />


        <MediaPair
          left={media.pairTwoLeft}
          right={media.pairTwoRight}
        />

      </ProjectSection>


      <SectionDivider />


      {/* THANK YOU */}

      <div className="project-thanks">

        <p>
          <strong>
            Thank you for watching!
          </strong>{" "}
          To see more about this project
        </p>


        {project.projectLink && (

          <a
            href={project.projectLink}
            target="_blank"
            rel="noopener noreferrer"
            className="project-view-button"
          >

            <span>
              {project.projectLinkLabel ||
                "View here"}
            </span>

            <ArrowRight
              size={18}
              strokeWidth={1.8}
            />

          </a>

        )}

      </div>

    </article>
  );
}
