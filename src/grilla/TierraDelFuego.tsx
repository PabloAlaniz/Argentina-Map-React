import React from "react";
import ProvinceBase from "../ProvinceBase";

const d = `M203 703H297V797H203Z`;

const TierraDelFuego = /*#__PURE__*/ Object.assign(
  /*#__PURE__*/ React.memo(
    /*#__PURE__*/ React.forwardRef<SVGPathElement, React.SVGProps<SVGPathElement>>(
      (props, ref) => <ProvinceBase ref={ref} id="TierraDelFuego" name="Tierra del Fuego" d={d} {...props} />,
    ),
  ),
  { displayName: "TierraDelFuego" },
);

export default TierraDelFuego;
