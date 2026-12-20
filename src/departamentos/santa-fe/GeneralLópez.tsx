import React from "react";
import ProvinceBase from "../../ProvinceBase";

const d = `M550.6 298.5L551.4 299.7L549.8 300.8L550.9 302.4L551.9 304.1L553.6 306.6L554.8 308.5L555.8 310L555.5 310.2L556.4 311.1L556.4 311.2L553.9 314.1L551.8 316.5L546.4 322.5L544.5 324.6L542.9 326.4L540.7 326.4L535 326.4L530.4 326.4L524.4 326.4L519.3 326.4L516.4 326.4L518.8 322.7L524.1 314.2L525.8 311.6L527.2 309.5L529.4 306L530.6 303.9L531.8 302.1L533.5 299.3L534.7 299.6L536.2 299.9L536.2 299.6L536.9 299.7L537 299.4L538.2 299.7L537.2 300.3L538.6 302.4L540 301.4L541 300.8L541.9 300.2L541.8 300.1L542.5 299.7L543.9 298.8L543.3 297.7L545.5 296.3L547.5 299.5L548.6 298.8L549 299.5Z`;

const GeneralLópez = /*#__PURE__*/ Object.assign(
  /*#__PURE__*/ React.memo(
    /*#__PURE__*/ React.forwardRef<SVGPathElement, React.SVGProps<SVGPathElement>>(
      (props, ref) => <ProvinceBase ref={ref} id="82042" name="General López" d={d} {...props} />,
    ),
  ),
  { displayName: "GeneralLópez" },
);

export default GeneralLópez;
