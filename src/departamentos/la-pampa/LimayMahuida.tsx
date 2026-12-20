import React from "react";
import ProvinceBase from "../../ProvinceBase";

const d = `M419.8 394L429.2 393.8L431.8 393.8L445.3 393.5L445.4 398.6L445.9 419.3L420.1 419.8Z`;

const LimayMahuida = /*#__PURE__*/ Object.assign(
  /*#__PURE__*/ React.memo(
    /*#__PURE__*/ React.forwardRef<SVGPathElement, React.SVGProps<SVGPathElement>>(
      (props, ref) => <ProvinceBase ref={ref} id="42091" name="Limay Mahuida" d={d} {...props} />,
    ),
  ),
  { displayName: "LimayMahuida" },
);

export default LimayMahuida;
