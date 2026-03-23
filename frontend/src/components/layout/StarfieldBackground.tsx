import { useMemo, type CSSProperties } from 'react';

type StarLayerConfig = {
  count: number;
  size: [number, number];
  speed: [number, number];
  blink: [number, number];
  opacity: [number, number];
  blur: [number, number];
  driftX: [number, number];
  driftY: [number, number];
};

type StarDefinition = {
  id: string;
  layer: number;
  top: number;
  left: number;
  size: number;
  speed: number;
  delay: number;
  blink: number;
  blinkDelay: number;
  opacity: number;
  blur: number;
  driftX: number;
  driftY: number;
};

type StarStyle = CSSProperties & {
  '--star-drift-x'?: string;
  '--star-drift-y'?: string;
};

const LAYERS: StarLayerConfig[] = [
  {
    count: 110,
    size: [0.8, 1.5],
    speed: [55, 85],
    blink: [4, 8],
    opacity: [0.35, 0.6],
    blur: [2, 4],
    driftX: [-25, -40],
    driftY: [28, 52]
  },
  {
    count: 70,
    size: [1.2, 2.3],
    speed: [65, 105],
    blink: [5, 9],
    opacity: [0.45, 0.85],
    blur: [3, 6],
    driftX: [-35, -55],
    driftY: [36, 70]
  },
  {
    count: 35,
    size: [2, 3.6],
    speed: [80, 140],
    blink: [6, 10],
    opacity: [0.55, 1],
    blur: [6, 11],
    driftX: [-45, -70],
    driftY: [52, 95]
  }
];

const randomBetween = (min: number, max: number) => Math.random() * (max - min) + min;

const createStars = (): StarDefinition[] => {
  let starIndex = 0;

  return LAYERS.flatMap((layer, layerIndex) => {
    return Array.from({ length: layer.count }).map(() => {
      starIndex += 1;

      return {
        id: `star-${layerIndex}-${starIndex}`,
        layer: layerIndex + 1,
        top: randomBetween(-5, 105),
        left: randomBetween(0, 100),
        size: randomBetween(layer.size[0], layer.size[1]),
        speed: randomBetween(layer.speed[0], layer.speed[1]),
        delay: randomBetween(0, 60),
        blink: randomBetween(layer.blink[0], layer.blink[1]),
        blinkDelay: randomBetween(0, 8),
        opacity: randomBetween(layer.opacity[0], layer.opacity[1]),
        blur: randomBetween(layer.blur[0], layer.blur[1]),
        driftX: randomBetween(layer.driftX[0], layer.driftX[1]),
        driftY: randomBetween(layer.driftY[0], layer.driftY[1])
      } satisfies StarDefinition;
    });
  });
};

export const StarfieldBackground = () => {
  const stars = useMemo(() => createStars(), []);

  return (
    <div className="starfield pointer-events-none">
      <div className="starfield__wash starfield__wash--north" aria-hidden />
      <div className="starfield__wash starfield__wash--east" aria-hidden />
      {stars.map((star) => {
        const style: StarStyle = {
          top: `${star.top}%`,
          left: `${star.left}%`,
          width: `${star.size}px`,
          height: `${star.size}px`,
          opacity: star.opacity,
          animationDuration: `${star.speed}s, ${star.blink}s`,
          animationDelay: `${star.delay}s, ${star.blinkDelay}s`,
          boxShadow: `0 0 ${star.blur}px rgba(145, 188, 255, ${0.25 + star.layer * 0.12})`,
          '--star-drift-x': `${star.driftX}px`,
          '--star-drift-y': `${star.driftY}px`
        };

        return <span key={star.id} className={`star star--layer-${star.layer}`} style={style} aria-hidden />;
      })}
    </div>
  );
};
