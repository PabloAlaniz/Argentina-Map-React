import React from "react";
import ProvinceBase from "../../ProvinceBase";

const d = `M479.1 419.9L486.9 420L505 420.1L505 422.9L505 425.9L505 427.9L505 430.7L505 433.4L505 435.8L478.9 435.6Z`;

const Hucal = /*#__PURE__*/ Object.assign(
  /*#__PURE__*/ React.memo(
    /*#__PURE__*/ React.forwardRef<SVGPathElement, React.SVGProps<SVGPathElement>>(
      (props, ref) => <ProvinceBase ref={ref} id="42077" name="Hucal" d={d} {...props} />,
    ),
  ),
  { displayName: "Hucal" },
);

export default Hucal;
