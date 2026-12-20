import React from "react";
import ProvinceBase from "../../ProvinceBase";

const d = `M465.7 365.8L465.8 365.8L479.7 366.1L492.3 366.2L492.4 366.2L492.3 368.7L492.3 370.2L492.3 378.9L479.6 378.8L474.2 378.7L472.5 378.7L466.9 378.6L466.9 378.6L466.9 373.5L467 370.9L465.7 370.9L465.7 368.3Z`;

const Conhelo = /*#__PURE__*/ Object.assign(
  /*#__PURE__*/ React.memo(
    /*#__PURE__*/ React.forwardRef<SVGPathElement, React.SVGProps<SVGPathElement>>(
      (props, ref) => <ProvinceBase ref={ref} id="42035" name="Conhelo" d={d} {...props} />,
    ),
  ),
  { displayName: "Conhelo" },
);

export default Conhelo;
