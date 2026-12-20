import React from "react";
import ProvinceBase from "../../ProvinceBase";

const d = `M581.8 138L581.8 135.6L582.4 135.6L581.2 135.1L581.6 134.1L582.3 132.4L583.3 129.6L584.2 127.5L584.4 126.9L584.8 125.8L585.3 124.3L585.4 123.2L588.8 123.2L588.8 125.5L591.1 125.5L591.1 127.9L591.1 130.2L592.2 130.2L592.2 130.9L592.2 133.6L592.2 135.1L592.2 136.7L591.2 137.8L591.3 137.9L588.8 137.9L588.7 138L586.4 138L584.1 137.9Z`;

const PresidenciaDeLaPlaza = /*#__PURE__*/ Object.assign(
  /*#__PURE__*/ React.memo(
    /*#__PURE__*/ React.forwardRef<SVGPathElement, React.SVGProps<SVGPathElement>>(
      (props, ref) => <ProvinceBase ref={ref} id="22119" name="Presidencia de la Plaza" d={d} {...props} />,
    ),
  ),
  { displayName: "PresidenciaDeLaPlaza" },
);

export default PresidenciaDeLaPlaza;
