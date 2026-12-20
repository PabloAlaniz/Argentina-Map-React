import React from "react";
import ProvinceBase from "../ProvinceBase";

const d = `M403 203H497V297H403Z`;

const Corrientes = /*#__PURE__*/ Object.assign(
  /*#__PURE__*/ React.memo(
    /*#__PURE__*/ React.forwardRef<SVGPathElement, React.SVGProps<SVGPathElement>>(
      (props, ref) => <ProvinceBase ref={ref} id="Corrientes" name="Corrientes" d={d} {...props} />,
    ),
  ),
  { displayName: "Corrientes" },
);

export default Corrientes;
