import React from "react";
import ProvinceBase from "../ProvinceBase";

const d = `M303 303H397V397H303Z`;

const BuenosAires = /*#__PURE__*/ Object.assign(
  /*#__PURE__*/ React.memo(
    /*#__PURE__*/ React.forwardRef<SVGPathElement, React.SVGProps<SVGPathElement>>(
      (props, ref) => <ProvinceBase ref={ref} id="BuenosAires" name="Buenos Aires" d={d} {...props} />,
    ),
  ),
  { displayName: "BuenosAires" },
);

export default BuenosAires;
