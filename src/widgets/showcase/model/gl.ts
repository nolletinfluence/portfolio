export interface Program {
  readonly handle: WebGLProgram;
  readonly at: (name: string) => WebGLUniformLocation | null;
}

export interface Texture {
  readonly handle: WebGLTexture;
  readonly ratio: number;
}

function compile(gl: WebGL2RenderingContext, type: number, source: string): WebGLShader {
  const shader = gl.createShader(type);
  if (!shader) throw new Error("gl: cannot create a shader");
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader) ?? "gl: compile");
  return shader;
}

export function createProgram(gl: WebGL2RenderingContext, vertex: string, fragment: string): Program {
  const handle = gl.createProgram();
  gl.attachShader(handle, compile(gl, gl.VERTEX_SHADER, vertex));
  gl.attachShader(handle, compile(gl, gl.FRAGMENT_SHADER, fragment));
  gl.linkProgram(handle);
  if (!gl.getProgramParameter(handle, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(handle) ?? "gl: link");
  const cache = new Map<string, WebGLUniformLocation | null>();
  return {
    handle,
    at: (name) => {
      if (!cache.has(name)) cache.set(name, gl.getUniformLocation(handle, name));
      return cache.get(name) ?? null;
    },
  };
}

export function createTexture(gl: WebGL2RenderingContext, upload: () => void): WebGLTexture {
  const handle = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, handle);
  upload();
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.generateMipmap(gl.TEXTURE_2D);
  const aniso = gl.getExtension("EXT_texture_filter_anisotropic");
  if (aniso) gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, 8);
  return handle;
}

export function dataTexture(
  gl: WebGL2RenderingContext,
  unit: number,
  [width, height]: readonly [number, number],
  data: Float32Array | Uint8Array,
): WebGLTexture {
  const handle = gl.createTexture();
  gl.activeTexture(gl.TEXTURE0 + unit);
  gl.bindTexture(gl.TEXTURE_2D, handle);
  if (data instanceof Float32Array)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, width, height, 0, gl.RGBA, gl.FLOAT, data);
  else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, width, height, 0, gl.RGBA, gl.UNSIGNED_BYTE, data);
  for (const side of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, side, gl.NEAREST);
  for (const side of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, side, gl.CLAMP_TO_EDGE);
  return handle;
}

const LOAD_TIMEOUT_MS = 12000;

export const CONTEXT: WebGLContextAttributes = {
  antialias: true,
  alpha: true,
  premultipliedAlpha: true,
  powerPreference: "high-performance",
};

const premultiplied = (source: ImageBitmapSource) => createImageBitmap(source, { premultiplyAlpha: "premultiply" });

async function download(src: string): Promise<Blob> {
  const response = await fetch(src, { signal: AbortSignal.timeout(LOAD_TIMEOUT_MS) });
  if (!response.ok) throw new Error(`showcase: ${src} ${response.status}`);
  return response.blob();
}

export async function loadBitmap(src: string): Promise<ImageBitmap> {
  return premultiplied(await download(src).catch(() => download(src)));
}

export async function elementBitmap(image: HTMLImageElement): Promise<ImageBitmap> {
  const late = new Promise<never>((_, reject) => {
    setTimeout(() => reject(new Error(`showcase: ${image.src} timed out`)), LOAD_TIMEOUT_MS);
  });
  await Promise.race([image.decode(), late]);
  return premultiplied(image);
}

export function imageTexture(gl: WebGL2RenderingContext, image: ImageBitmap | HTMLCanvasElement): Texture {
  gl.activeTexture(gl.TEXTURE0);
  const raw = image instanceof HTMLCanvasElement;
  const handle = createTexture(gl, () => {
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, raw);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
  });
  return { handle, ratio: image.width / image.height };
}
