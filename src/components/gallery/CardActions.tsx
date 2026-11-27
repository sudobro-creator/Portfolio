/* ================================================================
   CARD ACTIONS

   Buttons centred over a gallery card. On devices that can
   hover, the card dims and the buttons appear on hover.
   On touch devices they stay visible.
================================================================ */

export default function CardActions({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="card-actions">
      {children}
    </div>
  );
}
