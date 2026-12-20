import React from "react";
import ProvinceBase from "../../ProvinceBase";

const d = `M480 343.8L480 343.8L479.9 356L479.7 366.1L465.8 365.8L465.7 365.8L465.8 360.9L465.8 358.3L465.8 353.4L465.8 343.9L466.5 343.9L468.8 343.8L469.6 343.8L473.7 343.8L477.6 343.8Z`;

const Rancul = /*#__PURE__*/ Object.assign(
  /*#__PURE__*/ React.memo(
    /*#__PURE__*/ React.forwardRef<SVGPathElement, React.SVGProps<SVGPathElement>>(
      (props, ref) => <ProvinceBase ref={ref} id="42126" name="Rancul" d={d} {...props} />,
    ),
  ),
  { displayName: "Rancul" },
);

export default Rancul;
