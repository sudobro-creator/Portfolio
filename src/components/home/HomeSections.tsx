import {
  ArrowUpRight,
  Coffee,
} from "lucide-react";

import SectionDivider from "@/components/SectionDivider";

import {
  site,
} from "@/data/site";

import {
  aboutMe,
  brands,
  experience,
  homeServices,
} from "@/data/homeSections";


/* ================================================================
   BRANDS
================================================================ */

function Brands() {
  return (
    <section className="home-section">

      <div className="home-section-heading">

        <h2>
          Brands I’ve worked with
        </h2>

        <span className="home-section-count">
          {brands.length}+
        </span>

      </div>


      <div className="brands-grid">

        {brands.map((brand) =>
          brand.url ? (

            <a
              key={brand.name}
              href={brand.url}
              target="_blank"
              rel="noopener noreferrer"
              className="brands-cell"
              data-no-translate
            >
              {brand.name}
            </a>

          ) : (

            <div
              key={brand.name}
              className="brands-cell"
              data-no-translate
            >
              {brand.name}
            </div>

          )
        )}

      </div>

    </section>
  );
}


/* ================================================================
   EXPERIENCE
================================================================ */

function ExperienceList() {
  return (
    <section className="home-section">

      <div className="home-section-heading">

        <h2>
          Experience
        </h2>

        <span className="home-section-count">
          {experience.length}{" "}
          {experience.length === 1
            ? "role"
            : "roles"}
        </span>

      </div>


      <div className="experience-list">

        {experience.map((job) => (

          <article
            key={`${job.company}-${job.start}`}
            className="experience-item"
          >

            <div className="experience-logo">

              {job.logo ? (

                <img
                  src={job.logo}
                  alt=""
                />

              ) : (

                <span aria-hidden="true">
                  {job.company.charAt(0)}
                </span>

              )}

            </div>


            <div className="experience-body">

              <div className="experience-top">

                <div>

                  <h3 data-no-translate>
                    {job.company}
                  </h3>

                  <p className="experience-role">
                    {job.role}
                  </p>

                </div>


                <p className="experience-dates">

                  {job.current && (
                    <span
                      className="experience-current-dot"
                      aria-hidden="true"
                    />
                  )}

                  <span>
                    {job.start} → {job.end}
                  </span>

                </p>

              </div>


              <ul className="experience-highlights">

                {job.highlights.map(
                  (highlight) => (

                    <li key={highlight}>
                      {highlight}
                    </li>

                  )
                )}

              </ul>

            </div>

          </article>

        ))}

      </div>

    </section>
  );
}


/* ================================================================
   SERVICES
================================================================ */

function Services() {
  return (
    <section className="home-section">

      <div className="home-section-heading home-section-heading-stacked">

        <h2>
          Services

          <sup className="home-section-count">
            {String(
              homeServices.length
            ).padStart(2, "0")}
          </sup>
        </h2>

        <p className="home-section-intro">
          No brief needed: pick the closest match and book a chat on my calendar.
        </p>

      </div>


      <div className="services-grid">

        {homeServices.map(
          (service, index) => (

            <article
              key={service.title}
              className="service-tile"
            >

              <div className="service-tile-top">

                <span>
                  {String(
                    index + 1
                  ).padStart(2, "0")}
                </span>

                <span className="service-tile-timeline">
                  {service.timeline}
                </span>

              </div>


              <h3>
                {service.title}
              </h3>

              <p>
                {service.description}
              </p>

              <p>
                {service.details}
              </p>


              <a
                href={site.booking}
                target="_blank"
                rel="noopener noreferrer"
                className="service-tile-link"
              >

                <span>
                  {service.cta}
                </span>

                <ArrowUpRight
                  size={18}
                  strokeWidth={1.8}
                />

              </a>

            </article>

          )
        )}


        {/* SOMETHING ELSE */}

        <article className="service-tile service-tile-other">

          <div className="service-tile-top">

            <span>
              +
            </span>

          </div>


          <h3>
            Something else, or not sure yet
          </h3>

          <p>
            Tell me what you’re working on. We’ll work out whether I can help, and what the work could look like.
          </p>


          <div className="service-tile-booking">

            <p className="service-tile-booking-label">

              <span
                className="experience-current-dot"
                aria-hidden="true"
              />

              <span>
                Book a call
              </span>

            </p>


            <a
              href={site.booking}
              target="_blank"
              rel="noopener noreferrer"
              className="button button-primary"
            >

              <Coffee
                size={17}
                strokeWidth={1.8}
              />

              <span>
                Coffee chat
              </span>

            </a>

          </div>

        </article>

      </div>

    </section>
  );
}


/* ================================================================
   ABOUT ME STRIP
================================================================ */

function AboutStrip() {
  return (
    <footer className="about-strip">

      {aboutMe.map((item) => (

        <div
          key={item.label}
          className="about-strip-item"
        >

          <p className="about-strip-label">
            {item.label}
          </p>


          {item.url ? (

            <a
              href={item.url}
              target="_blank"
              rel="noopener noreferrer"
              className="about-strip-value about-strip-link"
            >
              {item.value}
            </a>

          ) : (

            <p className="about-strip-value">
              {item.value}
            </p>

          )}

        </div>

      ))}

    </footer>
  );
}


export default function HomeSections() {
  return (
    <div className="home-sections">

      <SectionDivider />

      <Brands />

      <SectionDivider />

      <ExperienceList />

      <SectionDivider />

      <Services />

      <SectionDivider />

      <AboutStrip />

    </div>
  );
}
