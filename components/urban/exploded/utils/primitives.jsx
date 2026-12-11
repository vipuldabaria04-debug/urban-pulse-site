import * as THREE from 'three';

// Shared unit geometries: every small part is a scaled instance of one of these.
export const UNIT_BOX = new THREE.BoxGeometry(1, 1, 1);
export const UNIT_CYL = new THREE.CylinderGeometry(1, 1, 1, 28);
export const UNIT_HEX = new THREE.CylinderGeometry(1, 1, 1, 6);
export const disposeShared = () => {
  UNIT_BOX.dispose();
  UNIT_CYL.dispose();
  UNIT_HEX.dispose();
};

/** Box: p = position, s = size [x,y,z], m = material. */
export function Box({ p = [0, 0, 0], s = [1, 1, 1], m, rot, cast = false, receive = true, ...rest }) {
  return (
    <mesh geometry={UNIT_BOX} material={m} position={p} scale={s} rotation={rot} castShadow={cast} receiveShadow={receive} dispose={null} {...rest} />
  );
}

/** Cylinder: rad = radius, h = height (axis Y unless rot is given). hex = hexagonal prism (nuts). */
export function Cyl({ p = [0, 0, 0], rad = 1, h = 1, m, rot, hex = false, cast = false, receive = true, ...rest }) {
  return (
    <mesh
      geometry={hex ? UNIT_HEX : UNIT_CYL}
      material={m}
      position={p}
      scale={[rad, h, rad]}
      rotation={rot}
      castShadow={cast}
      receiveShadow={receive}
      dispose={null}
      {...rest}
    />
  );
}
