import React from "react";
import ProvinceBase from "../ProvinceBase";

const d = `M203 3H297V97H203Z`;

const Salta = /*#__PURE__*/ Object.assign(
  /*#__PURE__*/ React.memo(
    /*#__PURE__*/ React.forwardRef<SVGPathElement, React.SVGProps<SVGPathElement>>(
      (props, ref) => <ProvinceBase ref={ref} id="Salta" name="Salta" d={d} {...props} />,
    ),
  ),
  { displayName: "Salta" },
);

export default Salta;
