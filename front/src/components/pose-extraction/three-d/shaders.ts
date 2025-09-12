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
        float GAMMA = 0.75f;

        vec4 texColor = texture2D(textureMap, vUv);
        texColor.xyz = pow(texColor.xyz, vec3(GAMMA));

        vec3 normal = normalize(vNormal);
        vec3 lightVec = normalize(vec3(-1.0f, 1.0f, -1.0f));
        float halfLambert = 0.5f * dot(normal, lightVec) + 0.5f;

        float light = mix(halfLambert, 1.0f, 0.05f);

        vec3 color = texColor.xyz * light;
        color = pow(color, vec3(1.0f / GAMMA));

        gl_FragColor = vec4(color, texColor.w);
    }
`.trim();
