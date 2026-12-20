import React from "react";
import ProvinceBase from "../ProvinceBase";

const d = `M103 403H197V497H103Z`;

const RíoNegro = /*#__PURE__*/ Object.assign(
  /*#__PURE__*/ React.memo(
    /*#__PURE__*/ React.forwardRef<SVGPathElement, React.SVGProps<SVGPathElement>>(
      (props, ref) => <ProvinceBase ref={ref} id="RíoNegro" name="Río Negro" d={d} {...props} />,
    ),
  ),
  { displayName: "RíoNegro" },
);

export default RíoNegro;
