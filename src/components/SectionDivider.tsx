/* ================================================================
   SECTION DIVIDER

   Cross-hatched band placed between page sections.
================================================================ */

export default function SectionDivider({
  className,
}: {
  className?: string;
}) {
  return (
    <div
      className={
        className
          ? `section-divider ${className}`
          : "section-divider"
      }
      aria-hidden="true"
    />
  );
}
