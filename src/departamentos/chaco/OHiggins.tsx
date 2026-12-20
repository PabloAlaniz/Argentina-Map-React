import React from "react";
import ProvinceBase from "../../ProvinceBase";

const d = `M568 130L569.5 130.5L570.4 130.9L570.4 134.8L570.3 136.5L570.3 137.9L570.3 139.6L570.3 142.5L567.9 142.5L565.6 142.5L562.6 142.4L561.4 142.4L561.4 141.9L561.3 140.9L562.9 140.3L563.4 140.1L563.4 140L563.4 138.6L562.3 137.7L561.4 137.1L562.8 135.2L563.4 135.7L563.5 134.3L563.5 132L565.8 132.1L567.1 132.1L568 132.1Z`;

const OHiggins = /*#__PURE__*/ Object.assign(
  /*#__PURE__*/ React.memo(
    /*#__PURE__*/ React.forwardRef<SVGPathElement, React.SVGProps<SVGPathElement>>(
      (props, ref) => <ProvinceBase ref={ref} id="22112" name="O'Higgins" d={d} {...props} />,
    ),
  ),
  { displayName: "OHiggins" },
);

export default OHiggins;
