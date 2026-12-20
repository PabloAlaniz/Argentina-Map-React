import React from "react";
import ProvinceBase from "../../ProvinceBase";

const d = `M355.7 631.6L365.7 614.3L365.4 608.8L365.2 603.3L364.5 589.2L405.3 589.2L405.7 632L401.8 631.9L399.7 631.9L394.2 631.9L391.5 631.9L362.8 631.7Z`;

const PasoDeIndios = /*#__PURE__*/ Object.assign(
  /*#__PURE__*/ React.memo(
    /*#__PURE__*/ React.forwardRef<SVGPathElement, React.SVGProps<SVGPathElement>>(
      (props, ref) => <ProvinceBase ref={ref} id="26070" name="Paso de Indios" d={d} {...props} />,
    ),
  ),
  { displayName: "PasoDeIndios" },
);

export default PasoDeIndios;
