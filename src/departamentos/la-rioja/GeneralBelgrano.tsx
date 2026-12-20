import React from "react";
import ProvinceBase from "../../ProvinceBase";

const d = `M457 218.1L456.2 221.3L454.6 225.7L453.6 228.2L453.4 228.2L449.4 228.2L446.1 228.1L444.9 228.1L437.4 228.1L437.3 227.7L437.2 227.2L437.1 226.9L436.7 226.2L436.5 226L436.2 225.7L435.9 225.2L435.9 225L435.8 224.8L435.9 224.4L436.1 223.9L436.2 223.7L436.5 223.2L436.7 222.9L436.8 222.6L437 222.3L437 222.1L437 221.8L440.1 222.2L442.8 220.5L445.5 218.7L451.1 218.4L453.4 218.3L456.9 218.1Z`;

const GeneralBelgrano = /*#__PURE__*/ Object.assign(
  /*#__PURE__*/ React.memo(
    /*#__PURE__*/ React.forwardRef<SVGPathElement, React.SVGProps<SVGPathElement>>(
      (props, ref) => <ProvinceBase ref={ref} id="46063" name="General Belgrano" d={d} {...props} />,
    ),
  ),
  { displayName: "GeneralBelgrano" },
);

export default GeneralBelgrano;
