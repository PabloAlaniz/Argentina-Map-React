import React from "react";
import ProvinceBase from "../../ProvinceBase";

const d = `M528.6 333.8L530 334.1L532.2 334.6L530.5 336.3L531.1 336.8L530.2 337.6L529.6 338.2L530 338.3L530 338.5L530.1 339.5L531.5 339.4L531.5 340.4L531.8 340.4L532.4 341.1L532.3 341.1L532.8 341.6L534.1 343L533.7 343.5L532.3 344.8L532.7 345.3L531.3 346.8L530.4 347.7L530 348L528.4 346.4L528.1 346L527.2 345.1L526.4 344.4L525.8 343.7L525.2 344.4L524 345.5L522.6 344.1L521.9 343.4L522.7 343.3L522.6 340.6L522.5 338.1L522.5 336.8L522.4 334.3L522.4 333.8L522.4 333.2L522.6 333.3L523 333.7L523.2 332.6L525.7 333.2Z`;

const FlorentinoAmeghino = /*#__PURE__*/ Object.assign(
  /*#__PURE__*/ React.memo(
    /*#__PURE__*/ React.forwardRef<SVGPathElement, React.SVGProps<SVGPathElement>>(
      (props, ref) => <ProvinceBase ref={ref} id="06277" name="Florentino Ameghino" d={d} {...props} />,
    ),
  ),
  { displayName: "FlorentinoAmeghino" },
);

export default FlorentinoAmeghino;
