import * as THREE from 'three';
export function createDesertGrass(R,pick) {
      const P = [], C = [], c = new THREE.Color();
      for (let t = 0; t < 46; t++) { const az = R(0, 6.283), lean = R(.05, .6), h = R(.35, .75), x = Math.cos(az), z = Math.sin(az), bx = x * R(0, .16), bz = z * R(0, .16);
        c.set(pick([0xc9a862, 0xb29457, 0xd6bd7e]));
        // Keep the original seeded random stream; use 15 curved ribbon blades + one single blade; 46 triangles, same production budget.
        if(t>=16)continue;
        if(t===15){P.push(bx-z*.012,0,bz+x*.012,bx+z*.012,0,bz-x*.012,bx+x*lean*h,h,bz+z*lean*h);for(let k=0;k<3;k++)C.push(c.r,c.g,c.b);continue;}
        const w=.019+(t%5)*.004,mx=bx+x*lean*h*.28,mz=bz+z*lean*h*.28,my=h*.57,tx=bx+x*lean*h,tz=bz+z*lean*h;
        const l=[bx-z*w,0,bz+x*w],r=[bx+z*w,0,bz-x*w],ml=[mx-z*w*.65,my,mz+x*w*.65],mr=[mx+z*w*.65,my,mz-x*w*.65],tip=[tx,h,tz];
        for(const [pt,shade] of [[l,.72],[r,.72],[ml,.93],[r,.72],[mr,.93],[ml,.93],[ml,.93],[mr,.93],[tip,1.08]]){P.push(...pt);C.push(c.r*shade,c.g*shade,c.b*shade);}
      }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.computeVertexNormals();
      const n = g.attributes.normal; for (let i = 0; i < n.count; i++) n.setXYZ(i, 0, 1, 0); return g;
}
