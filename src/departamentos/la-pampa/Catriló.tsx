import React from "react";
import ProvinceBase from "../../ProvinceBase";

const d = `M505 381.5L505 384L505 386.2L505 389.1L505 391.4L505 394.3L502 394.3L492.2 394.2L492.3 381.5L494.8 381.5L497.5 381.5L500.5 381.5Z`;

const Catriló = /*#__PURE__*/ Object.assign(
  /*#__PURE__*/ React.memo(
    /*#__PURE__*/ React.forwardRef<SVGPathElement, React.SVGProps<SVGPathElement>>(
      (props, ref) => <ProvinceBase ref={ref} id="42028" name="Catriló" d={d} {...props} />,
    ),
  ),
  { displayName: "Catriló" },
);

export default Catriló;
