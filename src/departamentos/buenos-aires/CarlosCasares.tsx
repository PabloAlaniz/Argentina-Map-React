import React from "react";
import ProvinceBase from "../../ProvinceBase";

const d = `M549.4 372.5L548.4 371.6L547.6 370.8L546.5 369.8L546.9 369.4L546.4 368.9L546.2 368.7L545.2 367.7L544.8 367.3L545.9 366.2L547.8 364.3L546.4 362.8L545.6 362L546.2 361.4L544.5 359.7L544.3 360L542.8 358.4L543.3 357.9L544 357.2L545.5 355.7L547.1 354.1L547.2 354L548.6 355.4L548.7 355.5L549.4 356.2L550.8 357.6L552.5 359.2L552.7 359.4L553.1 359.1L553.6 359.6L554.1 360L555 360.9L554.8 361.2L556.7 363L556.7 363L557.2 363.5L558.6 364.8L557.6 365.8L557 366.5L558.5 367.9L556.7 369.7L555.5 371L555.1 371.5L554.2 372.4L553.2 373.4L551.7 372L550.3 373.4Z`;

const CarlosCasares = /*#__PURE__*/ Object.assign(
  /*#__PURE__*/ React.memo(
    /*#__PURE__*/ React.forwardRef<SVGPathElement, React.SVGProps<SVGPathElement>>(
      (props, ref) => <ProvinceBase ref={ref} id="06147" name="Carlos Casares" d={d} {...props} />,
    ),
  ),
  { displayName: "CarlosCasares" },
);

export default CarlosCasares;
