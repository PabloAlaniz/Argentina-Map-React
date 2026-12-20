import React from "react";
import ProvinceBase from "../../ProvinceBase";

const d = `M652.47 405.14L651.55 405.01L651.74 404.7L651.78 404.58L651.99 404.24L652.4 403.74L652.55 403.34L652.63 403.24L652.77 402.95L653.33 402.14L654.08 401.15L654.18 400.92L654.39 400.68L654.51 400.46L654.51 400.45L655.17 400.72L654.84 401.23L654.7 401.42L654.4 402.03L654.11 402.53L653.73 403.1L653.45 403.49L653.01 404.31Z`;

const Pinamar = /*#__PURE__*/ Object.assign(
  /*#__PURE__*/ React.memo(
    /*#__PURE__*/ React.forwardRef<SVGPathElement, React.SVGProps<SVGPathElement>>(
      (props, ref) => <ProvinceBase ref={ref} id="06644" name="Pinamar" d={d} {...props} />,
    ),
  ),
  { displayName: "Pinamar" },
);

export default Pinamar;
