import {
  Coffee,
} from "lucide-react";

import {
  site,
} from "@/data/site";


/* ================================================================
   CASE STUDY CTA

   "Planning something this tangled?" call to action shown
   at the end of every case study.
================================================================ */

export default function CaseStudyCta() {
  return (
    <section className="case-study-cta-section">

      <h2 className="case-study-cta-title">

        <span>
          Planning something
        </span>

        <span className="case-study-cta-outline">
          this tangled?
        </span>

      </h2>


      <div className="case-study-cta-row">

        <p>
          Let’s talk it through.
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

    </section>
  );
}
