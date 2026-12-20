import React from "react";
import ProvinceBase from "../../ProvinceBase";

const d = `M576.9 121L575.8 120.6L574.7 120.2L573.2 119.6L572.5 119.3L570.5 118.5L568.3 117.6L566 116.7L564.1 116L563.7 115.8L563.8 112.7L563.8 110.4L563.8 108.1L566.1 108.1L568.4 108.2L572.5 108.2L576.1 108.2L579.8 108.3L579.8 111.7L579.8 112.9L577.5 112.8L577.4 115.1L577.4 117.4L577.4 121.2Z`;

const Maipú = /*#__PURE__*/ Object.assign(
  /*#__PURE__*/ React.memo(
    /*#__PURE__*/ React.forwardRef<SVGPathElement, React.SVGProps<SVGPathElement>>(
      (props, ref) => <ProvinceBase ref={ref} id="22091" name="Maipú" d={d} {...props} />,
    ),
  ),
  { displayName: "Maipú" },
);

export default Maipú;
