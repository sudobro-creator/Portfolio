import Link from "next/link";

import type {
  DesignCategory,
} from "@/data/designCategories";


/* ================================================================
   CARD CATEGORY

   Faded category label shown under a card in "All".
================================================================ */

export default function CardCategory({
  category,
}: {
  category: DesignCategory;
}) {
  return (
    <Link
      href={`/design/${category.slug}`}
      className="card-category"
    >
      {category.name}
    </Link>
  );
}
