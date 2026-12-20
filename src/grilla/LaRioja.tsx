import React from "react";
import ProvinceBase from "../ProvinceBase";

const d = `M103 203H197V297H103Z`;

const LaRioja = /*#__PURE__*/ Object.assign(
  /*#__PURE__*/ React.memo(
    /*#__PURE__*/ React.forwardRef<SVGPathElement, React.SVGProps<SVGPathElement>>(
      (props, ref) => <ProvinceBase ref={ref} id="LaRioja" name="La Rioja" d={d} {...props} />,
    ),
  ),
  { displayName: "LaRioja" },
);

export default LaRioja;
