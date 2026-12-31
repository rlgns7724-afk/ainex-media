"""에이넥스 3D 화면 엔진 (moderngl + EGL, CPU 렌더 llvmpipe). 사용법은 같은 폴더 README.md.
브라우저(Three.js) 없이 같은 기법을 OpenGL로 직접 짰다:
HDR + MSAA, 면 단위 음영(flat), 반구광 + 해 + 그림자맵, 높이 안개, 발광, 파티클(빌보드),
후처리(밝은 부분 bloom 1/4·1/8·1/16, ACES, 따뜻한 번짐, 비네트, 그레인).
기법 참고: ainex-ops-bridge results/2026-12-29-claude-threejs-graphics-12-notes.md
"""
import math, numpy as np, moderngl
W, H = 1080, 1920

def perspective(fovy, aspect, near, far):
    f = 1 / math.tan(math.radians(fovy) / 2)
    return np.array([[f / aspect, 0, 0, 0], [0, f, 0, 0], [0, 0, (far + near) / (near - far), 2 * far * near / (near - far)], [0, 0, -1, 0]], np.float64)

def ortho(l, r, b, t, n, f):
    return np.array([[2 / (r - l), 0, 0, -(r + l) / (r - l)], [0, 2 / (t - b), 0, -(t + b) / (t - b)], [0, 0, -2 / (f - n), -(f + n) / (f - n)], [0, 0, 0, 1]], np.float64)

def look_at(eye, tgt, up=(0, 1, 0)):
    eye = np.array(eye, float); tgt = np.array(tgt, float); up = np.array(up, float)
    z = eye - tgt; z /= np.linalg.norm(z); x = np.cross(up, z); x /= np.linalg.norm(x); y = np.cross(z, x)
    m = np.eye(4); m[0, :3] = x; m[1, :3] = y; m[2, :3] = z; m[:3, 3] = -m[:3, :3] @ eye
    return m

def mat_bytes(m): return np.ascontiguousarray(m.T, dtype='f4').tobytes()

def trs(t=(0, 0, 0), ry=0.0, s=1.0, rx=0.0, rz=0.0):
    s = np.broadcast_to(np.array(s, float), (3,))
    cy, sy = math.cos(ry), math.sin(ry); cx, sx = math.cos(rx), math.sin(rx); cz, sz = math.cos(rz), math.sin(rz)
    Ry = np.array([[cy, 0, sy], [0, 1, 0], [-sy, 0, cy]]); Rx = np.array([[1, 0, 0], [0, cx, -sx], [0, sx, cx]]); Rz = np.array([[cz, -sz, 0], [sz, cz, 0], [0, 0, 1]])
    m = np.eye(4); m[:3, :3] = Ry @ Rx @ Rz @ np.diag(s); m[:3, 3] = t; return m

COMMON = """
uniform vec3 camPos; uniform vec3 fogCol; uniform float fogDen; uniform float fogFall; uniform float fogBase; uniform vec2 fogFar;
vec3 applyFog(vec3 c, vec3 wp){
  float d = length(wp - camPos);
  float hf = exp(-fogFall * max(wp.y - fogBase, 0.0));
  float f = 1.0 - exp(-pow(d * fogDen, 1.6) * hf);
  if (fogFar.y > fogFar.x) f = max(f, smoothstep(fogFar.x, fogFar.y, d));
  return mix(c, fogCol, clamp(f, 0.0, 1.0));
}
float hash12(vec2 p){ vec3 p3 = fract(vec3(p.xyx) * .1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
float vnoise(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(hash12(i),hash12(i+vec2(1,0)),f.x), mix(hash12(i+vec2(0,1)),hash12(i+vec2(1,1)),f.x), f.y); }
"""

