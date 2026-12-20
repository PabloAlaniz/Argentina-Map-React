import React from "react";
import ProvinceBase from "../ProvinceBase";

const d = `M3 203H97V297H3Z`;

const SanJuan = /*#__PURE__*/ Object.assign(
  /*#__PURE__*/ React.memo(
    /*#__PURE__*/ React.forwardRef<SVGPathElement, React.SVGProps<SVGPathElement>>(
      (props, ref) => <ProvinceBase ref={ref} id="SanJuan" name="San Juan" d={d} {...props} />,
    ),
  ),
  { displayName: "SanJuan" },
);

export default SanJuan;
