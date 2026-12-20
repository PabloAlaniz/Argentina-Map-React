import React from "react";
import ProvinceBase from "../../ProvinceBase";

const d = `M543.1 333.1L542.4 333.8L541.7 334.5L542.4 335.2L544 336.8L542.4 338.3L542.3 338.3L542.4 338.4L541.9 339L541.4 339.4L541.1 339.8L539.3 341.6L538.7 342.1L537.8 341.2L537.8 341.2L536.9 340.3L536.4 340.7L535.7 341.5L534.1 343L532.8 341.6L532.3 341.1L532.4 341.1L531.8 340.4L531.5 340.4L531.5 339.4L530.1 339.5L530 338.5L530 338.3L529.6 338.2L530.2 337.6L531.1 336.8L530.5 336.3L532.2 334.6L530 334.1L528.6 333.8L528.9 332.4L529.1 331.5L529.3 331.5L529.5 330.5L529.8 329.4L530.4 326.4L535 326.4L540.7 326.4L537.6 329.4L536.9 330.1L538.5 331.8L540 333.4L541.8 331.7L543.1 333.1Z`;

const GeneralPinto = /*#__PURE__*/ Object.assign(
  /*#__PURE__*/ React.memo(
    /*#__PURE__*/ React.forwardRef<SVGPathElement, React.SVGProps<SVGPathElement>>(
      (props, ref) => <ProvinceBase ref={ref} id="06351" name="General Pinto" d={d} {...props} />,
    ),
  ),
  { displayName: "GeneralPinto" },
);

export default GeneralPinto;
