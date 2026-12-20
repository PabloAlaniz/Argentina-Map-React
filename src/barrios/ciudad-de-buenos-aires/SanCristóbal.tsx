import React from "react";
import ProvinceBase from "../../ProvinceBase";

const d = `M618.713 333.094L618.691 333.094L618.618 333.109L618.585 333.117L618.544 333.125L618.515 333.13L618.493 333.133L618.359 333.151L618.322 333.156L618.298 333.163L618.288 333.166L618.284 333.168L618.244 333.179L618.238 333.035L618.236 333.025L618.232 332.977L618.238 332.975L618.231 332.945L618.229 332.945L618.227 332.911L618.273 332.901L618.398 332.869L618.432 332.861L618.461 332.858L618.506 332.855L618.53 332.853L618.672 332.844L618.701 332.842L618.702 332.868L618.703 332.908L618.706 332.968L618.708 333.003L618.708 333.011Z`;

const SanCristóbal = /*#__PURE__*/ Object.assign(
  /*#__PURE__*/ React.memo(
    /*#__PURE__*/ React.forwardRef<SVGPathElement, React.SVGProps<SVGPathElement>>(
      (props, ref) => <ProvinceBase ref={ref} id="san-cristobal" name="San Cristóbal" d={d} {...props} />,
    ),
  ),
  { displayName: "SanCristóbal" },
);

export default SanCristóbal;
