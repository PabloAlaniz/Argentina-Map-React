import React from "react";
import ProvinceBase from "../ProvinceBase";

const d = `M103 3H197V97H103Z`;

const Jujuy = /*#__PURE__*/ Object.assign(
  /*#__PURE__*/ React.memo(
    /*#__PURE__*/ React.forwardRef<SVGPathElement, React.SVGProps<SVGPathElement>>(
      (props, ref) => <ProvinceBase ref={ref} id="Jujuy" name="Jujuy" d={d} {...props} />,
    ),
  ),
  { displayName: "Jujuy" },
);

export default Jujuy;
