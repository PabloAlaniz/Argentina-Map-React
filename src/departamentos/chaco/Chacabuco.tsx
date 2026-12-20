import React from "react";
import ProvinceBase from "../../ProvinceBase";

const d = `M563.4 140L563.4 140.1L562.9 140.3L561.3 140.9L559.3 140.9L559.3 141.3L558.1 140.4L555.9 138.7L555.3 138.2L554 137.2L552.3 135.9L549.5 133.7L549.5 133.7L547.6 132.3L545.8 130.9L544.7 130L543.1 128.8L543.1 125.7L543.1 124.4L544 125.1L546.1 126.7L547.3 127.7L549.4 129.3L551.6 131L552.7 131.8L554.3 133.1L556.1 134.5L559.1 136.7L561.8 138.8Z`;

const Chacabuco = /*#__PURE__*/ Object.assign(
  /*#__PURE__*/ React.memo(
    /*#__PURE__*/ React.forwardRef<SVGPathElement, React.SVGProps<SVGPathElement>>(
      (props, ref) => <ProvinceBase ref={ref} id="22028" name="Chacabuco" d={d} {...props} />,
    ),
  ),
  { displayName: "Chacabuco" },
);

export default Chacabuco;
