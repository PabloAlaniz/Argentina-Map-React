import React from "react";
import ProvinceBase from "../ProvinceBase";

const d = `M203 103H297V197H203Z`;

const SantiagoDelEstero = /*#__PURE__*/ Object.assign(
  /*#__PURE__*/ React.memo(
    /*#__PURE__*/ React.forwardRef<SVGPathElement, React.SVGProps<SVGPathElement>>(
      (props, ref) => <ProvinceBase ref={ref} id="SantiagoDelEstero" name="Santiago del Estero" d={d} {...props} />,
    ),
  ),
  { displayName: "SantiagoDelEstero" },
);

export default SantiagoDelEstero;
