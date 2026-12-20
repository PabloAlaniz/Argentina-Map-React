import React from "react";
import ProvinceBase from "../../ProvinceBase";

const d = `M589.47 326.92L587.37 328.27L588.11 328.96L587.35 329.78L587.66 330.08L585.71 332.05L585.6 331.95L584.74 332.83L584.7 332.88L583.59 331.82L584.14 331.27L583.66 330.78L582.65 329.86L581.74 330.87L581.41 330.56L579.84 329.1L580.17 328.74L579.7 328.29L578.83 327.33L579.56 326.54L580.16 325.92L580.59 326.33L581.97 324.85L581.8 324.69L582.74 323.68L583.07 323.34L583.72 322.82L584.11 322.53L584.46 322.3L584.94 323.07L586.72 322.03L587.05 321.83L587.8 322.52L588.2 322.87L589.07 323.67L588.96 323.73L589.17 324.94L589.5 326.76Z`;

const CarmenDeAreco = /*#__PURE__*/ Object.assign(
  /*#__PURE__*/ React.memo(
    /*#__PURE__*/ React.forwardRef<SVGPathElement, React.SVGProps<SVGPathElement>>(
      (props, ref) => <ProvinceBase ref={ref} id="06161" name="Carmen de Areco" d={d} {...props} />,
    ),
  ),
  { displayName: "CarmenDeAreco" },
);

export default CarmenDeAreco;
