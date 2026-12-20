import React from "react";
import ProvinceBase from "../ProvinceBase";

const d = `M403 303H497V397H403Z`;

const EntreRíos = /*#__PURE__*/ Object.assign(
  /*#__PURE__*/ React.memo(
    /*#__PURE__*/ React.forwardRef<SVGPathElement, React.SVGProps<SVGPathElement>>(
      (props, ref) => <ProvinceBase ref={ref} id="EntreRíos" name="Entre Ríos" d={d} {...props} />,
    ),
  ),
  { displayName: "EntreRíos" },
);

export default EntreRíos;
