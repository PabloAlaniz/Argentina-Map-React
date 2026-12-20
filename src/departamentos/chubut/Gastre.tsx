import React from "react";
import ProvinceBase from "../../ProvinceBase";

const d = `M367.3 547.4L371.4 547.4L377.1 547.4L382.8 547.4L388.5 547.4L391.1 547.4L391.1 547.5L391.2 575.2L405.1 575.1L405.3 589.2L364.5 589.2L365.5 574.2L367.3 547.5L367.3 547.4Z`;

const Gastre = /*#__PURE__*/ Object.assign(
  /*#__PURE__*/ React.memo(
    /*#__PURE__*/ React.forwardRef<SVGPathElement, React.SVGProps<SVGPathElement>>(
      (props, ref) => <ProvinceBase ref={ref} id="26049" name="Gastre" d={d} {...props} />,
    ),
  ),
  { displayName: "Gastre" },
);

export default Gastre;
