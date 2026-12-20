import React from "react";
import ProvinceBase from "../ProvinceBase";

const d = `M403 403H497V497H403Z`;

const CiudadDeBuenosAires = /*#__PURE__*/ Object.assign(
  /*#__PURE__*/ React.memo(
    /*#__PURE__*/ React.forwardRef<SVGPathElement, React.SVGProps<SVGPathElement>>(
      (props, ref) => <ProvinceBase ref={ref} id="CiudadDeBuenosAires" name="Ciudad de Buenos Aires" d={d} {...props} />,
    ),
  ),
  { displayName: "CiudadDeBuenosAires" },
);

export default CiudadDeBuenosAires;
