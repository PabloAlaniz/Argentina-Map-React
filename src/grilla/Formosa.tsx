import React from "react";
import ProvinceBase from "../ProvinceBase";

const d = `M303 3H397V97H303Z`;

const Formosa = /*#__PURE__*/ Object.assign(
  /*#__PURE__*/ React.memo(
    /*#__PURE__*/ React.forwardRef<SVGPathElement, React.SVGProps<SVGPathElement>>(
      (props, ref) => <ProvinceBase ref={ref} id="Formosa" name="Formosa" d={d} {...props} />,
    ),
  ),
  { displayName: "Formosa" },
);

export default Formosa;
