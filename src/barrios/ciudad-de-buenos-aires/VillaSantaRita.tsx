import React from "react";
import ProvinceBase from "../../ProvinceBase";

const d = `M616.881 332.869L616.855 332.887L616.816 332.911L616.793 332.925L616.781 332.933L616.74 332.959L616.733 332.963L616.718 332.973L616.705 332.981L616.647 333.011L616.628 333.021L616.577 332.972L616.504 332.9L616.449 332.847L616.403 332.802L616.376 332.776L616.354 332.755L616.384 332.723L616.393 332.713L616.411 332.695L616.457 332.653L616.482 332.63L616.493 332.62L616.505 332.616L616.512 332.614L616.547 332.604L616.573 332.597L616.612 332.585L616.64 332.576L616.66 332.57L616.681 332.564L616.69 332.577L616.755 332.677L616.808 332.757Z`;

const VillaSantaRita = /*#__PURE__*/ Object.assign(
  /*#__PURE__*/ React.memo(
    /*#__PURE__*/ React.forwardRef<SVGPathElement, React.SVGProps<SVGPathElement>>(
      (props, ref) => <ProvinceBase ref={ref} id="villa-santa-rita" name="Villa Santa Rita" d={d} {...props} />,
    ),
  ),
  { displayName: "VillaSantaRita" },
);

export default VillaSantaRita;
