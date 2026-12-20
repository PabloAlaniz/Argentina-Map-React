import React from "react";
import ProvinceBase from "../../ProvinceBase";

const d = `M492.4 356L492.5 344L492.5 343.6L494.5 343.6L497.5 343.6L497.7 343.6L501.5 343.6L502.6 343.5L505 343.5L505 347.3L505 350.4L505 353.7L505 356.1L496.9 356.1Z`;

const Chapaleufú = /*#__PURE__*/ Object.assign(
  /*#__PURE__*/ React.memo(
    /*#__PURE__*/ React.forwardRef<SVGPathElement, React.SVGProps<SVGPathElement>>(
      (props, ref) => <ProvinceBase ref={ref} id="42056" name="Chapaleufú" d={d} {...props} />,
    ),
  ),
  { displayName: "Chapaleufú" },
);

export default Chapaleufú;
