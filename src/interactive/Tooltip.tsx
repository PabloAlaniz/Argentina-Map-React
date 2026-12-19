import React, { useCallback, useRef, useState } from "react";
import { createPortal } from "react-dom";

export interface TooltipState<T> {
  content: T;
  /** Viewport coordinates (`clientX` / `clientY`) at the moment of `show`. */
  x: number;
  y: number;
  /**
   * Registers the portal element so cursor moves position it imperatively —
   * `move` never re-renders React. Wired automatically by `<Tooltip>`.
   */
  attach?: (el: HTMLElement | null, offset: number) => void;
}

export interface UseTooltip<T> {
  /** Current tooltip state, or `null` when hidden. Pass to `<Tooltip>`. */
  state: TooltipState<T> | null;
  show: (content: T, e: React.MouseEvent) => void;
  move: (e: React.MouseEvent) => void;
  hide: () => void;
  /** Spread onto a province/department `<path>` to wire enter/move/leave. */
  bind: (content: T) => {
    onMouseEnter: (e: React.MouseEvent) => void;
    onMouseMove: (e: React.MouseEvent) => void;
    onMouseLeave: () => void;
  };
}

/**
 * Track hover content and pointer position for a follow-the-cursor tooltip.
 *
 * Only `show` / `hide` go through React state; `move` writes the position
 * straight to the portal element, so hovering across a 500-path map never
 * re-renders the host component.
 */
export function useTooltip<T = React.ReactNode>(): UseTooltip<T> {
  const [state, setState] = useState<TooltipState<T> | null>(null);
  const pos = useRef({ x: 0, y: 0 });
  const el = useRef<HTMLElement | null>(null);
  const offset = useRef(0);

  const place = useCallback(() => {
    const node = el.current;
    if (!node) return;
    node.style.left = `${pos.current.x + offset.current}px`;
    node.style.top = `${pos.current.y + offset.current}px`;
  }, []);

  const attach = useCallback(
    (node: HTMLElement | null, off: number) => {
      el.current = node;
      offset.current = off;
      place();
    },
    [place],
  );

  const show = useCallback(
    (content: T, e: React.MouseEvent) => {
      pos.current = { x: e.clientX, y: e.clientY };
      setState({ content, x: e.clientX, y: e.clientY, attach });
    },
    [attach],
  );

  const move = useCallback(
    (e: React.MouseEvent) => {
      pos.current = { x: e.clientX, y: e.clientY };
      place();
    },
    [place],
  );

  const hide = useCallback(() => setState(null), []);

  const bind = useCallback(
    (content: T) => ({
      onMouseEnter: (e: React.MouseEvent) => show(content, e),
      onMouseMove: move,
      onMouseLeave: hide,
    }),
    [show, move, hide],
  );

  return { state, show, move, hide, bind };
}

const positionStyle: React.CSSProperties = {
  position: "fixed",
  zIndex: 1000,
  pointerEvents: "none",
};

const skinStyle: React.CSSProperties = {
  padding: "4px 8px",
  borderRadius: 4,
  background: "rgba(15, 23, 42, 0.92)",
  color: "#fff",
  font: "12px/1.4 system-ui, sans-serif",
  whiteSpace: "nowrap",
  boxShadow: "0 1px 4px rgba(0, 0, 0, 0.3)",
};

export interface TooltipProps<T> {
  /** State from `useTooltip()`. */
  state: TooltipState<T> | null;
  /** Render content, or a render function receiving the hovered value. */
  children?: React.ReactNode | ((content: T) => React.ReactNode);
  /** Pixel offset from the cursor. */
  offset?: number;
  /** When set, the built-in skin (background, padding…) is dropped so you can style it yourself. */
  className?: string;
  style?: React.CSSProperties;
}

/**
 * Portal-rendered, follow-the-cursor tooltip. Renders nothing when `state`
 * is `null` or during SSR. Pair with {@link useTooltip}. `left` / `top` are
 * managed by the hook — position it via `offset`, not `style`.
 */
export function Tooltip<T = React.ReactNode>({
  state,
  children,
  offset = 12,
  className,
  style,
}: TooltipProps<T>): React.ReactPortal | null {
  if (!state || typeof document === "undefined") return null;

  const body =
    typeof children === "function"
      ? (children as (c: T) => React.ReactNode)(state.content)
      : (children ?? (state.content as React.ReactNode));

  return createPortal(
    <div
      role="tooltip"
      ref={(node) => state.attach?.(node, offset)}
      className={className}
      style={{
        ...positionStyle,
        ...(className ? {} : skinStyle),
        ...style,
        left: state.x + offset,
        top: state.y + offset,
      }}
    >
      {body}
    </div>,
    document.body,
  );
}
