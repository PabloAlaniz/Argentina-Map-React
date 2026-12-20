import React from "react";
import ProvinceBase from "../ProvinceBase";

const d = `M203 203H297V297H203Z`;

const Córdoba = /*#__PURE__*/ Object.assign(
  /*#__PURE__*/ React.memo(
    /*#__PURE__*/ React.forwardRef<SVGPathElement, React.SVGProps<SVGPathElement>>(
      (props, ref) => <ProvinceBase ref={ref} id="Córdoba" name="Córdoba" d={d} {...props} />,
    ),
  ),
  { displayName: "Córdoba" },
);

export default Córdoba;
