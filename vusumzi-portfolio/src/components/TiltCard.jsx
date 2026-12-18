import { useEffect, useRef, useState } from "react";
import { motion, useMotionTemplate, useMotionValue, useSpring, useTransform } from "motion/react";

export default function TiltCard({ children, className = "", maxTilt = 7 }) {
  const cardRef = useRef(null);
  const [disabled, setDisabled] = useState(false);

  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sheenX = useMotionValue(50);
  const sheenY = useMotionValue(50);
  const sheenOpacity = useMotionValue(0);

  const springConfig = { stiffness: 200, damping: 22, mass: 0.6 };
  const mouseXSpring = useSpring(x, springConfig);
  const mouseYSpring = useSpring(y, springConfig);

  const rotateX = useTransform(mouseYSpring, [-0.5, 0.5], [maxTilt, -maxTilt]);
  const rotateY = useTransform(mouseXSpring, [-0.5, 0.5], [-maxTilt, maxTilt]);
  const sheenBackground = useMotionTemplate`radial-gradient(380px circle at ${sheenX}% ${sheenY}%, rgba(56, 189, 248, 0.14), transparent 70%)`;

  useEffect(() => {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const coarsePointer = window.matchMedia("(pointer: coarse)");

    const update = () => setDisabled(reducedMotion.matches || coarsePointer.matches);
    update();

    reducedMotion.addEventListener("change", update);
    coarsePointer.addEventListener("change", update);
    return () => {
      reducedMotion.removeEventListener("change", update);
      coarsePointer.removeEventListener("change", update);
    };
  }, []);

  const handlePointerMove = (e) => {
    if (disabled || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    if (!rect.width || !rect.height) return;

    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;

    x.set(px - 0.5);
    y.set(py - 0.5);
    sheenX.set(px * 100);
    sheenY.set(py * 100);
    sheenOpacity.set(1);
  };

  const handlePointerLeave = () => {
    x.set(0);
    y.set(0);
    sheenOpacity.set(0);
  };

  return (
    <motion.div
      ref={cardRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      style={
        disabled
          ? undefined
          : {
              rotateX,
              rotateY,
              transformStyle: "preserve-3d",
              willChange: "transform",
            }
      }
      className={`relative ${className}`}
    >
      {!disabled && (
        <motion.div
          aria-hidden="true"
          style={{ background: sheenBackground, opacity: sheenOpacity }}
          className="pointer-events-none absolute inset-0 z-20 rounded-[inherit] transition-opacity duration-200"
        />
      )}
      {children}
    </motion.div>
  );
}