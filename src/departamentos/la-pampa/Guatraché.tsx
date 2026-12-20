import React from "react";
import ProvinceBase from "../../ProvinceBase";

const d = `M486.9 420L487 407.1L505 407.1L505 409.7L505 412.5L505 415.2L505 418.1L505 420.1Z`;

const Guatraché = /*#__PURE__*/ Object.assign(
  /*#__PURE__*/ React.memo(
    /*#__PURE__*/ React.forwardRef<SVGPathElement, React.SVGProps<SVGPathElement>>(
      (props, ref) => <ProvinceBase ref={ref} id="42070" name="Guatraché" d={d} {...props} />,
    ),
  ),
  { displayName: "Guatraché" },
);

export default Guatraché;
