export const FOLIAGE_TINT_PARS = `
  uniform vec3 uFoliageTint;
  uniform float uFoliageMix;
`;

export const FOLIAGE_TINT_FRAGMENT = `
  #ifdef USE_MAP
    vec4 sampledDiffuseColor = texture2D(map, vMapUv);
    float foliageLight = dot(sampledDiffuseColor.rgb, vec3(0.299, 0.587, 0.114));
    vec3 foliageTinted = uFoliageTint * clamp(0.78 + (foliageLight - 0.3) * 1.3, 0.5, 1.25);
    diffuseColor *= vec4(mix(sampledDiffuseColor.rgb, foliageTinted, uFoliageMix), sampledDiffuseColor.a);
  #endif
`;
