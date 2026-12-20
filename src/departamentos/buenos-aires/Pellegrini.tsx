import React from "react";
import ProvinceBase from "../../ProvinceBase";

const d = `M509.1 372.3L511.3 374.6L512.7 375.9L513 376.2L513.9 377.2L514.7 378L515.1 378.4L515.1 378.4L514.2 379.3L514.7 379.8L513.8 380.7L513.7 380.6L512.8 381.5L513.1 381.8L512.2 382.7L512.6 383.1L510.8 384.9L510.5 385.3L509.1 386.8L508.2 387.8L507.7 388.2L507.3 388.6L506.1 387.4L505 386.2L505 384L505 381.5L505 378.9L505 376.4L505 376.4L505 371.5L505 368.8L505 368.1L506.1 369.2L507.3 370.5L507.9 371.1Z`;

const Pellegrini = /*#__PURE__*/ Object.assign(
  /*#__PURE__*/ React.memo(
    /*#__PURE__*/ React.forwardRef<SVGPathElement, React.SVGProps<SVGPathElement>>(
      (props, ref) => <ProvinceBase ref={ref} id="06616" name="Pellegrini" d={d} {...props} />,
    ),
  ),
  { displayName: "Pellegrini" },
);

export default Pellegrini;
