import React from "react";
import ProvinceBase from "../ProvinceBase";

const d = `M103 503H197V597H103Z`;

const Chubut = /*#__PURE__*/ Object.assign(
  /*#__PURE__*/ React.memo(
    /*#__PURE__*/ React.forwardRef<SVGPathElement, React.SVGProps<SVGPathElement>>(
      (props, ref) => <ProvinceBase ref={ref} id="Chubut" name="Chubut" d={d} {...props} />,
    ),
  ),
  { displayName: "Chubut" },
);

export default Chubut;
