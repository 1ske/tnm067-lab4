#include "utils/structs.glsl"

uniform sampler2D inport;
uniform ImageParameters inportParameters;
uniform ImageParameters outportParameters;

float passThrough(vec2 coord){
    return texture(inport, coord).x;
}

float magnitude( vec2 coord ){
    //TASK 1: find the magnitude of the vectorfield at the position coords
    // Equation (2): |V| = sqrt(v_x^2 + v_y^2)
    // We assume the vector field is stored in the RG channels (x: .x, y: .y)
    vec2 V = texture(inport, coord).xy;
    return length(V);
    }

float divergence(vec2 coord){
    //TASK 2: find the divergence of the vectorfield at the position coords
    // pixelSize is the reciprocal of the texture dimensions (1/width, 1/height)
    vec2 pixelSize = inportParameters.reciprocalDimensions;
    
    // Sample vector at neighboring positions for central differences
    float vx_plus  = texture(inport, coord + vec2(pixelSize.x, 0.0)).x;
    float vx_minus = texture(inport, coord - vec2(pixelSize.x, 0.0)).x;
    float vy_plus  = texture(inport, coord + vec2(0.0, pixelSize.y)).y;
    float vy_minus = texture(inport, coord - vec2(0.0, pixelSize.y)).y;

    float dVx_dx = (vx_plus - vx_minus) / (2.0 * pixelSize.x);
    float dVy_dy = (vy_plus - vy_minus) / (2.0 * pixelSize.y);

    return dVx_dx + dVy_dy;
}

float rotation(vec2 coord){
    //TASK 3: find the curl of the vectorfield at the position coords
    vec2 pixelSize = inportParameters.reciprocalDimensions;

    // Central differences for partial derivatives
    float vy_plus  = texture(inport, coord + vec2(pixelSize.x, 0.0)).y;
    float vy_minus = texture(inport, coord - vec2(pixelSize.x, 0.0)).y;
    float dVy_dx = (vy_plus - vy_minus) / (2.0 * pixelSize.x);

    float vx_plus  = texture(inport, coord + vec2(0.0, pixelSize.y)).x;
    float vx_minus = texture(inport, coord - vec2(0.0, pixelSize.y)).x;
    float dVx_dy = (vx_plus - vx_minus) / (2.0 * pixelSize.y);

    return dVy_dx - dVx_dy;
}

void main(void) {
    vec2 texCoords = gl_FragCoord.xy * outportParameters.reciprocalDimensions;

    float v = OUTPUT(texCoords);

    FragData0 = vec4(v);
}
