import React from "react";
import ProvinceBase from "../../ProvinceBase";

const d = `M445.9 419.3L445.4 398.6L450.5 398.5L453.8 398.4L453.7 398.8L459.1 398.9L466.6 399.1L487.1 399.4L487 407.1L486.9 420L479.1 419.9L453.3 419.5L453.3 419.1Z`;

const Utracán = /*#__PURE__*/ Object.assign(
  /*#__PURE__*/ React.memo(
    /*#__PURE__*/ React.forwardRef<SVGPathElement, React.SVGProps<SVGPathElement>>(
      (props, ref) => <ProvinceBase ref={ref} id="42154" name="Utracán" d={d} {...props} />,
    ),
  ),
  { displayName: "Utracán" },
);

export default Utracán;
