import React from "react";
import ProvinceBase from "../../ProvinceBase";

const d = `M390.475 248.929L390.352 249.117L390.447 249.134L390.463 249.347L390.432 249.536L390.368 249.585L390.046 249.457L389.804 249.954L389.68 250.167L389.422 250.057L389.096 249.597L388.458 249.499L388.405 249.443L388.302 249.151L388.306 248.903L388.256 248.628L388.29 248.221L388.604 248.13L389.131 248.017L389.287 248.044L390.066 248.309L390.077 248.582Z`;

const SantaLucía = /*#__PURE__*/ Object.assign(
  /*#__PURE__*/ React.memo(
    /*#__PURE__*/ React.forwardRef<SVGPathElement, React.SVGProps<SVGPathElement>>(
      (props, ref) => <ProvinceBase ref={ref} id="70098" name="Santa Lucía" d={d} {...props} />,
    ),
  ),
  { displayName: "SantaLucía" },
);

export default SantaLucía;
