import React from "react";
import ProvinceBase from "../../ProvinceBase";

const d = `M570.5 118.5L570 119.6L569.9 120L569.6 120.6L569.2 121.7L567.7 125.6L566.2 129.2L568 130L568 132.1L567.1 132.1L565.8 132.1L563.5 132L563.5 130.4L563.5 128.1L562.7 127.8L562 128.8L559.1 126.6L559.5 126.6L559.5 124L559.5 122L560.9 122L560.9 122.1L561.5 122.4L562.8 119.2L563.2 118.2L563.4 117.6L564.1 116L566 116.7L568.3 117.6Z`;

const Independencia = /*#__PURE__*/ Object.assign(
  /*#__PURE__*/ React.memo(
    /*#__PURE__*/ React.forwardRef<SVGPathElement, React.SVGProps<SVGPathElement>>(
      (props, ref) => <ProvinceBase ref={ref} id="22070" name="Independencia" d={d} {...props} />,
    ),
  ),
  { displayName: "Independencia" },
);

export default Independencia;
