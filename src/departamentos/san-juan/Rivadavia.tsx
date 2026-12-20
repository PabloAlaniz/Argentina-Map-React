import React from "react";
import ProvinceBase from "../../ProvinceBase";

const d = `M385.25 248.16L385.57 248.41L385.62 248.37L387.15 248.38L387.2 248.65L386.94 248.63L386.96 248.84L386.92 249.01L386.98 249.32L387.36 249.31L387.41 249.55L387.4 249.74L386.02 249.25L386.14 249.71L386.17 249.98L386.04 249.93L385.48 250.87L385.48 251.33L384.05 251.33L383.98 250.79L383.96 250.48L384.03 250.06L384.24 249.81L383.76 249.81L383.99 249.46L384.19 249.09L384.39 248.53L384.45 248.29L384.58 248.01L384.71 247.84L384.82 247.77L384.9 247.54L385.03 247.35L385.1 247.4L385.14 247.82L385.18 248.05Z`;

const Rivadavia = /*#__PURE__*/ Object.assign(
  /*#__PURE__*/ React.memo(
    /*#__PURE__*/ React.forwardRef<SVGPathElement, React.SVGProps<SVGPathElement>>(
      (props, ref) => <ProvinceBase ref={ref} id="70084" name="Rivadavia" d={d} {...props} />,
    ),
  ),
  { displayName: "Rivadavia" },
);

export default Rivadavia;
