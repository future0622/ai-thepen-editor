export const vertexShader = `
    #include <common>
    #include <skinning_pars_vertex>

    varying vec2 vUv;
    varying vec3 vNormal;

    void main() {
        vUv = uv;
        vNormal = normalMatrix * normal;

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

    void main() {
        vec4 texColor = texture2D(textureMap, vUv);
        gl_FragColor = texColor;
    }
`.trim(); 