MESH_VS = """#version 330
uniform mat4 VP; uniform mat4 M;
in vec3 in_pos; in vec3 in_col; in vec3 in_ex;
out vec3 v_wp; out vec3 v_col; out vec3 v_ex;
void main(){ vec4 wp = M * vec4(in_pos, 1.0); v_wp = wp.xyz; v_col = in_col; v_ex = in_ex; gl_Position = VP * wp; }
"""
MESH_FS = """#version 330
""" + COMMON + """
uniform vec3 sunDir; uniform vec3 sunCol; uniform vec3 skyCol; uniform vec3 gndCol; uniform vec3 tint;
uniform float emiMul; uniform vec3 emiCol; uniform float alpha; uniform float rimAmt;
uniform float lit[8]; uniform vec3 litCol;
uniform sampler2D shadowMap; uniform mat4 SVP; uniform float useShadow;
uniform vec4 darkSeg; uniform vec3 darkPar;  // 땅 위 어두운 띠(화산재 그늘): a.xz -> b.xz, 반지름, 세기, 끝 페이드
in vec3 v_wp; in vec3 v_col; in vec3 v_ex;
out vec4 frag;
float shadowAt(vec3 wp, float ndl){
  if (useShadow < 0.5) return 1.0;
  vec4 s = SVP * vec4(wp, 1.0); vec3 p = s.xyz / s.w * 0.5 + 0.5;
  if (p.x < 0. || p.x > 1. || p.y < 0. || p.y > 1.) return 1.0;
  float bias = 0.0015 + 0.004 * (1.0 - ndl); float sum = 0.0; vec2 ts = 1.0 / vec2(textureSize(shadowMap, 0));
  for (int i = -1; i <= 1; i++) for (int j = -1; j <= 1; j++) sum += (p.z - bias > texture(shadowMap, p.xy + vec2(i, j) * ts).r) ? 0.0 : 1.0;
  return sum / 9.0;
}
void main(){
  vec3 n = normalize(cross(dFdx(v_wp), dFdy(v_wp)));
  vec3 V = normalize(camPos - v_wp);
  if (dot(n, V) < 0.0) n = -n;
  float ndl = max(dot(n, sunDir), 0.0);
  float sh = shadowAt(v_wp, ndl);
  vec3 base = v_col * tint;
  vec3 amb = mix(gndCol, skyCol, n.y * 0.5 + 0.5);
  float dk = 0.0;
  if (darkPar.y > 0.0){
    vec2 a = darkSeg.xy, b = darkSeg.zw, p = v_wp.xz; vec2 ab = b - a; float h = clamp(dot(p - a, ab) / dot(ab, ab), 0.0, 1.0);
    float d = length(p - a - ab * h); float r = darkPar.x * (0.45 + 0.55 * h);
    dk = darkPar.y * smoothstep(r, r * 0.35, d) * smoothstep(1.0, darkPar.z, h);
  }
  vec3 c = base * (amb * (1.0 - 0.55 * dk) + sunCol * ndl * sh * (1.0 - dk));
  float fr = pow(1.0 - max(dot(n, V), 0.0), 3.0);
  c += fr * skyCol * rimAmt;
  int r = int(v_ex.y + 0.5); float L = 0.0;
  if (r >= 0 && r < 8) L = lit[r] * v_ex.z;
  c += emiCol * v_ex.x * emiMul + litCol * L * (0.2 + 3.0 * dot(v_col, vec3(0.3, 0.5, 0.2)));
  c = applyFog(c, v_wp);
  frag = vec4(c, alpha);
}
"""
DEPTH_VS = """#version 330
uniform mat4 VP; uniform mat4 M; in vec3 in_pos;
void main(){ gl_Position = VP * M * vec4(in_pos, 1.0); }
"""
DEPTH_FS = """#version 330
out vec4 frag; void main(){ frag = vec4(1.0); }
"""
SKY_VS = """#version 330
out vec2 uv; void main(){ vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2); uv = p; gl_Position = vec4(p * 2.0 - 1.0, 0.9999, 1.0); }
"""
SKY_FS = """#version 330
uniform mat4 invVP; uniform vec3 zen; uniform vec3 hor; uniform vec3 below; uniform vec3 sunDir; uniform vec3 sunCol; uniform float sunGlow;
in vec2 uv; out vec4 frag;
void main(){
  vec4 a = invVP * vec4(uv * 2.0 - 1.0, -1.0, 1.0); vec4 b = invVP * vec4(uv * 2.0 - 1.0, 1.0, 1.0);
  vec3 d = normalize(b.xyz / b.w - a.xyz / a.w);
  float y = d.y; vec3 c = y > 0.0 ? mix(hor, zen, pow(y, 0.55)) : mix(hor, below, clamp(-y * 6.0, 0.0, 1.0));
  float s = max(dot(d, sunDir), 0.0);
  c += sunCol * (pow(s, 6.0) * 0.35 + pow(s, 64.0) * 1.2 + pow(s, 900.0) * 8.0) * sunGlow;
  frag = vec4(c, 1.0);
}
"""
WATER_FS = """#version 330
""" + COMMON + """
uniform vec3 sunDir; uniform vec3 sunCol; uniform vec3 zen; uniform vec3 hor; uniform float time;
uniform vec4 darkSeg; uniform vec3 darkPar;
in vec3 v_wp; in vec3 v_col; in vec3 v_ex;
out vec4 frag;
void main(){
  vec2 p = v_wp.xz * 3.0;
  float e = 0.05;
  float h0 = vnoise(p + time * 0.35) + 0.5 * vnoise(p * 2.3 - time * 0.5);
  float hx = vnoise(p + vec2(e, 0) + time * 0.35) + 0.5 * vnoise((p + vec2(e, 0)) * 2.3 - time * 0.5);
  float hz = vnoise(p + vec2(0, e) + time * 0.35) + 0.5 * vnoise((p + vec2(0, e)) * 2.3 - time * 0.5);
  vec3 n = normalize(vec3(-(hx - h0) / e * 0.06, 1.0, -(hz - h0) / e * 0.06));
  vec3 V = normalize(camPos - v_wp);
  float fr = 0.02 + 0.98 * pow(1.0 - max(dot(n, V), 0.0), 5.0);
  vec3 R = reflect(-V, n); vec3 sky = mix(hor, zen, pow(max(R.y, 0.0), 0.55));
  vec3 c = mix(v_col, sky, fr);
  vec3 Hh = normalize(sunDir + V); c += sunCol * pow(max(dot(n, Hh), 0.0), 300.0) * 3.0;
  c += sunCol * pow(max(dot(n, Hh), 0.0), 40.0) * 0.12;
  float dk = 0.0;
  if (darkPar.y > 0.0){
    vec2 a = darkSeg.xy, b = darkSeg.zw, q = v_wp.xz; vec2 ab = b - a; float h = clamp(dot(q - a, ab) / dot(ab, ab), 0.0, 1.0);
    float d = length(q - a - ab * h); float r = darkPar.x * (0.45 + 0.55 * h);
    dk = darkPar.y * smoothstep(r, r * 0.35, d) * smoothstep(1.0, darkPar.z, h);
  }
  c *= (1.0 - 0.6 * dk);
  frag = vec4(applyFog(c, v_wp), 1.0);
}
"""
PART_VS = """#version 330
uniform mat4 VP; uniform vec3 camRight; uniform vec3 camUp;
in vec2 in_corner; in vec3 ipos; in float isize; in vec4 icol; in float iseed;
out vec2 v_uv; out vec4 v_col; out vec3 v_wp; out float v_seed;
void main(){ vec3 wp = ipos + (camRight * in_corner.x + camUp * in_corner.y) * isize; v_uv = in_corner; v_col = icol; v_wp = wp; v_seed = iseed; gl_Position = VP * vec4(wp, 1.0); }
"""
PART_FS = """#version 330
""" + COMMON + """
uniform vec3 sunCol; uniform vec3 litTop; uniform float soft; uniform float fogMul; uniform float additive;
in vec2 v_uv; in vec4 v_col; in vec3 v_wp; in float v_seed;
out vec4 frag;
void main(){
  float r = length(v_uv);
  float lump = vnoise(v_uv * 2.2 + v_seed * 17.0) * 0.45 + vnoise(v_uv * 5.0 + v_seed * 31.0) * 0.2;
  float a = smoothstep(1.0, soft, r + lump * (1.0 - soft) * 0.9);
  if (a < 0.003) discard;
  vec3 c = v_col.rgb;
  if (additive < 0.5){
    float top = clamp(v_uv.y * 0.5 + 0.5, 0.0, 1.0);
    c = c * (0.75 + 0.5 * top) + litTop * pow(top, 2.0) * 0.6;
    c = mix(c, applyFog(c, v_wp), fogMul);
  }
  frag = vec4(c, a * v_col.a);
}
"""
FSQ_VS = """#version 330
out vec2 uv; void main(){ vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2); uv = p; gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0); }
"""
BRIGHT_FS = """#version 330
uniform sampler2D src; uniform float thresh; uniform vec2 texel; in vec2 uv; out vec4 frag;
void main(){
  vec3 c = vec3(0);
  for (int i = 0; i < 4; i++){ vec2 o = vec2(i & 1, i >> 1) - 0.5; c += texture(src, uv + o * texel * 2.0).rgb; }
  c *= 0.25; float l = max(max(c.r, c.g), c.b);
  frag = vec4(c * max(l - thresh, 0.0) / max(l, 1e-4), 1.0);
}
"""
BLUR_FS = """#version 330
uniform sampler2D src; uniform vec2 dir; in vec2 uv; out vec4 frag;
void main(){
  float w[5] = float[](0.227027, 0.1945946, 0.1216216, 0.054054, 0.016216);
  vec3 c = texture(src, uv).rgb * w[0];
  for (int i = 1; i < 5; i++){ c += texture(src, uv + dir * float(i) * 1.5).rgb * w[i]; c += texture(src, uv - dir * float(i) * 1.5).rgb * w[i]; }
  frag = vec4(c, 1.0);
}
"""
FINAL_FS = """#version 330
uniform sampler2D hdr; uniform sampler2D b1; uniform sampler2D b2; uniform sampler2D b3;
uniform float bloomAmt; uniform float expo; uniform float seed; uniform float vig; uniform float grain; uniform vec3 halo; uniform float sat;
uniform vec3 liftCol; uniform vec3 gainCol; uniform float flash; uniform vec3 flashCol;
in vec2 uv; out vec4 frag;
vec3 aces(vec3 x){ return clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0); }
float h12(vec2 p){ vec3 p3 = fract(vec3(p.xyx) * .1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
void main(){
  vec3 c = texture(hdr, uv).rgb;
  vec3 bl = texture(b1, uv).rgb * 0.5 + texture(b2, uv).rgb * 0.8 + texture(b3, uv).rgb * 1.1;
  c += bl * bloomAmt * halo;
  c = aces(c * expo);
  c = pow(c, vec3(1.0 / 2.2));
  float l = dot(c, vec3(0.299, 0.587, 0.114));
  c = l + (c - l) * sat;
  c = c + (1.0 - l) * (1.0 - l) * liftCol + l * l * gainCol;
  vec2 p = (uv - vec2(0.5, 0.552)) * vec2(1080.0, 1920.0);
  float r = length(p); c *= 1.0 - vig * smoothstep(300.0, 1250.0, r);
  c += (h12(uv * vec2(1080.0, 1920.0) * 0.5 + seed * 13.1) - 0.5) * grain;
  c = mix(c, flashCol, flash);
  frag = vec4(clamp(c, 0.0, 1.0), 1.0);
}
"""

