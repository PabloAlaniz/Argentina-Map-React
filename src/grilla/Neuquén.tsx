import React from "react";
import ProvinceBase from "../ProvinceBase";

const d = `M3 403H97V497H3Z`;

const Neuquén = /*#__PURE__*/ Object.assign(
  /*#__PURE__*/ React.memo(
    /*#__PURE__*/ React.forwardRef<SVGPathElement, React.SVGProps<SVGPathElement>>(
      (props, ref) => <ProvinceBase ref={ref} id="Neuquén" name="Neuquén" d={d} {...props} />,
    ),
  ),
  { displayName: "Neuquén" },
);

export default Neuquén;
