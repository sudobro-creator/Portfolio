import {
  ArrowUpRight,
} from "lucide-react";


/* ================================================================
   LIVE PROJECT LINK

   Opens the live website or product in a new tab.
================================================================ */

export default function ProjectLink({
  href,
  label,
  title,
}: {
  href: string;
  label?: string;
  title: string;
}) {
  const text =
    label ||
    "Visit website";


  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="project-link"
      aria-label={`${text}: ${title} (opens in a new tab)`}
    >

      <span>
        {text}
      </span>

      <ArrowUpRight
        size={16}
        strokeWidth={1.8}
      />

    </a>
  );
}
