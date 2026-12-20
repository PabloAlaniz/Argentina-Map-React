import React from "react";
import ProvinceBase from "../../ProvinceBase";

const d = `M430.9 371.4L430.9 371.4L432.1 371.4L435.3 371.4L436.9 371.4L437.9 371.4L442.3 371.4L443.5 371.4L445 371.4L444.8 373.1L444.9 375.7L444.3 375.7L444.6 380.5L445 380.4L445.3 393.5L431.8 393.8L429.2 393.8L419.8 394L419.7 387.6L419.7 379.2L419.6 371.4L421 371.4L422.9 371.4L426.9 371.4L428.9 371.4L430.4 371.4Z`;

const Chalileo = /*#__PURE__*/ Object.assign(
  /*#__PURE__*/ React.memo(
    /*#__PURE__*/ React.forwardRef<SVGPathElement, React.SVGProps<SVGPathElement>>(
      (props, ref) => <ProvinceBase ref={ref} id="42049" name="Chalileo" d={d} {...props} />,
    ),
  ),
  { displayName: "Chalileo" },
);

export default Chalileo;
