import React from "react";
import ProvinceBase from "../../ProvinceBase";

const d = `M589.5 331.9L590.3 332.6L590.4 332.8L591.9 331.2L592.9 332.3L593.2 331.9L593.4 331.8L593.9 331.5L594 331.7L594.1 331.7L595.1 331L595.5 330.9L597.1 329.8L597.9 331.4L598.9 332.9L598.6 333L598.4 333.1L599 334L599.4 334.5L599 334.7L599.4 335.4L599.9 336.2L600.4 336.8L601 337.9L600.5 338.2L600.2 337.8L599.6 338.1L598.5 338.8L598.3 338.5L597.5 338.9L597.6 339.1L596.3 340.4L595.5 339.1L594.4 339.7L594.2 339.9L593.5 339.3L592.9 338.7L593.7 338L592.7 337L592.9 336.9L592.3 336.3L592.2 336.3L591.5 335.6L591.4 335.7L590.5 334.8L590.5 334.8L589.9 334.3L590 334.3L589.6 333.9L588.5 332.9L589.3 332.1Z`;

const Mercedes = /*#__PURE__*/ Object.assign(
  /*#__PURE__*/ React.memo(
    /*#__PURE__*/ React.forwardRef<SVGPathElement, React.SVGProps<SVGPathElement>>(
      (props, ref) => <ProvinceBase ref={ref} id="06532" name="Mercedes" d={d} {...props} />,
    ),
  ),
  { displayName: "Mercedes" },
);

export default Mercedes;
