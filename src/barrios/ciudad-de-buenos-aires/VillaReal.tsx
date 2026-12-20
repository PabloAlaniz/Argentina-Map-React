import React from "react";
import ProvinceBase from "../../ProvinceBase";

const d = `M615.849 332.899L615.838 332.911L615.818 332.932L615.742 333.015L615.715 332.989L615.685 333.008L615.566 333.081L615.556 333.088L615.534 333.101L615.517 332.768L615.564 332.641L615.567 332.643L615.576 332.651L615.585 332.658L615.594 332.666L615.646 332.713L615.652 332.717L615.656 332.721L615.663 332.727L615.664 332.726L615.686 332.747L615.708 332.769L615.735 332.793L615.759 332.815L615.791 332.846L615.81 332.863Z`;

const VillaReal = /*#__PURE__*/ Object.assign(
  /*#__PURE__*/ React.memo(
    /*#__PURE__*/ React.forwardRef<SVGPathElement, React.SVGProps<SVGPathElement>>(
      (props, ref) => <ProvinceBase ref={ref} id="villa-real" name="Villa Real" d={d} {...props} />,
    ),
  ),
  { displayName: "VillaReal" },
);

export default VillaReal;