class Mesh:
    def __init__(self, gl, pos, col, ex=None, idx=None):
        self.gl = gl; n = len(pos)
        if ex is None: ex = np.tile(np.array([0, -1, 0], 'f4'), (n, 1))
        data = np.hstack([np.asarray(pos, 'f4'), np.asarray(col, 'f4'), np.asarray(ex, 'f4')]).astype('f4')
        self.vbo = gl.ctx.buffer(data.tobytes())
        self.ibo = gl.ctx.buffer(np.asarray(idx, 'i4').tobytes()) if idx is not None else None
        fmt = [(self.vbo, '3f 3f 3f', 'in_pos', 'in_col', 'in_ex')]
        self.vao = gl.ctx.vertex_array(gl.p_mesh, fmt, self.ibo)
        self.vao_d = gl.ctx.vertex_array(gl.p_depth, [(self.vbo, '3f 24x', 'in_pos')], self.ibo)
        self.vao_w = gl.ctx.vertex_array(gl.p_water, fmt, self.ibo)

def setu(p, name, v):
    if name not in p: return
    u = p[name]
    if isinstance(v, np.ndarray) and v.shape == (4, 4): u.write(mat_bytes(v))
    else: u.value = v

class GL:
    def __init__(self, w=W, h=H, samples=4, shadow=2048):
        self.w, self.h = w, h
        self.ctx = ctx = moderngl.create_standalone_context(backend='egl')
        self.p_mesh = ctx.program(vertex_shader=MESH_VS, fragment_shader=MESH_FS)
        self.p_depth = ctx.program(vertex_shader=DEPTH_VS, fragment_shader=DEPTH_FS)
        self.p_water = ctx.program(vertex_shader=MESH_VS, fragment_shader=WATER_FS)
        self.p_sky = ctx.program(vertex_shader=SKY_VS, fragment_shader=SKY_FS)
        self.p_part = ctx.program(vertex_shader=PART_VS, fragment_shader=PART_FS)
        self.p_bright = ctx.program(vertex_shader=FSQ_VS, fragment_shader=BRIGHT_FS)
        self.p_blur = ctx.program(vertex_shader=FSQ_VS, fragment_shader=BLUR_FS)
        self.p_final = ctx.program(vertex_shader=FSQ_VS, fragment_shader=FINAL_FS)
        self.empty = ctx.vertex_array(self.p_sky, [])
        self.vao_bright = ctx.vertex_array(self.p_bright, []); self.vao_blur = ctx.vertex_array(self.p_blur, []); self.vao_final = ctx.vertex_array(self.p_final, [])
        self.msaa = ctx.framebuffer(color_attachments=[ctx.renderbuffer((w, h), 4, samples=samples, dtype='f2')], depth_attachment=ctx.depth_renderbuffer((w, h), samples=samples))
        self.hdr_t = ctx.texture((w, h), 4, dtype='f2'); self.hdr_t.filter = (moderngl.LINEAR, moderngl.LINEAR); self.hdr_t.repeat_x = self.hdr_t.repeat_y = False
        self.hdr = ctx.framebuffer(color_attachments=[self.hdr_t])
        self.lv = []
        for d in (4, 8, 16):
            ts = []
            for _ in range(2):
                t = ctx.texture((w // d, h // d), 4, dtype='f2'); t.filter = (moderngl.LINEAR, moderngl.LINEAR); t.repeat_x = t.repeat_y = False; ts.append((t, ctx.framebuffer(color_attachments=[t])))
            self.lv.append(ts)
        self.out_t = ctx.texture((w, h), 3); self.out = ctx.framebuffer(color_attachments=[self.out_t])
        self.sm_t = ctx.depth_texture((shadow, shadow)); self.sm_t.compare_func = ''; self.sm_t.filter = (moderngl.NEAREST, moderngl.NEAREST)
        self.sm = ctx.framebuffer(depth_attachment=self.sm_t); self.SVP = np.eye(4); self.use_shadow = 0.0
        quad = np.array([-1, -1, 1, -1, -1, 1, 1, 1], 'f4'); self.quad = ctx.buffer(quad.tobytes())
        self.U = dict(fogCol=(0.6, 0.6, 0.6), fogDen=0.0, fogFall=0.0, fogBase=0.0, sunDir=(0, 1, 0), sunCol=(1, 1, 1), skyCol=(0.4, 0.45, 0.5), gndCol=(0.2, 0.2, 0.2),
                      tint=(1, 1, 1), emiMul=1.0, emiCol=(1, 1, 1), alpha=1.0, rimAmt=0.15, litCol=(1, 0.8, 0.4), darkSeg=(0, 0, 1, 0), darkPar=(1, 0, 0.8), time=0.0, fogFar=(0.0, 0.0))
        self.lit = [0.0] * 8

    def camera(self, eye, tgt, fov=40, near=0.05, far=400, up=(0, 1, 0), shift=0.0):
        self.eye = np.array(eye, float); self.V = look_at(eye, tgt, up); self.P = perspective(fov, self.w / self.h, near, far); self.P[1, 2] = -shift; self.VP = self.P @ self.V
        self.right = self.V[0, :3].copy(); self.up = self.V[1, :3].copy()

    def project(self, p):
        v = self.VP @ np.array([p[0], p[1], p[2], 1.0]); 
        if v[3] <= 0: return None
        n = v[:3] / v[3]; return ((n[0] * 0.5 + 0.5) * self.w, (1 - (n[1] * 0.5 + 0.5)) * self.h, n[2])

    def _common(self, p, M=None):
        for k, v in self.U.items(): setu(p, k, v)
        setu(p, 'camPos', tuple(self.eye)); setu(p, 'VP', self.VP); setu(p, 'M', M if M is not None else np.eye(4))

    def shadow_pass(self, items, center, radius, sun_dir, depth=60):
        sd = np.array(sun_dir, float); sd /= np.linalg.norm(sd); c = np.array(center, float)
        V = look_at(c + sd * depth * 0.5, c, (0, 1, 0) if abs(sd[1]) < 0.99 else (0, 0, 1)); P = ortho(-radius, radius, -radius, radius, 0.1, depth)
        self.SVP = P @ V; self.sm.use(); self.sm.clear(depth=1.0); self.ctx.enable(moderngl.DEPTH_TEST); self.ctx.disable(moderngl.CULL_FACE)
        setu(self.p_depth, 'VP', self.SVP)
        for mesh, M in items: setu(self.p_depth, 'M', M if M is not None else np.eye(4)); mesh.vao_d.render()
        self.use_shadow = 1.0

    def begin(self, sky=None):
        self.msaa.use(); self.msaa.clear(0, 0, 0, 1, depth=1.0); ctx = self.ctx
        if sky:
            ctx.disable(moderngl.DEPTH_TEST); p = self.p_sky
            setu(p, 'invVP', np.linalg.inv(self.VP))
            for k in ('zen', 'hor', 'below', 'sunDir', 'sunCol', 'sunGlow'): setu(p, k, sky[k])
            self.empty.render(moderngl.TRIANGLES, vertices=3)
        ctx.enable(moderngl.DEPTH_TEST); ctx.disable(moderngl.BLEND)

    def draw(self, mesh, M=None, **over):
        p = self.p_mesh; self._common(p, M)
        for k, v in over.items(): setu(p, k, v)
        setu(p, 'lit', tuple(over.get('lit', self.lit))); setu(p, 'SVP', self.SVP); setu(p, 'useShadow', over.get('useShadow', self.use_shadow))
        self.sm_t.use(location=0); setu(p, 'shadowMap', 0)
        if over.get('alpha', 1.0) < 1.0:
            self.ctx.enable(moderngl.BLEND); self.ctx.blend_func = moderngl.SRC_ALPHA, moderngl.ONE_MINUS_SRC_ALPHA; self.ctx.depth_mask = False
            mesh.vao.render(); self.ctx.depth_mask = True; self.ctx.disable(moderngl.BLEND)
        else: mesh.vao.render()

    def draw_water(self, mesh, zen, hor):
        p = self.p_water; self._common(p); setu(p, 'zen', zen); setu(p, 'hor', hor); mesh.vao_w.render()

    def particles(self, pos, size, col, seed=None, additive=False, soft=0.25, fogMul=1.0, litTop=(0, 0, 0), sort=True):
        n = len(pos)
        if n == 0: return
        pos = np.asarray(pos, 'f4'); size = np.asarray(size, 'f4').reshape(-1, 1); col = np.asarray(col, 'f4').reshape(n, 4)
        seed = np.arange(n, dtype='f4').reshape(-1, 1) * 0.137 if seed is None else np.asarray(seed, 'f4').reshape(-1, 1)
        if sort and not additive:
            d = ((pos - self.eye.astype('f4')) ** 2).sum(1); o = np.argsort(-d); pos, size, col, seed = pos[o], size[o], col[o], seed[o]
        inst = self.ctx.buffer(np.hstack([pos, size, col, seed]).astype('f4').tobytes())
        p = self.p_part; self._common(p); setu(p, 'camRight', tuple(self.right)); setu(p, 'camUp', tuple(self.up))
        setu(p, 'soft', soft); setu(p, 'fogMul', fogMul); setu(p, 'litTop', litTop); setu(p, 'additive', 1.0 if additive else 0.0)
        vao = self.ctx.vertex_array(p, [(self.quad, '2f', 'in_corner'), (inst, '3f 1f 4f 1f/i', 'ipos', 'isize', 'icol', 'iseed')])
        self.ctx.enable(moderngl.BLEND); self.ctx.depth_mask = False
        self.ctx.blend_func = (moderngl.SRC_ALPHA, moderngl.ONE) if additive else (moderngl.SRC_ALPHA, moderngl.ONE_MINUS_SRC_ALPHA)
        vao.render(moderngl.TRIANGLE_STRIP, instances=n)
        self.ctx.depth_mask = True; self.ctx.disable(moderngl.BLEND); vao.release(); inst.release()

    def finish(self, frame=0, bloom=0.6, thresh=1.0, expo=1.0, vig=0.5, grain=0.035, halo=(1.0, 0.85, 0.7), sat=1.1,
               lift=(-0.02, 0.004, 0.03), gain=(0.025, 0.006, -0.03), flash=0.0, flashCol=(0.95, 0.925, 0.88)):
        ctx = self.ctx; ctx.disable(moderngl.DEPTH_TEST); ctx.disable(moderngl.BLEND)
        ctx.copy_framebuffer(self.hdr, self.msaa)
        (a4, f4), (b4, g4) = self.lv[0]
        f4.use(); self.hdr_t.use(0); setu(self.p_bright, 'src', 0); setu(self.p_bright, 'thresh', thresh); setu(self.p_bright, 'texel', (1 / self.w, 1 / self.h)); self.vao_bright.render(moderngl.TRIANGLES, vertices=3)
        prev = a4
        for li, ((ta, fa), (tb, fb)) in enumerate(self.lv):
            if li > 0:
                fa.use(); prev.use(0); setu(self.p_blur, 'src', 0); setu(self.p_blur, 'dir', (0, 0)); self.vao_blur.render(moderngl.TRIANGLES, vertices=3)
            for _ in range(2 if li == 0 else 1):
                fb.use(); ta.use(0); setu(self.p_blur, 'src', 0); setu(self.p_blur, 'dir', (1 / ta.width, 0)); self.vao_blur.render(moderngl.TRIANGLES, vertices=3)
                fa.use(); tb.use(0); setu(self.p_blur, 'dir', (0, 1 / ta.height)); self.vao_blur.render(moderngl.TRIANGLES, vertices=3)
            prev = ta
        self.out.use(); p = self.p_final
        self.hdr_t.use(0); self.lv[0][0][0].use(1); self.lv[1][0][0].use(2); self.lv[2][0][0].use(3)
        for k, v in dict(hdr=0, b1=1, b2=2, b3=3, bloomAmt=bloom, expo=expo, seed=float(frame % 97), vig=vig, grain=grain, halo=halo, sat=sat, liftCol=lift, gainCol=gain, flash=flash, flashCol=flashCol).items(): setu(p, k, v)
        self.vao_final.render(moderngl.TRIANGLES, vertices=3)
        a = np.frombuffer(self.out.read(components=3, alignment=1), np.uint8).reshape(self.h, self.w, 3)
        return a[::-1].copy()

# ---------- 도형 만들기 ----------
def grid_mesh(gl, xs, zs, Y, C, EX=None):
    nz, nx = Y.shape; X, Z = np.meshgrid(xs, zs)
    pos = np.stack([X, Y, Z], -1).reshape(-1, 3); col = C.reshape(-1, 3); ex = None if EX is None else EX.reshape(-1, 3)
    i = np.arange(nz * nx).reshape(nz, nx); a = i[:-1, :-1]; b = i[:-1, 1:]; c = i[1:, :-1]; d = i[1:, 1:]
    idx = np.stack([a, c, b, b, c, d], -1).reshape(-1)
    return Mesh(gl, pos, col, ex, idx)

def box_geo(cx, cy, cz, sx, sy, sz, col, ex=(0, -1, 0)):
    v = np.array([[x, y, z] for x in (-.5, .5) for y in (0, 1) for z in (-.5, .5)], float) * [sx, sy, sz] + [cx, cy, cz]
    f = [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (1, 5, 7, 3), (0, 2, 6, 4)]
    idx = [];
    for a, b, c, d in f: idx += [a, b, c, a, c, d]
    return v, np.tile(col, (8, 1)), np.tile(ex, (8, 1)), np.array(idx)

def merge(parts):
    P, C, E, I = [], [], [], []; off = 0
    for v, c, e, i in parts: P.append(v); C.append(c); E.append(e); I.append(np.asarray(i) + off); off += len(v)
    return np.vstack(P), np.vstack(C), np.vstack(E), np.concatenate(I)

def icosphere(sub=3):
    t = (1 + 5 ** .5) / 2
    v = [(-1, t, 0), (1, t, 0), (-1, -t, 0), (1, -t, 0), (0, -1, t), (0, 1, t), (0, -1, -t), (0, 1, -t), (t, 0, -1), (t, 0, 1), (-t, 0, -1), (-t, 0, 1)]
    f = [(0, 11, 5), (0, 5, 1), (0, 1, 7), (0, 7, 10), (0, 10, 11), (1, 5, 9), (5, 11, 4), (11, 10, 2), (10, 7, 6), (7, 1, 8), (3, 9, 4), (3, 4, 2), (3, 2, 6), (3, 6, 8), (3, 8, 9), (4, 9, 5), (2, 4, 11), (6, 2, 10), (8, 6, 7), (9, 8, 1)]
    v = [np.array(p, float) / np.linalg.norm(p) for p in v]
    for _ in range(sub):
        cache = {}; nf = []
        def mid(a, b):
            k = (min(a, b), max(a, b))
            if k not in cache: m = v[a] + v[b]; v.append(m / np.linalg.norm(m)); cache[k] = len(v) - 1
            return cache[k]
        for a, b, c in f:
            ab, bc, ca = mid(a, b), mid(b, c), mid(c, a); nf += [(a, ab, ca), (b, bc, ab), (c, ca, bc), (ab, bc, ca)]
        f = nf
    return np.array(v), np.array(f).reshape(-1)

def lathe(prof, seg=32, col=(1, 1, 1), ex=(0, -1, 0)):
    """prof: [(r,y),...] 아래에서 위로. y축 회전체."""
    prof = np.asarray(prof, float); n = len(prof); a = np.linspace(0, 2 * np.pi, seg + 1)[:-1]
    v = np.array([[r * math.cos(t), y, r * math.sin(t)] for r, y in prof for t in a])
    idx = []
    for i in range(n - 1):
        for j in range(seg):
            p0 = i * seg + j; p1 = i * seg + (j + 1) % seg; q0 = p0 + seg; q1 = p1 + seg; idx += [p0, q0, p1, p1, q0, q1]
    return v, np.tile(col, (len(v), 1)), np.tile(ex, (len(v), 1)), np.array(idx)

def vnoise3(p, seed=0):
    """numpy 3D 값 노이즈 (N,3) -> (N,)"""
    def h(i):
        x = (i[:, 0] * 73856093) ^ (i[:, 1] * 19349663) ^ (i[:, 2] * 83492791) ^ (seed * 2654435761 & 0xffffffff)
        x = (x ^ (x >> 13)) * 1274126177; x = x ^ (x >> 16); return (x & 0xffff) / 65535.0
    fl = np.floor(p).astype(np.int64); f = p - fl; f = f * f * (3 - 2 * f); out = 0
    for dx in (0, 1):
        for dy in (0, 1):
            for dz in (0, 1):
                w = (f[:, 0] if dx else 1 - f[:, 0]) * (f[:, 1] if dy else 1 - f[:, 1]) * (f[:, 2] if dz else 1 - f[:, 2])
                out = out + w * h(fl + np.array([dx, dy, dz]))
    return out

def vnoise2(x, z, seed=0):
    p = np.stack([x.ravel(), z.ravel(), np.full(x.size, 0.5)], -1); return vnoise3(p, seed).reshape(x.shape)

def fbm2(x, z, oct=5, seed=0, ridged=False):
    s = 0; a = 0.5; f = 1.0; tot = 0
    for o in range(oct):
        n = vnoise2(x * f, z * f, seed + o)
        if ridged: n = 1 - abs(n * 2 - 1); n = n * n
        s = s + a * n; tot += a; a *= 0.5; f *= 2.03
    return s / tot

TEX_VS = """#version 330
uniform mat4 VP; uniform mat4 M;
in vec3 in_pos; in vec2 in_uv; out vec3 v_wp; out vec2 v_uv;
void main(){ vec4 wp = M * vec4(in_pos, 1.0); v_wp = wp.xyz; v_uv = in_uv; gl_Position = VP * wp; }
"""
TEX_FS = """#version 330
""" + COMMON + """
uniform sampler2D tex; uniform vec3 sunDir; uniform vec3 sunCol; uniform vec3 skyCol; uniform vec3 gndCol; uniform float emiMul; uniform float alpha;
in vec3 v_wp; in vec2 v_uv; out vec4 frag;
void main(){
  vec4 tc = texture(tex, v_uv); vec3 base = pow(tc.rgb, vec3(2.2));
  vec3 n = normalize(cross(dFdx(v_wp), dFdy(v_wp))); vec3 V = normalize(camPos - v_wp); if (dot(n, V) < 0.0) n = -n;
  vec3 c = base * (mix(gndCol, skyCol, n.y * 0.5 + 0.5) + sunCol * max(dot(n, sunDir), 0.0)) + base * emiMul;
  frag = vec4(applyFog(c, v_wp), tc.a * alpha);
}
"""

class TexQuad:
    """가운데 기준 w×h 평면(xy) + PIL 그림 텍스처."""
    def __init__(self, gl, img, w, h):
        self.gl = gl; ctx = gl.ctx
        if not hasattr(gl, 'p_tex'): gl.p_tex = ctx.program(vertex_shader=TEX_VS, fragment_shader=TEX_FS)
        im = img.convert('RGBA').transpose(0 if False else 1)  # 위아래 뒤집기(FLIP_TOP_BOTTOM=1)
        self.tex = ctx.texture(im.size, 4, im.tobytes()); self.tex.build_mipmaps(); self.tex.filter = (moderngl.LINEAR_MIPMAP_LINEAR, moderngl.LINEAR); self.tex.anisotropy = 8.0
        d = np.array([[-w / 2, -h / 2, 0, 0, 0], [w / 2, -h / 2, 0, 1, 0], [-w / 2, h / 2, 0, 0, 1], [w / 2, h / 2, 0, 1, 1]], 'f4')
        self.vbo = ctx.buffer(d.tobytes()); self.vao = ctx.vertex_array(gl.p_tex, [(self.vbo, '3f 2f', 'in_pos', 'in_uv')])
    def draw(self, M, emi=0.0, alpha=1.0):
        gl = self.gl; p = gl.p_tex; gl._common(p, M); setu(p, 'emiMul', emi); setu(p, 'alpha', alpha); self.tex.use(1); setu(p, 'tex', 1)
        gl.ctx.enable(moderngl.BLEND); gl.ctx.blend_func = moderngl.SRC_ALPHA, moderngl.ONE_MINUS_SRC_ALPHA
        self.vao.render(moderngl.TRIANGLE_STRIP); gl.ctx.disable(moderngl.BLEND)
