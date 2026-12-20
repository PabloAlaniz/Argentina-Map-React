import React from "react";
import ProvinceBase from "../ProvinceBase";

const d = `M3 303H97V397H3Z`;

const Mendoza = /*#__PURE__*/ Object.assign(
  /*#__PURE__*/ React.memo(
    /*#__PURE__*/ React.forwardRef<SVGPathElement, React.SVGProps<SVGPathElement>>(
      (props, ref) => <ProvinceBase ref={ref} id="Mendoza" name="Mendoza" d={d} {...props} />,
    ),
  ),
  { displayName: "Mendoza" },
);

export default Mendoza;
