import {useEffect} from 'react';
import RNShake from 'react-native-shake';
import Matter from 'matter-js';

const SCRAMBLE_MIN_SPEED = 18;
const SCRAMBLE_MAX_SPEED = 30;

export function useShakeScramble<D extends {id: string}>(
  bodiesRef: React.MutableRefObject<Record<string, Matter.Body>>,
  dragRef: React.MutableRefObject<D | null>,
  setDraggingId: (id: string | null) => void,
) {
  useEffect(() => {
    const sub = RNShake.addListener(() => {
      const drag = dragRef.current;
      if (drag) {
        const draggedBody = bodiesRef.current[drag.id];
        if (draggedBody) Matter.Body.setStatic(draggedBody, false);
        dragRef.current = null;
        setDraggingId(null);
      }

      Object.values(bodiesRef.current).forEach(body => {
        const angle = Math.random() * Math.PI * 2;
        const speed = SCRAMBLE_MIN_SPEED + Math.random() * (SCRAMBLE_MAX_SPEED - SCRAMBLE_MIN_SPEED);
        Matter.Body.setVelocity(body, {
          x: Math.cos(angle) * speed,
          y: Math.sin(angle) * speed,
        });
      });
    });
    return () => sub.remove();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
}
