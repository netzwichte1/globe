// Vertex shader
varying vec2 vUv;
varying vec3 vNormal;
varying vec3 vPosition;

void main() {
  vUv = uv;
  vNormal = normalize(normalMatrix * normal);
  vPosition = (modelMatrix * vec4(position, 1.0)).xyz;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}

// Fragment shader
varying vec2 vUv;
varying vec3 vNormal;
varying vec3 vPosition;

uniform sampler2D uDayTexture;
uniform sampler2D uNightTexture;
uniform vec3 uSunDirection;
uniform float uSpecularIntensity;

void main() {
  vec3 dayColor = texture2D(uDayTexture, vUv).rgb;
  vec3 nightColor = texture2D(uNightTexture, vUv).rgb;

  // Day/night blending based on sun direction
  vec3 normal = normalize(vNormal);
  float sunDot = dot(normal, normalize(uSunDirection));

  // Smooth transition at terminator
  float dayFactor = smoothstep(-0.1, 0.2, sunDot);

  vec3 color = mix(nightColor * 0.8, dayColor, dayFactor);

  // Specular highlight on oceans (day side only)
  vec3 viewDir = normalize(cameraPosition - vPosition);
  vec3 reflectDir = reflect(-normalize(uSunDirection), normal);
  float spec = pow(max(dot(viewDir, reflectDir), 0.0), 32.0);
  color += vec3(spec * uSpecularIntensity * dayFactor);

  gl_FragColor = vec4(color, 1.0);
}
