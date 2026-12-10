export const claySpring = {
  type: "spring" as const,
  stiffness: 320,
  damping: 28,
  mass: 0.9,
};

export const claySettle = {
  type: "spring" as const,
  stiffness: 260,
  damping: 26,
};

export const springBouncy = {
  type: "spring" as const,
  stiffness: 360,
  damping: 20,
};

export const springSmooth = claySpring;

export const clayPress = {
  scale: 0.985,
  y: 1,
};

export const pageVariants = {
  initial: { opacity: 0, y: 8 },
  animate: { opacity: 1, y: 0, transition: claySpring },
};

export const staggerContainerVariants = {
  initial: {},
  animate: {
    transition: {
      staggerChildren: 0.045,
      delayChildren: 0.02,
    },
  },
};

export const staggerItemVariants = {
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0, transition: claySpring },
};
