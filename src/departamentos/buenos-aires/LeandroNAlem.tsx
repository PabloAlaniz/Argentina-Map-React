import React from "react";
import ProvinceBase from "../../ProvinceBase";

const d = `M543.1 333.1L543.1 333.1L541.8 331.7L540 333.4L538.5 331.8L536.9 330.1L537.6 329.4L540.7 326.4L542.9 326.4L544.5 324.6L545.4 325.5L545.9 325L546.3 324.7L546.8 324.1L547.4 324.8L547.7 325.1L548.6 324.3L549.4 325.2L549.4 325.2L550.3 326.1L549.8 326.6L550.7 327.5L550.9 327.4L551.8 328.3L551.2 328.9L551.9 329.6L552.8 330.5L553 330.7L551.6 332.1L550.3 333.4L549.4 334.3L548.5 333.4L547.5 332.4L546 334L545.7 334.2L545.4 333.9L544.6 334.7Z`;

const LeandroNAlem = /*#__PURE__*/ Object.assign(
  /*#__PURE__*/ React.memo(
    /*#__PURE__*/ React.forwardRef<SVGPathElement, React.SVGProps<SVGPathElement>>(
      (props, ref) => <ProvinceBase ref={ref} id="06462" name="Leandro N. Alem" d={d} {...props} />,
    ),
  ),
  { displayName: "LeandroNAlem" },
);

export default LeandroNAlem;
