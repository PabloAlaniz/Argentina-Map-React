import React from "react";
import ProvinceBase from "../../ProvinceBase";

const d = `M530.4 326.4L529.8 329.4L529.5 330.5L529.3 331.5L529.1 331.5L528.9 332.4L528.6 333.8L525.7 333.2L523.2 332.6L523 333.7L522.6 333.3L522.4 333.2L522.4 333.8L522.4 334.3L522.5 336.8L522.5 338.1L522.6 340.6L522.7 343.3L521.9 343.4L522.6 344.1L521.3 345.4L520.8 345.8L521.6 346.5L521.1 347L520.4 346.2L519.5 347.2L518.1 348.6L516 350.7L514.6 352.1L513.6 351.2L511.1 348.7L511.7 348.1L511.3 347.8L510.6 347L509.5 348.1L508.4 349.2L508.9 349.8L508.1 350.6L507.3 351.5L506.7 350.9L506.6 351L505.8 351.8L506.2 352.4L505 353.7L505 350.4L505 347.3L505 343.5L505 340.9L505 338.5L505 334.7L505 330.4L505 326.4L507.5 326.4L516.4 326.4L519.3 326.4L524.4 326.4Z`;

const GeneralVillegas = /*#__PURE__*/ Object.assign(
  /*#__PURE__*/ React.memo(
    /*#__PURE__*/ React.forwardRef<SVGPathElement, React.SVGProps<SVGPathElement>>(
      (props, ref) => <ProvinceBase ref={ref} id="06392" name="General Villegas" d={d} {...props} />,
    ),
  ),
  { displayName: "GeneralVillegas" },
);

export default GeneralVillegas;
