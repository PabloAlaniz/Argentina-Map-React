import React from "react";
import ProvinceBase from "../../ProvinceBase";

const d = `M458.1 573.9L459.1 602.1L435.2 602.8L433.7 602.9L433.3 588.7L419.3 589L419.1 575L446.9 574.3L453.9 574.1Z`;

const Gaiman = /*#__PURE__*/ Object.assign(
  /*#__PURE__*/ React.memo(
    /*#__PURE__*/ React.forwardRef<SVGPathElement, React.SVGProps<SVGPathElement>>(
      (props, ref) => <ProvinceBase ref={ref} id="26042" name="Gaiman" d={d} {...props} />,
    ),
  ),
  { displayName: "Gaiman" },
);

export default Gaiman;
