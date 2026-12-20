import React from "react";
import ProvinceBase from "../../ProvinceBase";

const d = `M618.674 332.33L618.682 332.398L618.686 332.427L618.693 332.523L618.7 332.652L618.703 332.778L618.702 332.842L618.704 332.908L618.708 333.003L618.714 333.095L618.692 333.095L618.545 333.126L618.323 333.157L618.245 333.18L618.239 333.036L618.232 332.978L618.239 332.976L618.23 332.945L618.225 332.882L618.22 332.731L618.21 332.696L618.184 332.637L618.18 332.567L618.192 332.558L618.196 332.54L618.233 332.349L618.242 332.285L618.279 332.287L618.41 332.286L618.468 332.323L618.542 332.333Z`;

const Comuna3 = /*#__PURE__*/ Object.assign(
  /*#__PURE__*/ React.memo(
    /*#__PURE__*/ React.forwardRef<SVGPathElement, React.SVGProps<SVGPathElement>>(
      (props, ref) => <ProvinceBase ref={ref} id="02021" name="Comuna 3" d={d} {...props} />,
    ),
  ),
  { displayName: "Comuna3" },
);

export default Comuna3;
