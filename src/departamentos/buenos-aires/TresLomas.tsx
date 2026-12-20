import React from "react";
import ProvinceBase from "../../ProvinceBase";

const d = `M522.7 387.3L521.8 388.1L521.9 388.1L520.7 389.2L520.3 389.6L519.7 390.3L519.7 390.2L519.3 390.6L517.9 392.1L516.1 390.3L515.5 389.7L514 388.1L513.7 387.8L512.3 386.4L510.8 384.9L512.6 383.1L512.2 382.7L513.1 381.8L512.8 381.5L513.7 380.6L513.8 380.7L514.7 379.8L514.2 379.3L515.1 378.4L516.2 379.5L516.5 379.9L517.2 380.5L518.1 381.3L518 381.4L519.1 382.4L519.8 383.1L521.6 384.9L522.3 385.6L522.6 386.9Z`;

const TresLomas = /*#__PURE__*/ Object.assign(
  /*#__PURE__*/ React.memo(
    /*#__PURE__*/ React.forwardRef<SVGPathElement, React.SVGProps<SVGPathElement>>(
      (props, ref) => <ProvinceBase ref={ref} id="06847" name="Tres Lomas" d={d} {...props} />,
    ),
  ),
  { displayName: "TresLomas" },
);

export default TresLomas;
