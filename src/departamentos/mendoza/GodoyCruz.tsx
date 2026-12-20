import React from "react";
import ProvinceBase from "../../ProvinceBase";

const d = `M380.97 287.41L380.44 287.36L380 287.34L378.05 287.39L376.89 287.41L376.94 287.18L376.89 286.94L376.98 286.89L377.03 286.75L376.97 286.51L376.87 286.39L376.84 286.23L377.02 286.27L377.06 286.08L377.02 285.89L378.05 285.89L378.05 285.86L379.36 285.85L379.66 285.75L379.8 285.78L380.35 285.83L380.8 285.9L380.79 286.46L381.07 286.37L381.56 286.51L381.46 286.76L381.38 286.74L381.22 287.11L381.13 287.23L381.03 287.23Z`;

const GodoyCruz = /*#__PURE__*/ Object.assign(
  /*#__PURE__*/ React.memo(
    /*#__PURE__*/ React.forwardRef<SVGPathElement, React.SVGProps<SVGPathElement>>(
      (props, ref) => <ProvinceBase ref={ref} id="50021" name="Godoy Cruz" d={d} {...props} />,
    ),
  ),
  { displayName: "GodoyCruz" },
);

export default GodoyCruz;
