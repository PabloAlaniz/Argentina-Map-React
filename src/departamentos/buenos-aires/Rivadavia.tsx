import React from "react";
import ProvinceBase from "../../ProvinceBase";

const d = `M509.1 372.3L507.9 371.1L507.3 370.5L506.1 369.2L505 368.1L505 365L505 364.9L505 363.7L505 361.6L505 359.9L505 359L505 356.1L505 353.7L506.2 352.4L505.8 351.8L506.6 351L506.7 350.9L507.3 351.5L508.1 350.6L508.9 349.8L508.4 349.2L509.5 348.1L510.6 347L511.3 347.8L511.7 348.1L511.1 348.7L513.6 351.2L514.6 352.1L516 350.7L516.8 351.5L516.2 352.1L517.2 353.2L516.6 353.8L518.2 355.4L518.8 354.8L519.8 355.8L520.9 357L520.7 357.2L521 357.4L521.8 358.2L522.3 358.8L520.5 360.6L519.5 361.6L518.4 362.7L516.9 364.2L515.3 365.7L515.5 365.9L515 366.4L513.8 367.6L510.9 370.5L510 371.4Z`;

const Rivadavia = /*#__PURE__*/ Object.assign(
  /*#__PURE__*/ React.memo(
    /*#__PURE__*/ React.forwardRef<SVGPathElement, React.SVGProps<SVGPathElement>>(
      (props, ref) => <ProvinceBase ref={ref} id="06679" name="Rivadavia" d={d} {...props} />,
    ),
  ),
  { displayName: "Rivadavia" },
);

export default Rivadavia;
