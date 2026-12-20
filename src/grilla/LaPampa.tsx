import React from "react";
import ProvinceBase from "../ProvinceBase";

const d = `M203 303H297V397H203Z`;

const LaPampa = /*#__PURE__*/ Object.assign(
  /*#__PURE__*/ React.memo(
    /*#__PURE__*/ React.forwardRef<SVGPathElement, React.SVGProps<SVGPathElement>>(
      (props, ref) => <ProvinceBase ref={ref} id="LaPampa" name="La Pampa" d={d} {...props} />,
    ),
  ),
  { displayName: "LaPampa" },
);

export default LaPampa;
