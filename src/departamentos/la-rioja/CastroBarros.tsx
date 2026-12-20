import React from "react";
import ProvinceBase from "../../ProvinceBase";

const d = `M428.7 178.3L428.6 178.8L427.8 183.4L427.3 183.9L427.2 184.1L427 184.8L426.9 185L426.8 185.3L426.6 185.8L426.4 186.2L426.2 186.5L425.8 186.7L425.5 186.4L424.6 185.8L424.3 185.6L424.1 185.2L423.9 185L423.8 184.6L423.8 184.4L423.5 182.4L421.6 181.4L419.4 178.2L421.1 174.9L421.2 173.1L421.6 173.1L422 172.8L422.2 172.5L422.3 172.3L422.4 172.1L422.4 171.9L426.4 172.5Z`;

const CastroBarros = /*#__PURE__*/ Object.assign(
  /*#__PURE__*/ React.memo(
    /*#__PURE__*/ React.forwardRef<SVGPathElement, React.SVGProps<SVGPathElement>>(
      (props, ref) => <ProvinceBase ref={ref} id="46021" name="Castro Barros" d={d} {...props} />,
    ),
  ),
  { displayName: "CastroBarros" },
);

export default CastroBarros;
