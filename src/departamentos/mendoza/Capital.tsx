import React from "react";
import ProvinceBase from "../../ProvinceBase";

const d = `M381.19 285.06L381.06 285.14L380.95 285.58L380.8 285.9L380.35 285.83L379.8 285.78L379.66 285.75L379.36 285.85L378.05 285.86L378.05 284.78L379.59 284.78L379.68 284.84L379.86 284.8L380.91 284.74L380.9 284.87L381.26 284.89Z`;

const Capital = /*#__PURE__*/ Object.assign(
  /*#__PURE__*/ React.memo(
    /*#__PURE__*/ React.forwardRef<SVGPathElement, React.SVGProps<SVGPathElement>>(
      (props, ref) => <ProvinceBase ref={ref} id="50007" name="Capital" d={d} {...props} />,
    ),
  ),
  { displayName: "Capital" },
);

export default Capital;
