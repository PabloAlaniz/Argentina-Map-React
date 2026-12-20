import React from "react";
import ProvinceBase from "../../ProvinceBase";

const d = `M548.98 455.79L548.99 455.33L549.25 455.16L549.42 455.33L549.63 455.1L550.38 455.11L550.42 455.06L551.5 455.08L552.13 455.98L552.49 455.95L552.65 456.02L552.96 455.96L553.16 456.05L553.59 455.91L553.95 455.89L554.37 455.74L554.96 455.61L555.51 455.44L555.89 455.51L556.16 455.48L556.31 456.01L556.9 456.95L556.69 457.09L556.6 457.3L556.79 457.43L556.53 457.49L556.01 457.55L555.28 457.55L554.65 457.48L553.99 457.37L553.33 457.32L552.98 457.27L552.47 457.24L551.7 457.25L551.64 457.23L550.92 457.23L550.63 457.21L550.08 457.26L548.92 457.42L548.93 456.84Z`;

const MonteHermoso = /*#__PURE__*/ Object.assign(
  /*#__PURE__*/ React.memo(
    /*#__PURE__*/ React.forwardRef<SVGPathElement, React.SVGProps<SVGPathElement>>(
      (props, ref) => <ProvinceBase ref={ref} id="06553" name="Monte Hermoso" d={d} {...props} />,
    ),
  ),
  { displayName: "MonteHermoso" },
);

export default MonteHermoso;
