import React from "react";
import ProvinceBase from "../../ProvinceBase";

const d = `M575.8 133L577.3 133.6L577.2 135.8L577.2 137.9L577.2 140.3L577.2 143.7L577.2 144.5L577.2 146.1L577.2 148.4L577.1 149.5L573.8 149.5L570.2 149.5L570.2 148.9L570.2 147.2L571.4 147.2L571.4 144.4L571.4 143L571.4 142.5L570.3 142.5L570.3 139.6L570.3 137.9L570.3 136.5L570.4 134.8L570.4 130.9L572.7 131.8Z`;

const SanLorenzo = /*#__PURE__*/ Object.assign(
  /*#__PURE__*/ React.memo(
    /*#__PURE__*/ React.forwardRef<SVGPathElement, React.SVGProps<SVGPathElement>>(
      (props, ref) => <ProvinceBase ref={ref} id="22147" name="San Lorenzo" d={d} {...props} />,
    ),
  ),
  { displayName: "SanLorenzo" },
);

export default SanLorenzo;
