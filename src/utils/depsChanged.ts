// src/utils/depsChanged.ts

/**
 * True when any value differs from the previous render's (compared like React's hook
 * dependencies), or on the first check. Used with React's "adjust state during render"
 * pattern, e.g. resetting a form when a modal opens, instead of setting state in an effect:
 *
 *   const [prev, setPrev] = useState<unknown[] | null>(null);
 *   const deps = [visible, initialValue];
 *   if (depsChanged(prev, deps)) {
 *     setPrev(deps);
 *     if (visible) setValue(initialValue);
 *   }
 */
export function depsChanged(prev: readonly unknown[] | null, next: readonly unknown[]): boolean {
  return (
    prev === null || prev.length !== next.length || prev.some((v, i) => !Object.is(v, next[i]))
  );
}
