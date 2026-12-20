import React from "react";
import ProvinceBase from "../../ProvinceBase";

const d = `M479.6 378.8L492.3 378.9L492.3 381.5L492.2 394.2L491 394.2L487.1 394.2L487.1 391.7L484.5 391.6L484.5 390.8L482.8 389.1L479.5 389Z`;

const Capital = /*#__PURE__*/ Object.assign(
  /*#__PURE__*/ React.memo(
    /*#__PURE__*/ React.forwardRef<SVGPathElement, React.SVGProps<SVGPathElement>>(
      (props, ref) => <ProvinceBase ref={ref} id="42021" name="Capital" d={d} {...props} />,
    ),
  ),
  { displayName: "Capital" },
);

export default Capital;
