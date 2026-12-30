import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { materialClass, plateStyle } from "./fleece";
import { iconFile, iconUrl, type IconSet, type Metal } from "./look";
import { playMaterial, type Material } from "./sound";
import type { Slot, Theme } from "./types";

export function Icon({
  iconSet,
  metal,
  gem,
  name,
  className = "ico",
}: {
  iconSet: IconSet;
  metal: Metal;
  gem: string;
  name: string;
  className?: string;
}) {
  const [src, setSrc] = useState(`/assets/icons/${iconFile(iconSet, name)}.webp`);
  useEffect(() => {
    let live = true;
    iconUrl(iconSet, metal, gem, name).then((url) => {
      if (live) setSrc(url);
    });
    return () => {
      live = false;
    };
  }, [iconSet, metal, gem, name]);
  return <img className={className} alt="" src={src} />;
}

export function Plate({
  theme,
  shape,
  slot,
  className = "",
  children,
  style,
}: {
  theme: Theme;
  shape: string;
  slot?: Slot;
  className?: string;
  children?: ReactNode;
  style?: CSSProperties;
}) {
  const plate = plateStyle(theme, shape, slot);
  return (
    <div className={`fl ${materialClass(theme, slot)} ${className}`} style={{ ...plate, ...style }}>
      {children}
    </div>
  );
}

export function Press({
  theme,
  shape,
  slot,
  className = "",
  children,
  onClick,
  material = "fleece",
  sound,
  haptic,
  charmSound,
  type = "button",
  ariaLabel,
  style,
}: {
  theme: Theme;
  shape: string;
  slot?: Slot;
  className?: string;
  children?: ReactNode;
  onClick?: () => void;
  material?: Material;
  sound: boolean;
  haptic: boolean;
  charmSound?: boolean;
  type?: "button" | "submit";
  ariaLabel?: string;
  style?: CSSProperties;
}) {
  const ref = useRef<HTMLButtonElement>(null);
  const plate = plateStyle(theme, shape, slot);
  const charm = charmSound ?? true;
  const mat = materialClass(theme, slot);
  return (
    <button
      ref={ref}
      type={type}
      aria-label={ariaLabel}
      className={`fl press ${mat} ${className}`}
      style={{ ...plate, ...style }}
      onPointerDown={(e) => {
        const el = ref.current;
        if (!el) return;
        const r = el.getBoundingClientRect();
        el.style.setProperty("--px", `${((e.clientX - r.left) / r.width) * 100}%`);
        el.style.setProperty("--py", `${((e.clientY - r.top) / r.height) * 100}%`);
        el.classList.add("down");
        if (haptic && navigator.vibrate) {
          try {
            navigator.vibrate(8);
          } catch {
            /* ignore */
          }
        }
        playMaterial(material, "down", sound, charm);
        const up = () => {
          el.classList.remove("down");
          playMaterial(material, "up", sound, charm);
          window.removeEventListener("pointerup", up);
          window.removeEventListener("pointercancel", up);
        };
        window.addEventListener("pointerup", up);
        window.addEventListener("pointercancel", up);
      }}
      onClick={onClick}
    >
      {children}
    </button>
  );
}

export function Example({ text, onHide }: { text: string; onHide: () => void }) {
  return (
    <div className="example">
      <b>Example</b>
      {text}
      <button className="x" type="button" aria-label="Remove example" onClick={onHide}>
        ×
      </button>
    </div>
  );
}

export function Sheet({
  theme,
  title,
  children,
  onClose,
}: {
  theme: Theme;
  title: string;
  children: ReactNode;
  onClose: () => void;
}) {
  return (
    <div className="modal" onClick={onClose}>
      <Plate theme={theme} shape="sheet" className="sheet" >
        <div onClick={(e) => e.stopPropagation()} style={{ display: "contents" }}>
          <Press theme={theme} shape="round" className="rb x" sound haptic={false} onClick={onClose} ariaLabel="Close">
            ×
          </Press>
          <h2>{title}</h2>
          <div className="sbody">{children}</div>
        </div>
      </Plate>
    </div>
  );
}

export function useToast() {
  const [toast, setToast] = useState("");
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(""), 1600);
    return () => clearTimeout(t);
  }, [toast]);
  return { toast, setToast };
}
