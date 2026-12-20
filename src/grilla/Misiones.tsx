import React from "react";
import ProvinceBase from "../ProvinceBase";

const d = `M403 103H497V197H403Z`;

const Misiones = /*#__PURE__*/ Object.assign(
  /*#__PURE__*/ React.memo(
    /*#__PURE__*/ React.forwardRef<SVGPathElement, React.SVGProps<SVGPathElement>>(
      (props, ref) => <ProvinceBase ref={ref} id="Misiones" name="Misiones" d={d} {...props} />,
    ),
  ),
  { displayName: "Misiones" },
);

export default Misiones;
