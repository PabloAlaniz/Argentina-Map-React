import React from "react";
import ProvinceBase from "../../ProvinceBase";

const d = `M487.1 394.2L491 394.2L492.2 394.2L502 394.3L505 394.3L505 394.3L505 397.5L505 397.5L505 399.4L505 403L505 404L505 407.1L487 407.1L487.1 399.4Z`;

const Atreucó = /*#__PURE__*/ Object.assign(
  /*#__PURE__*/ React.memo(
    /*#__PURE__*/ React.forwardRef<SVGPathElement, React.SVGProps<SVGPathElement>>(
      (props, ref) => <ProvinceBase ref={ref} id="42007" name="Atreucó" d={d} {...props} />,
    ),
  ),
  { displayName: "Atreucó" },
);

export default Atreucó;
