import React from "react";
import ProvinceBase from "../../ProvinceBase";

const d = `M419.8 394L394.3 394.1L394.3 391.2L394.3 388.4L394.3 382L394.2 376.3L393.1 376.3L393.1 375.9L393.1 373.8L393.1 371.3L393.2 371.3L394.7 371.3L398.2 371.4L401 371.4L403.9 371.4L406.8 371.4L408.4 371.4L410.3 371.4L413.9 371.4L416.5 371.4L418.2 371.4L419.6 371.4L419.7 379.2L419.7 387.6Z`;

const ChicalCo = /*#__PURE__*/ Object.assign(
  /*#__PURE__*/ React.memo(
    /*#__PURE__*/ React.forwardRef<SVGPathElement, React.SVGProps<SVGPathElement>>(
      (props, ref) => <ProvinceBase ref={ref} id="42063" name="Chical Co" d={d} {...props} />,
    ),
  ),
  { displayName: "ChicalCo" },
);

export default ChicalCo;
