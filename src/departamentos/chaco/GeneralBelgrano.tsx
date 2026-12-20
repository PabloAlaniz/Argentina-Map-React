import React from "react";
import ProvinceBase from "../../ProvinceBase";

const d = `M559.5 122L559.5 124L559.5 126.6L559.1 126.6L562 128.8L562.7 127.8L563.5 128.1L563.5 130.4L563.5 132L563.5 134.3L560.8 132.2L559 130.8L557.3 129.5L556 128.5L554.4 127.3L554.9 126.5L551.6 126.5L551.7 121.9L554.4 121.9L556.8 122Z`;

const GeneralBelgrano = /*#__PURE__*/ Object.assign(
  /*#__PURE__*/ React.memo(
    /*#__PURE__*/ React.forwardRef<SVGPathElement, React.SVGProps<SVGPathElement>>(
      (props, ref) => <ProvinceBase ref={ref} id="22049" name="General Belgrano" d={d} {...props} />,
    ),
  ),
  { displayName: "GeneralBelgrano" },
);

export default GeneralBelgrano;
