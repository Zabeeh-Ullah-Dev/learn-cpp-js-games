export interface WebGLCapabilities {
  supported: boolean;
  isSoftwareGl: boolean;
}

let cachedCaps: WebGLCapabilities | null = null;

/**
 * Single cached WebGL2/WebGL capability probe so mounting multiple 3D canvases
 * never exhausts browser WebGL contexts. Detects software renderers (SwiftShader,
 * llvmpipe, WARP) strictly from the GPU renderer string so rendering cost adapts
 * without changing scene content or logic.
 */
export function detectWebGLCapabilities(): WebGLCapabilities {
  if (cachedCaps) return cachedCaps;
  if (typeof document === 'undefined') {
    return { supported: false, isSoftwareGl: true };
  }
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) {
      cachedCaps = { supported: false, isSoftwareGl: true };
      return cachedCaps;
    }
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) ?? '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    const isSoftwareGl = /SwiftShader|llvmpipe|softpipe|Software|Basic Render|Mesa/i.test(gpu);
    cachedCaps = { supported: true, isSoftwareGl };
    return cachedCaps;
  } catch {
    cachedCaps = { supported: false, isSoftwareGl: true };
    return cachedCaps;
  }
}

export interface CardTiltTransform {
  rotateX: number;
  rotateY: number;
  glowX: number;
  glowY: number;
}

/**
 * Computes restrained 3D perspective tilt angles (in degrees) and radial sheen
 * coordinates (0-100%) from pointer coordinates relative to a card bounding box.
 */
export function computeCardTilt(
  clientX: number,
  clientY: number,
  rect: { left: number; top: number; width: number; height: number },
  maxDeg = 5.5
): CardTiltTransform {
  const safeW = Math.max(1, rect.width);
  const safeH = Math.max(1, rect.height);
  const nx = Math.max(0, Math.min(1, (clientX - rect.left) / safeW));
  const ny = Math.max(0, Math.min(1, (clientY - rect.top) / safeH));
  const rotateY = Number(((nx - 0.5) * 2 * maxDeg).toFixed(2));
  const rotateX = Number((-(ny - 0.5) * 2 * maxDeg).toFixed(2));
  return {
    rotateX,
    rotateY,
    glowX: Math.round(nx * 100),
    glowY: Math.round(ny * 100),
  };
}
