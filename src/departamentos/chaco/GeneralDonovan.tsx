import React from "react";
import ProvinceBase from "../../ProvinceBase";

const d = `M591.3 137.9L591.2 137.8L592.2 136.7L592.2 135.1L592.2 133.6L592.2 130.9L593.3 130.9L595.7 130.9L595.7 131.3L596.2 131.3L596.9 131.3L596.8 130.1L598 130.1L597.9 131L598.9 130L601 128L604.2 131.3L603.1 132.4L600.9 134.5L599.6 135.9L599.6 136L598.7 136.9L598.3 136.5L597.4 137.5L597.6 137.8L597.6 137.8L595.8 139.6L594.4 141.1L591.6 138.2Z`;

const GeneralDonovan = /*#__PURE__*/ Object.assign(
  /*#__PURE__*/ React.memo(
    /*#__PURE__*/ React.forwardRef<SVGPathElement, React.SVGProps<SVGPathElement>>(
      (props, ref) => <ProvinceBase ref={ref} id="22056" name="General Donovan" d={d} {...props} />,
    ),
  ),
  { displayName: "GeneralDonovan" },
);

export default GeneralDonovan;
