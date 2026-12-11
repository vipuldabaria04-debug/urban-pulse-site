import { Suspense, useCallback, useContext } from 'react';
import { useGLTF } from '@react-three/drei';
import { SceneContext } from '../utils/sceneContext.js';

function GLBModel({ url }) {
  const { scene } = useGLTF(url);
  const obj = scene.clone(true);
  obj.traverse((o) => {
    if (o.isMesh) o.castShadow = o.receiveShadow = true;
  });
  return <primitive object={obj} dispose={null} />;
}

/**
 * Wraps one animatable layer. The scene loop positions the group from config
 * (assembled + explode * t); children are modelled around the group's local origin.
 * If config.layers[id].model is set, that GLB replaces the procedural children.
 */
export default function Layer({ id, children }) {
  const { cfg, refs } = useContext(SceneContext);
  const L = cfg.layers[id];
  const setRef = useCallback(
    (el) => {
      if (el) refs[id] = el;
      else delete refs[id];
    },
    [refs, id]
  );
  if (!L || L.visible === false) return null;
  const isController = id === 'controller';
  return (
    <group ref={setRef} name={id} position={L.assembled}>
      {L.model && !isController ? (
        <Suspense fallback={children}>
          <GLBModel url={L.model} />
        </Suspense>
      ) : (
        children
      )}
    </group>
  );
}
