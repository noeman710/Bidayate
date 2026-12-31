import { Color, RepeatWrapping, ShaderMaterial, SRGBColorSpace, Texture, TextureLoader } from "three";
import { globe } from "@/lib/motion";

const vertex = /* glsl */ `
  varying vec2 spot;
  varying vec3 normalToEye;
  varying vec3 toEye;
  void main() {
    spot = uv;
    vec4 seen = modelViewMatrix * vec4(position, 1.0);
    normalToEye = normalize(normalMatrix * normal);
    toEye = normalize(-seen.xyz);
    gl_Position = projectionMatrix * seen;
  }
`;

/** Full daylight everywhere: a soft light from the upper left, drifting clouds, and haze that brightens the rim. */
const fragment = /* glsl */ `
  uniform sampler2D earth;
  uniform sampler2D clouds;
  uniform vec3 haze;
  uniform float cover;
  uniform float shade;
  uniform float rim;
  uniform float drift;
  varying vec2 spot;
  varying vec3 normalToEye;
  varying vec3 toEye;
  void main() {
    vec3 n = normalize(normalToEye);
    vec3 sun = normalize(vec3(-0.45, 0.55, 0.75));
    vec2 sky = vec2(spot.x + drift, spot.y);
    vec3 color = texture2D(earth, spot).rgb;
    // The clouds drop a faint shadow away from the light.
    color *= 1.0 - 0.28 * cover * texture2D(clouds, sky + vec2(-0.0025, 0.0025)).r;
    color = mix(color, vec3(1.0), cover * texture2D(clouds, sky).r);
    color *= mix(1.0 - shade, 1.0, smoothstep(-0.4, 0.8, dot(n, sun)));
    float edge = 1.0 - max(dot(n, normalize(toEye)), 0.0);
    color = mix(color, haze, rim * pow(edge, 2.6));
    gl_FragColor = vec4(color, 1.0);
    #include <colorspace_fragment>
  }
`;

/** A satellite Earth for light pages. Nothing is requested until `load` runs; it resolves once both images can be drawn. */
export function createEarth(haze: string) {
  const { images, clouds, shade, rim, sharpness } = globe.earth;
  const uniforms = {
    earth: { value: new Texture() },
    clouds: { value: new Texture() },
    haze: { value: new Color(haze) },
    cover: { value: clouds.cover },
    shade: { value: shade },
    rim: { value: rim },
    drift: { value: 0 },
  };
  return {
    material: new ShaderMaterial({ vertexShader: vertex, fragmentShader: fragment, uniforms }),
    async load() {
      const loader = new TextureLoader();
      const [earth, sky] = await Promise.all([loader.loadAsync(images.earth), loader.loadAsync(images.clouds)]);
      for (const texture of [earth, sky]) texture.anisotropy = sharpness;
      earth.colorSpace = SRGBColorSpace;
      // The clouds wrap around as they drift.
      sky.wrapS = RepeatWrapping;
      uniforms.earth.value = earth;
      uniforms.clouds.value = sky;
    },
    /** Moves the clouds. One full lap is 1. */
    drift(share: number) {
      uniforms.drift.value = share % 1;
    },
    dispose() {
      uniforms.earth.value.dispose();
      uniforms.clouds.value.dispose();
    },
  };
}
