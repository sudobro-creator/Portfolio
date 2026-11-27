"use client";

import Link from "next/link";

import {
  ArrowRight,
} from "lucide-react";

import ProjectLink from "@/components/gallery/ProjectLink";

import CardActions from "@/components/gallery/CardActions";

import CardCategory from "@/components/gallery/CardCategory";

import {
  designCategories,
} from "@/data/designCategories";

import HomeGallery, {
  type HomeGalleryItem,
} from "@/components/home/HomeGallery";


export type DesignItem =
  HomeGalleryItem & {
    category?: string;

    caseStudySlug?: {
      current?: string;
    };

    projectSlug?: {
      current?: string;
    };
  };


/*
 * Packaging items with a project page open it
 * instead of the lightbox.
 */

function projectHref(
  item: DesignItem
) {
  const slug =
    item.projectSlug?.current;

  return item.category ===
    "packaging-designs" && slug
    ? `/design/packaging-designs/${slug}`
    : undefined;
}


function findCategory(
  item: DesignItem
) {
  return designCategories.find(
    (category) =>
      category.slug ===
      item.category
  );
}


export default function DesignGallery({
  items,
  showCategories = false,
}: {
  items: DesignItem[];

  /*
   * Used on "All" to label each card
   * with its category.
   */
  showCategories?: boolean;
}) {
  /*
  |--------------------------------------------------------------------------
  | Separate Case Studies from normal design uploads
  |--------------------------------------------------------------------------
  */

  const caseStudies =
    items.filter(
      (item) =>
        item.category ===
        "case-studies"
    );


  const regularDesigns =
    items.filter(
      (item) =>
        item.category !==
        "case-studies"
    );


  return (
    <>

      {/* ============================================================
          CASE STUDIES
      ============================================================= */}

      {caseStudies.length > 0 && (

        <div className="portfolio-grid case-study-grid">

          {caseStudies.map(
            (item) => {
              const imageUrl =
                item.image
                  ?.asset
                  ?.url;

              const videoUrl =
                item.video
                  ?.asset
                  ?.url;

              const slug =
                item
                  .caseStudySlug
                  ?.current;


              /*
              ----------------------------------------------------------
              We only make it clickable once a slug exists.
              ----------------------------------------------------------
              */

              const href =
                slug
                  ? `/design/case-studies/${slug}`
                  : "#";

              const category =
                showCategories
                  ? findCategory(item)
                  : undefined;


              return (
                <article
                  key={
                    item._id
                  }
                  className={
                    category
                      ? "portfolio-grid-cell case-study-grid-cell portfolio-grid-cell-tagged"
                      : "portfolio-grid-cell case-study-grid-cell"
                  }
                >

                  <Link
                    href={href}
                    className="case-study-card"
                    aria-label={`View ${
                      item.title
                    } case study`}
                    onClick={(
                      event
                    ) => {
                      /*
                       * Prevent a broken "#" navigation
                       * while developing a case study
                       * that does not yet have a slug.
                       */

                      if (!slug) {
                        event.preventDefault();
                      }
                    }}
                  >

                    {/* IMAGE */}

                    {item.mediaType ===
                      "image" &&
                      imageUrl && (

                      <img
                        src={
                          imageUrl
                        }
                        alt={
                          item.alt ||
                          item.title
                        }
                        className="case-study-media"
                      />

                    )}


                    {/* VIDEO CASE STUDY COVER */}

                    {item.mediaType ===
                      "video" &&
                      videoUrl && (

                      <video
                        src={
                          videoUrl
                        }
                        className="case-study-media"
                        autoPlay
                        muted
                        loop
                        playsInline
                        preload="metadata"
                      />

                    )}


                  </Link>


                  {/* HOVER ACTIONS */}

                  <CardActions>

                    {/*
                     * Not a link itself: clicks pass
                     * through to the card underneath.
                     */}

                    <span className="case-study-cta">

                      <span>
                        View case study
                      </span>

                      <ArrowRight
                        size={20}
                        strokeWidth={1.8}
                      />

                    </span>


                    {item.projectLink && (

                      <ProjectLink
                        href={
                          item.projectLink
                        }
                        label={
                          item.projectLinkLabel
                        }
                        title={
                          item.title
                        }
                      />

                    )}

                  </CardActions>


                  {category && (

                    <CardCategory
                      category={category}
                    />

                  )}

                </article>
              );
            }
          )}

        </div>

      )}


      {/* ============================================================
          NORMAL DESIGN WORK
      ============================================================= */}

      {regularDesigns.length > 0 && (

        <HomeGallery
          items={
            regularDesigns
          }
          getHref={(item) =>
            projectHref(
              item as DesignItem
            )
          }
          getCategory={
            showCategories
              ? (item) =>
                  findCategory(
                    item as DesignItem
                  )
              : undefined
          }
        />

      )}

    </>
  );
}