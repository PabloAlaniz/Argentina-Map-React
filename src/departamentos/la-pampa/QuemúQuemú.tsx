import React from "react";
import ProvinceBase from "../../ProvinceBase";

const d = `M492.3 378.9L492.3 370.2L492.3 368.7L494.8 368.7L500.6 368.7L505 368.8L505 371.5L505 376.4L505 376.4L505 378.9L505 381.5L500.5 381.5L497.5 381.5L494.8 381.5L492.3 381.5Z`;

const QuemúQuemú = /*#__PURE__*/ Object.assign(
  /*#__PURE__*/ React.memo(
    /*#__PURE__*/ React.forwardRef<SVGPathElement, React.SVGProps<SVGPathElement>>(
      (props, ref) => <ProvinceBase ref={ref} id="42119" name="Quemú Quemú" d={d} {...props} />,
    ),
  ),
  { displayName: "QuemúQuemú" },
);

export default QuemúQuemú;
