import React from "react";
import ProvinceBase from "../../ProvinceBase";

const d = `M563.5 337.6L564.6 338.7L565.1 339.1L565.6 339.6L565.1 340.1L564.9 340.3L563.8 341.5L562.8 342.5L563.7 343.5L564.9 344.6L564 345.5L563 346.6L562.2 347.4L562.3 347.5L561.8 348L560.1 349.9L559.6 350.3L559.3 350L558.4 349.1L557.9 348.6L555.8 350.8L553.4 348.5L553 348L552.4 348.6L551.4 347.6L549.7 345.9L551.1 344.5L551.8 343.8L552.8 342.8L554 341.6L555.2 340.4L555.2 340.4L556.4 339.2L556 338.8L555.1 337.9L555.9 337.2L556.2 336.9L556.6 336.5L558.2 334.9L559.1 335.8L560 336.7L561.5 338.2L562.1 337.5L562.7 336.9Z`;

const GeneralViamonte = /*#__PURE__*/ Object.assign(
  /*#__PURE__*/ React.memo(
    /*#__PURE__*/ React.forwardRef<SVGPathElement, React.SVGProps<SVGPathElement>>(
      (props, ref) => <ProvinceBase ref={ref} id="06385" name="General Viamonte" d={d} {...props} />,
    ),
  ),
  { displayName: "GeneralViamonte" },
);

export default GeneralViamonte;
