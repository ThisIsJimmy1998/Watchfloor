import {DoubleSide} from 'three';
import {seaTiles} from './target-water.js';

// Break the close canopy into sunlit boughs and fine sprays. The projections
// cross at different angles so the grain follows both sides and tops of trees.
// Mip filtering closes up the silhouettes when a tree is only a few pixels.
export let leaves;
export function fieldLeaves(shared) {
  if (leaves) return leaves;
  leaves = shared.clone();
  // The first district may supply ordinary one-sided building paint.
  // The range pass sees both sides of each leaf card. Match it regardless
  // of which district populated this shared material first.
  leaves.side = DoubleSide;
  leaves.roughness = .9;
  leaves.customProgramCacheKey = () => 'wf-field-leaves';
  leaves.onBeforeCompile = shader => {
    shared.onBeforeCompile(shader);
    shader.uniforms.wfLeafMap = {value: seaTiles().grain};
    shader.vertexShader = 'varying vec3 wfBranch;\n' + shader.vertexShader.replace('#include <begin_vertex>', `
      #include <begin_vertex>
      #ifdef USE_INSTANCING
        // Offset the grain by the whole tree. A slope tied to the branch's
        // world position can cancel its UV gradient on a long angled spray,
        // stretching a single row of texels across the crown.
        wfBranch = instanceMatrix[3].xyz;
      #else
        wfBranch = position;
      #endif`);
    shader.fragmentShader = 'varying vec3 wfBranch;\nuniform sampler2D wfLeafMap;\n' + shader.fragmentShader.replace('#include <color_fragment>', `
      #include <color_fragment>
      #ifdef USE_MAP
        // The leaf sheet has its own light and shade. Add only the drift in
        // colour across a crown, and a finer one between its boughs.
        if (wfSensor < .5) {
          vec2 leaf = vMapUv * 3. + .0013 * wfBranch.xz;
          float bough = texture2D(wfLeafMap, leaf * .216 + .004 * wfBranch.zx).g - .5;
          float fleck = texture2D(wfLeafMap, leaf * .948).b - .5;
          diffuseColor.rgb *= 1. + vec3(.34, .2, .1) * bough + .16 * fleck;
          // The rim of a far crown's picture filters toward the sky it was taken
          // against. Seen over a wood it is the shade between two crowns.
          if (vMapUv.y > .25 && vMapUv.y < .75) diffuseColor.rgb *= mix(.42, 1., smoothstep(.5, .97, diffuseColor.a));
        }
      #else
        vec2 canopy = wfBranch.xz + wfBranch.y * vec2(.63, -.92);
        float clump = texture2D(wfLeafMap, canopy / 391.).r;
        float leaf = texture2D(wfLeafMap, (wfBranch.zy + wfBranch.x * vec2(.47, .74)) / 109.).g;
        float fleck = texture2D(wfLeafMap, canopy / 38.).b;
        float spray = .32 * clump + .39 * leaf + .29 * fleck;
        float facing = abs(dot(normalize(vNormal), normalize(vViewPosition)));
        if (spray < .50 - .33 * facing) discard;
        diffuseColor.rgb *= mix(vec3(.25, .31, .36), vec3(2.05, 1.87, 1.47), smoothstep(.31, .72, spray));
      #endif
    `).replace('#include <lights_fragment_end>', `
      #include <lights_fragment_end>
      #ifdef USE_MAP
        // Crown cards keep their outward normal even on the reverse face.
        // A whole spray can otherwise reflect the sun as one white sheet
        // when the view grazes that normal or looks through the card.
        if (wfSensor <= .5 && isSpray(vMapUv)) {
          float leafFacing = dot(normal, geometryViewDir);
          reflectedLight.directSpecular *= mix(.04, 1., smoothstep(.0, .55, leafFacing));
        }
      #endif
    `);
  };
  return leaves;
}
