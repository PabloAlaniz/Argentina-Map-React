import React from "react";

export interface ProvinceProps extends React.SVGProps<SVGPathElement> {
  id: string;
  name: string;
  d: string;
}

/**
 * Shared <path> for every generated province/department.
 *
 * The stable identifiers render as data attributes (`data-id` /
 * `data-name`) — valid SVG, and safe when several maps mount on one page.
 * Passing `onClick` makes the region keyboard-operable: it becomes
 * focusable (`tabIndex` 0), exposes `role="button"` and activates on
 * Enter / Space. Override `role` / `tabIndex` to opt out.
 */
const ProvinceBase = /*#__PURE__*/ React.forwardRef<SVGPathElement, ProvinceProps>(
  ({ id, name, d, onClick, onKeyDown, role, tabIndex, ...rest }, ref) => {
    const interactive = onClick != null;
    // aria-label is only permitted on elements with a role; inert paths inside
    // a role="img" svg are presentational and carry the name as data-name.
    const effectiveRole = role ?? (interactive ? "button" : undefined);
    const handleKeyDown = (e: React.KeyboardEvent<SVGPathElement>) => {
      onKeyDown?.(e);
      if (interactive && !e.defaultPrevented && (e.key === "Enter" || e.key === " ")) {
        e.preventDefault();
        onClick(e as unknown as React.MouseEvent<SVGPathElement>);
      }
    };
    return (
      <path
        ref={ref}
        data-id={id}
        data-name={name}
        aria-label={effectiveRole ? name : undefined}
        d={d}
        fill="currentColor"
        stroke="#ffffff"
        strokeWidth={0.5}
        strokeLinecap="round"
        strokeLinejoin="round"
        role={effectiveRole}
        tabIndex={tabIndex ?? (interactive ? 0 : undefined)}
        onClick={onClick}
        onKeyDown={interactive || onKeyDown ? handleKeyDown : undefined}
        {...rest}
      />
    );
  },
);

ProvinceBase.displayName = "ProvinceBase";
export default ProvinceBase;
