import React from "react";
import ProvinceBase from "../../ProvinceBase";

const d = `M387.411 249.548L387.356 249.314L386.98 249.315L386.922 249.014L386.962 248.84L386.938 248.628L387.2 248.651L387.145 248.381L387.621 248.389L388.087 248.298L388.29 248.221L388.256 248.628L388.306 248.903L388.302 249.151L388.405 249.443L388.285 249.504L388.249 249.612L387.985 249.676L387.826 249.658Z`;

const Capital = /*#__PURE__*/ Object.assign(
  /*#__PURE__*/ React.memo(
    /*#__PURE__*/ React.forwardRef<SVGPathElement, React.SVGProps<SVGPathElement>>(
      (props, ref) => <ProvinceBase ref={ref} id="70028" name="Capital" d={d} {...props} />,
    ),
  ),
  { displayName: "Capital" },
);

export default Capital;
