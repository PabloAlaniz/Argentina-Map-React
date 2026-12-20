import React from "react";
import ProvinceBase from "../ProvinceBase";

const d = `M303 203H397V297H303Z`;

const SantaFe = /*#__PURE__*/ Object.assign(
  /*#__PURE__*/ React.memo(
    /*#__PURE__*/ React.forwardRef<SVGPathElement, React.SVGProps<SVGPathElement>>(
      (props, ref) => <ProvinceBase ref={ref} id="SantaFe" name="Santa Fe" d={d} {...props} />,
    ),
  ),
  { displayName: "SantaFe" },
);

export default SantaFe;
