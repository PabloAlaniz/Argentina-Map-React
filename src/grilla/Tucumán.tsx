import React from "react";
import ProvinceBase from "../ProvinceBase";

const d = `M103 103H197V197H103Z`;

const Tucumán = /*#__PURE__*/ Object.assign(
  /*#__PURE__*/ React.memo(
    /*#__PURE__*/ React.forwardRef<SVGPathElement, React.SVGProps<SVGPathElement>>(
      (props, ref) => <ProvinceBase ref={ref} id="Tucumán" name="Tucumán" d={d} {...props} />,
    ),
  ),
  { displayName: "Tucumán" },
);

export default Tucumán;
