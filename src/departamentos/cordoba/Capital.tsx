import React from "react";
import ProvinceBase from "../../ProvinceBase";

const d = `M489.67 245.93L489.67 248.76L487.62 248.76L483.92 248.76L483.92 244.44L483.92 242.98L486.77 242.98L489.67 242.98Z`;

const Capital = React.memo(
  React.forwardRef<SVGPathElement, React.SVGProps<SVGPathElement>>(
    (props, ref) => <ProvinceBase ref={ref} id="14014" name="Capital" d={d} {...props} />,
  ),
);

Capital.displayName = "Capital";
export default Capital;
