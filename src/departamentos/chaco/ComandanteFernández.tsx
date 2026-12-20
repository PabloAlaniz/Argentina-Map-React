import React from "react";
import ProvinceBase from "../../ProvinceBase";

const d = `M572.7 131.8L570.4 130.9L569.5 130.5L568 130L566.2 129.2L567.7 125.6L569.2 121.7L569.6 120.6L569.9 120L570 119.6L570.5 118.5L572.5 119.3L573.2 119.6L574.7 120.2L575.8 120.6L576.9 121L576 123.2L574.8 126.2L574.3 127.5L573.8 128.8L573 130.9Z`;

const ComandanteFernández = /*#__PURE__*/ Object.assign(
  /*#__PURE__*/ React.memo(
    /*#__PURE__*/ React.forwardRef<SVGPathElement, React.SVGProps<SVGPathElement>>(
      (props, ref) => <ProvinceBase ref={ref} id="22021" name="Comandante Fernández" d={d} {...props} />,
    ),
  ),
  { displayName: "ComandanteFernández" },
);

export default ComandanteFernández;
