// Vertex shader
varying vec3 vNormal;
varying vec3 vPosition;

void main() {
  vNormal = normalize(normalMatrix * normal);
  vPosition = (modelViewMatrix * vec4(position, 1.0)).xyz;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}

// Fragment shader
varying vec3 vNormal;
varying vec3 vPosition;
uniform vec3 uColor;
uniform float uOpacity;

void main() {
  // Fresnel effect: glow stronger at edges
  vec3 viewDirection = normalize(-vPosition);
  float fresnel = 1.0 - dot(viewDirection, vNormal);
  fresnel = pow(fresnel, 3.0);

  gl_FragColor = vec4(uColor, fresnel * uOpacity);
}
