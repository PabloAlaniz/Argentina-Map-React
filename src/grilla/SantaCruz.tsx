import React from "react";
import ProvinceBase from "../ProvinceBase";

const d = `M103 603H197V697H103Z`;

const SantaCruz = /*#__PURE__*/ Object.assign(
  /*#__PURE__*/ React.memo(
    /*#__PURE__*/ React.forwardRef<SVGPathElement, React.SVGProps<SVGPathElement>>(
      (props, ref) => <ProvinceBase ref={ref} id="SantaCruz" name="Santa Cruz" d={d} {...props} />,
    ),
  ),
  { displayName: "SantaCruz" },
);

export default SantaCruz;
