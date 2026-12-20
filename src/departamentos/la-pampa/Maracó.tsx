import React from "react";
import ProvinceBase from "../../ProvinceBase";

const d = `M505 368.1L505 368.8L500.6 368.7L494.8 368.7L492.3 368.7L492.4 366.2L492.4 362.5L492.4 356L496.9 356.1L505 356.1L505 359L505 359.9L505 361.6L505 363.7L505 364.9L505 365Z`;

const Maracó = /*#__PURE__*/ Object.assign(
  /*#__PURE__*/ React.memo(
    /*#__PURE__*/ React.forwardRef<SVGPathElement, React.SVGProps<SVGPathElement>>(
      (props, ref) => <ProvinceBase ref={ref} id="42105" name="Maracó" d={d} {...props} />,
    ),
  ),
  { displayName: "Maracó" },
);

export default Maracó;
