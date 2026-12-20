import React from "react";
import ProvinceBase from "../ProvinceBase";

const d = `M303 103H397V197H303Z`;

const Chaco = /*#__PURE__*/ Object.assign(
  /*#__PURE__*/ React.memo(
    /*#__PURE__*/ React.forwardRef<SVGPathElement, React.SVGProps<SVGPathElement>>(
      (props, ref) => <ProvinceBase ref={ref} id="Chaco" name="Chaco" d={d} {...props} />,
    ),
  ),
  { displayName: "Chaco" },
);

export default Chaco;
