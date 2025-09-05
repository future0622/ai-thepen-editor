export const vertexShader = `
    #include <common>
    #include <skinning_pars_vertex>

    varying vec2 vUv;
    varying vec3 vNormal;

    void main() {
        vUv = uv;
        vNormal = normal;

        #include <skinbase_vertex>
        #include <begin_vertex>
        #include <skinning_vertex>
        #include <project_vertex>
    }
`.trim();

export const fragmentShader = `
    #define texture2D texture
    uniform sampler2D textureMap;
    varying vec2 vUv;
    varying vec3 vNormal;

    void main() {
        vec4 texColor = texture2D(textureMap, vUv);

        vec3 normal = normalize(vNormal);
        vec3 lightVec = normalize(vec3(-1.0f, 1.0f, -1.0f));
        float halfLambert = 0.5f * dot(normal, lightVec) + 0.5f;

        float light = pow(halfLambert, 0.7f);

        gl_FragColor = vec4(texColor.xyz * light, texColor.w);
    }
`.trim();
