import React from "react";
import ProvinceBase from "../ProvinceBase";

const d = `M103 303H197V397H103Z`;

const SanLuis = /*#__PURE__*/ Object.assign(
  /*#__PURE__*/ React.memo(
    /*#__PURE__*/ React.forwardRef<SVGPathElement, React.SVGProps<SVGPathElement>>(
      (props, ref) => <ProvinceBase ref={ref} id="SanLuis" name="San Luis" d={d} {...props} />,
    ),
  ),
  { displayName: "SanLuis" },
);

export default SanLuis;
