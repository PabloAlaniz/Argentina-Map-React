import React from "react";
import ProvinceBase from "../../ProvinceBase";

const d = `M479.9 356L485.5 356L486.5 356L492.4 356L492.4 362.5L492.4 366.2L492.3 366.2L479.7 366.1Z`;

const Trenel = /*#__PURE__*/ Object.assign(
  /*#__PURE__*/ React.memo(
    /*#__PURE__*/ React.forwardRef<SVGPathElement, React.SVGProps<SVGPathElement>>(
      (props, ref) => <ProvinceBase ref={ref} id="42147" name="Trenel" d={d} {...props} />,
    ),
  ),
  { displayName: "Trenel" },
);

export default Trenel;
