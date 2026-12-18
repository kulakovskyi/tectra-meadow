export const HOMESTEAD_SCALE = { lamp: 0.5, campfire: 1.3, firerocks: 1.9, table: 2.4, basket: 0.55 };
export const FISH_COUNT = 12;
export const FISH_LENGTH = 0.75;
export const FISH_SPACING = 0.95;
export const FISH_RING = [1.1, 1.9, 2.7];
export const GOLDEN_ANGLE = 2.39996;
export const FISH_HUES = [2.7, 2.85, 2.55, 3.0, 2.75];
export const HUE_TURN_GLSL = `
uniform float uHueTurn;
vec3 hueTurn(vec3 color, float angle) {
  const vec3 axis = vec3(0.57735);
  float c = cos(angle);
  return color * c + cross(axis, color) * sin(angle) + axis * dot(axis, color) * (1.0 - c);
}
`;
export const BALLOON_HEIGHT = 9;
export const OWL_HEIGHT = 1.2;
export const LANTERN_LIMIT = 40;
export const LANTERN_HEIGHT = 0.7;
export const FOOTPRINT_LIMIT = 240;
export const FOOTPRINT_LIFE = 90;
export const FOOTPRINT_SIZE = 0.75;
export const FOOTPRINT_STRIDE = 0.7;
