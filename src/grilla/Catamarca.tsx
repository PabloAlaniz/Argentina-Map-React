import React from "react";
import ProvinceBase from "../ProvinceBase";

const d = `M3 103H97V197H3Z`;

const Catamarca = /*#__PURE__*/ Object.assign(
  /*#__PURE__*/ React.memo(
    /*#__PURE__*/ React.forwardRef<SVGPathElement, React.SVGProps<SVGPathElement>>(
      (props, ref) => <ProvinceBase ref={ref} id="Catamarca" name="Catamarca" d={d} {...props} />,
    ),
  ),
  { displayName: "Catamarca" },
);

export default Catamarca;
