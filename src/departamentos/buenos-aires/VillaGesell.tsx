import React from "react";
import ProvinceBase from "../../ProvinceBase";

const d = `M646.12 415.48L645.59 415L645.94 414.54L646.68 413.64L646.78 413.41L647.4 411.93L647.99 410.55L648.33 410.25L648.98 409.27L648.99 409.22L649.63 408.25L649.78 407.91L650.09 407.55L650.49 406.85L650.54 406.63L649.41 406.48L649.43 406.35L650.58 406.51L651.02 405.73L651.16 405.58L651.55 405.01L652.47 405.14L652.23 405.55L652.07 405.76L651.77 406.23L651.5 406.7L651.22 407.08L650.91 407.58L650.63 407.99L650.29 408.62L650.04 409.07L649.51 410.16L648.97 411.42L648.71 411.85L648.39 412.52L648.29 412.7L647.97 413.13L647.54 413.84L647.15 414.33L646.58 414.91Z`;

const VillaGesell = /*#__PURE__*/ Object.assign(
  /*#__PURE__*/ React.memo(
    /*#__PURE__*/ React.forwardRef<SVGPathElement, React.SVGProps<SVGPathElement>>(
      (props, ref) => <ProvinceBase ref={ref} id="06868" name="Villa Gesell" d={d} {...props} />,
    ),
  ),
  { displayName: "VillaGesell" },
);

export default VillaGesell;
