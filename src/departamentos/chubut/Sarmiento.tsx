import React from "react";
import ProvinceBase from "../../ProvinceBase";

const d = `M362.2 674.1L362.1 674.1L362.2 670L362.8 631.7L391.5 631.9L391.5 672.5L391.5 674.1L362.3 674.1Z`;

const Sarmiento = /*#__PURE__*/ Object.assign(
  /*#__PURE__*/ React.memo(
    /*#__PURE__*/ React.forwardRef<SVGPathElement, React.SVGProps<SVGPathElement>>(
      (props, ref) => <ProvinceBase ref={ref} id="26091" name="Sarmiento" d={d} {...props} />,
    ),
  ),
  { displayName: "Sarmiento" },
);

export default Sarmiento;
