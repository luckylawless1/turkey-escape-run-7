// Keyboard input for Turkey Run 7. Tracks held keys and one-shot presses
// (a press is consumed the frame it is read, so a jump never double-fires).
export function createInput() {
  const held = new Set();
  const pressed = new Set();

  function onKeyDown(e) {
    if (['Space', 'ArrowUp', 'ArrowDown'].includes(e.code)) e.preventDefault();
    if (!e.repeat) pressed.add(e.code);
    held.add(e.code);
  }
  function onKeyUp(e) {
    held.delete(e.code);
  }
  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);

  return {
    isHeld(code) {
      return held.has(code);
    },
    anyHeld(codes) {
      return codes.some((c) => held.has(c));
    },
    wasPressed(code) {
      return pressed.has(code);
    },
    anyPressed(codes) {
      return codes.some((c) => pressed.has(c));
    },
    endFrame() {
      pressed.clear();
    },
  };
}
