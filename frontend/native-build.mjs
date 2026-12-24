// The source asset builders still carry material authoring metadata. The Mac
// player needs their positions, normals, paint, radar and thermal attributes,
// but never a browser shader. Strip program text at bundle time, without
// touching user-visible text, the CPU scene graph or the original art.
import {parse} from 'acorn';
import {readFile} from 'node:fs/promises';

const program = /\b(?:gl_(?:Position|FragColor|FragCoord|PointSize)|(?:attribute|varying|uniform)\s+\w+\s+\w+|void\s+main\s*\(|(?:float|vec[234]|mat[234])\s+\w+\s*[;=(,]|#include\s*<)/;
const hooks = new Set(['onBeforeCompile','customProgramCacheKey']);
export function nativeAssets(code) {
  if (!program.test(code) && !/onBeforeCompile|customProgramCacheKey|vertexShader|fragmentShader/.test(code)) return code;
  const edits = [];
  function visit(n) {
    if (!n || typeof n !== 'object') return;
    if (n.type === 'AssignmentExpression' && n.left.type === 'MemberExpression' &&
        hooks.has(n.left.property.name) && ['ArrowFunctionExpression','FunctionExpression'].includes(n.right.type)) {
      edits.push([n.start,n.end,'void 0']);
      return;
    }
    if (n.type === 'Property' && !n.computed && ['vertexShader','fragmentShader'].includes(n.key.name)) {
      edits.push([n.start,n.end,n.key.name+':""']);
      return;
    }
    if ((n.type === 'TemplateLiteral' && n.quasis.some(q=>program.test(q.value.raw))) ||
        (n.type === 'Literal' && typeof n.value === 'string' && program.test(n.value))) {
      edits.push([n.start,n.end,'""']);
      return;
    }
    for (const part of Object.values(n)) {
      if (Array.isArray(part)) part.forEach(visit);
      else if (part?.type) visit(part);
    }
  }
  visit(parse(code,{ecmaVersion:'latest',sourceType:'module'}));
  for (const [start,end,text] of edits.sort((a,b)=>b[0]-a[0])) code=code.slice(0,start)+text+code.slice(end);
  return code;
}

export const nativeBuild = {
  name:'unreal-presentation',
  setup(build) {
    // Three.Core supplies mesh containers and matrix math without bringing
    // in a renderer. Its generic material type imports two default programs.
    build.onResolve({filter:/^three$/}, () => ({path:'cpu-scene',namespace:'watchfloor'}));
    build.onLoad({filter:/^cpu-scene$/,namespace:'watchfloor'}, () => ({
      resolveDir:process.cwd(), contents:`
        export * from 'three/src/Three.Core.js';
        export {UniformsLib} from 'three/src/renderers/shaders/UniformsLib.js';
        export {UniformsUtils} from 'three/src/renderers/shaders/UniformsUtils.js';
      `
    }));
    build.onLoad({filter:/default_(vertex|fragment)\.glsl\.js$/}, () => ({contents:'export default "";'}));
    build.onLoad({filter:/frontend[\\/]src[\\/].*\.js$/}, async ({path}) => ({
      loader:'js',contents:nativeAssets(await readFile(path,'utf8'))
    }));
  }
};
