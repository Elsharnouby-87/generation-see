/* Butterfly R03 — traced concept geometry, dimensions in mm. */
export const reference={
outer:[[704,414],[746,415,768,389,803,370],[870,330,962,325,1045,335],[1072,338,1094,345,1110,345],[1155,316,1219,282,1246,307],[1266,324,1251,346,1243,359],[1263,383,1240,406,1230,410],[1250,438,1225,463,1194,456],[1173,508,1168,574,1130,633],[1090,696,1035,710,965,710],[888,710,844,693,810,648],[774,604,761,545,745,502],[734,471,722,467,704,467]],
inner:[[780,468],[780,413,831,374,891,361],[964,344,1055,351,1098,369],[1130,382,1147,406,1146,440],[1149,505,1132,592,1090,645],[1055,686,1013,691,961,689],[901,689,862,677,835,645],[802,604,780,534,780,468]],
wing1:[[1144,391],[1153,356,1190,326,1220,318],[1244,310,1244,328,1230,344],[1208,369,1177,374,1144,391]],
wing2:[[1154,399],[1180,379,1218,361,1234,369],[1246,383,1227,399,1209,401],[1188,405,1171,400,1154,399]],
origin:[704,505],scale:124/1108,nominalWidth:124,nominalHeight:38,nominalTemple:130,nominalInside:116};
export function buildButterfly(T){
 const V=(x,y,z)=>new T.Vector3(x,y,z);
 const root=new T.Group();root.name="Butterfly R03 concept";
 const G=(parent,name)=>{let g=new T.Group();g.name=name;parent.add(g);return g};
 const frame=G(root,"Front frame"), lenses=G(root,"Optical blanks"), frontDetails=G(root,"Front inlays and flowers"), sideA=G(root,"Right assembly"), sideB=G(root,"Left assembly");sideB.scale.x=-1;
 const materials={};
 function physical(name,color,roughness,extra={}){return materials[name]=new T.MeshPhysicalMaterial({name,color,roughness,metalness:0,clearcoat:.55,clearcoatRoughness:.13,envMapIntensity:1,...extra})}
 const pink=physical("Rose transparent polymer",0xe64478,.16,{transmission:.19,ior:1.48,thickness:3.7,attenuationColor:new T.Color(0xe84276),attenuationDistance:16,clearcoat:1,clearcoatRoughness:.07});
 const coral=physical("Coral polymer",0xf38e80,.25,{clearcoat:.62});
 const rose=physical("Raised rose relief",0xe64b74,.21,{clearcoat:.75});
 const peach=physical("Peach wing inserts",0xffbc9b,.27,{clearcoat:.42});
 const ivory=physical("Ivory flower and vine",0xffe4bd,.32,{clearcoat:.35});
 const bud=physical("Coral flower centers",0xf66d5f,.23,{clearcoat:.6});
 const padMat=physical("Matte cream grip",0xffdcb1,.57,{clearcoat:.06});
 const steel=physical("Satin steel",0xc7c1bc,.25,{metalness:1,clearcoat:.14});
 const glass=physical("Clear non-prescription lens blanks",0xffffff,.045,{transmission:.98,ior:1.49,thickness:1.4,attenuationDistance:100,clearcoat:.8,clearcoatRoughness:.035,envMapIntensity:.75});
 const clay=physical("Inspection clay",0xb3b4b8,.49,{clearcoat:0,transmission:0});
 const pieces=[], hingeSets=[], exploded=[];
 function mesh(g,m,parent,name){const o=new T.Mesh(g,m);o.name=name;o.castShadow=true;o.receiveShadow=true;parent.add(o);pieces.push(o);return o}
 function shape(a,xf=(x,y)=>[x,y]){let p=new T.Shape();p.moveTo(...xf(...a[0]));for(let k of a.slice(1))p.bezierCurveTo(...xf(k[0],k[1]),...xf(k[2],k[3]),...xf(k[4],k[5]));p.closePath();return p}
 function xy(x,y){return [(x-704)*reference.scale,(505-y)*reference.scale]}
 function mirroredPath(a){let o=[a[a.length-1].slice(4)];for(let i=a.length-1;i>=1;i--){let k=a[i],last=i===1?a[0]:a[i-1].slice(4);o.push([k[2],k[3],k[0],k[1],last[0],last[1]])}return o.map(k=>k.map((v,i)=>i%2?v:1408-v))}
 const full=reference.outer.concat(mirroredPath(reference.outer).slice(1));
 const frontShape=shape(full,xy);
 const rightHole=shape(reference.inner,xy),leftHole=shape(reference.inner,(x,y)=>xy(1408-x,y));frontShape.holes.push(rightHole,leftHole);
 // Weld duplicate triangle vertices before recomputing smooth normals after warping.
 function smooth(g,warp){const src=g.attributes.position, map=new Map(),coords=[],idx=[];for(let i=0;i<src.count;i++){let p=warp(src.getX(i),src.getY(i),src.getZ(i));let k=p.map(v=>Math.round(v*1e5)).join(",");let n=map.get(k);if(n===undefined){n=coords.length/3;coords.push(...p);map.set(k,n)}idx.push(n)}
 let out=new T.BufferGeometry();out.setAttribute("position",new T.Float32BufferAttribute(coords,3));out.setIndex(idx);out.computeVertexNormals();out.computeBoundingBox();out.computeBoundingSphere();g.dispose();return out}
 function extr(s,depth,bevel,warp,seg=24){return smooth(new T.ExtrudeGeometry(s,{depth,bevelEnabled:bevel>0,bevelThickness:bevel,bevelSize:bevel,bevelSegments:6,curveSegments:seg,steps:2}),warp)}
 const wrap=x=>-.00115*x*x;
 mesh(extr(frontShape,3.4,.65,(x,y,z)=>[x,y,wrap(x)+z-1.7]),pink,frame,"Continuous one-piece front • integrated butterfly corners");
 function lensGeometry(s,sign){return extr(s,1.15,.10,(x,y,z)=>[x,y,wrap(x)+z-.55+.00055*((x-sign*29)**2+y*y)],28)}
 mesh(lensGeometry(rightHole,1),glass,lenses,"Right clear blank");mesh(lensGeometry(leftHole,-1),glass,lenses,"Left clear blank");
 function ell(parent,mat,pos,scale,name,rz=0){let o=mesh(new T.SphereGeometry(1,32,20),mat,parent,name);o.position.set(...pos);o.scale.set(...scale);o.rotation.z=rz;return o}
 function flower(parent,x,y,z,r,name,side=false){let g=G(parent,name);g.position.set(x,y,z);if(side)g.rotation.y=Math.PI/2;for(let i=0;i<5;i++){let a=i*Math.PI*2/5+.3;ell(g,ivory,[Math.cos(a)*r*.64,Math.sin(a)*r*.64,0],[r*.52,r*.66,r*.40],"Petal "+(i+1),a-Math.PI/2)}ell(g,bud,[0,0,r*.33],[r*.43,r*.43,r*.40],"Center");return g}
 for(let s of [1,-1]){let g=G(frontDetails,s===1?"Right front ornaments":"Left front ornaments");g.scale.x=s;
 for(let k of ["wing1","wing2"]){let w=shape(reference[k],xy);mesh(extr(w,.25,.22,(x,y,z)=>[x,y,wrap(x)+2.05+z]),peach,g,k+" inset")}
 let f=xy(1167,426);flower(g,f[0],f[1],wrap(f[0])+2.8,2.75,"Front five-petal flower");
 // Rear inset appearance is an integral tinted relief, not another pasted frame.
 for(let k of ["wing1","wing2"]){let w=shape(reference[k],xy);mesh(extr(w,.18,.12,(x,y,z)=>[-x,y,-(z-2.15)+wrap(x)]),rose,frontDetails,"Rear wing emboss "+s+" "+k);break}
 }
 // Arm silhouette, traced in the side image and normalized to a continuous curved profile.
 const armPath=[[0,12.2],[25,12.2,54,10.5,76,9.4],[92,8.5,104,1.6,115,-9.4],[124,-17.2,129,-22.6,124.8,-25.8],[119,-29.5,113,-24.9,108,-19.7],[96,-7.7,89,-.3,77,1.1],[56,1.6,26,-1.2,0,2.1],[0,5.2,0,9,0,12.2]];
 const armShape=shape(armPath);
 const centers=[[0,59.6],[14,60.5],[40,60.2],[68,57.8],[90,52.0],[108,43.5],[130,34.6]];
 const cpath=new T.SplineCurve(centers.map(p=>new T.Vector2(...p)));
 function xc(u){ // piecewise smooth interpolation, monotonic in distance
 let i=centers.findIndex(p=>p[0]>=u);if(i<=0)return i===0?centers[0][1]:centers[centers.length-1][1];let a=centers[i-1],b=centers[i],t=(u-a[0])/(b[0]-a[0]);let ma=i===1?(b[1]-a[1])/(b[0]-a[0]):(b[1]-centers[i-2][1])/(b[0]-centers[i-2][0]);let mb=i===centers.length-1?ma:(centers[i+1][1]-a[1])/(centers[i+1][0]-a[0]);let h=b[0]-a[0];return (2*t**3-3*t*t+1)*a[1]+(t**3-2*t*t+t)*h*ma+(-2*t**3+3*t*t)*b[1]+(t**3-t*t)*h*mb}
 function thickness(u){return 1.0-.24*Math.sin(Math.PI*Math.max(0,Math.min(1,u/130)))}
 const pivotPos=V(59.6,7.5,-7.2);
 const outerSurface=u=>xc(u)+1.65*thickness(u);
 function sideWarp(u,y,z){return [xc(u)+(z-1.0)*thickness(u),y,-7.2-u]}
 function reliefWarp(u,y,z){return [outerSurface(u)+z,y,-7.2-u]}
 function tube(parent,m,points,r,name){let c=new T.CatmullRomCurve3(points.map(p=>V(...p)));return mesh(new T.TubeGeometry(c,Math.max(24,points.length*10),r,10,false),m,parent,name)}
 function leaf(parent,u,y,du,dy){let norm=Math.hypot(du,dy),a=du/norm,b=dy/norm,len=norm;let p=shape([[u,y],[u+a*len*.25-b*1.05,y+b*len*.25+a*1.05,u+a*len*.78-b*.65,y+b*len*.78+a*.65,u+du,y+dy],[u+a*len*.72+b*1.1,y+b*len*.72-a*1.1,u+a*len*.23+b*.9,y+b*len*.23-a*.9,u,y]]);mesh(extr(p,.12,.17,(x,y,z)=>reliefWarp(x,y,z+.20)),ivory,parent,"Molded leaf")}
 function hinge(parent,name,x,y,z,r,h){let o=mesh(new T.CylinderGeometry(r,r,h,28),steel,parent,name);o.position.set(x,y,z);return o}
 function block(parent,name,x,y,z,w,h,d){const s=new T.Shape();s.moveTo(-w/2+.4,-h/2);s.lineTo(w/2-.4,-h/2);s.quadraticCurveTo(w/2,-h/2,w/2,-h/2+.4);s.lineTo(w/2,h/2-.4);s.quadraticCurveTo(w/2,h/2,w/2-.4,h/2);s.lineTo(-w/2+.4,h/2);s.quadraticCurveTo(-w/2,h/2,-w/2,h/2-.4);s.lineTo(-w/2,-h/2+.4);s.quadraticCurveTo(-w/2,-h/2,-w/2+.4,-h/2);let o=mesh(extr(s,d,.13,(a,b,c)=>[a+x,b+y,c+z-d/2],8),steel,parent,name);return o}
 for(let [i,side] of [sideA,sideB].entries()){
 let fixed=G(side,"Fixed endpiece and hinge");let pivot=G(side,"Temple hinge pivot");pivot.position.copy(pivotPos);let moving=G(pivot,"Temple local world coordinates");moving.position.copy(pivotPos).negate();
 let arm=G(moving,"Coral temple"),deco=G(moving,"Temple decorations"),grip=G(moving,"Grip inserts"),hardware=G(moving,"Moving hinge leaf");
 mesh(extr(armShape,2.0,.75,sideWarp,26),coral,arm,"Sculpted curved variable-width temple");
 // The large side butterfly is raised from the real arm surface.
 const motif=[[1.8,3.0],[5.0,9.1,12.5,12.0,21.0,11.0],[26.0,10.2,23.0,6.8,18.6,6.3],[24.2,3.1,18.8,.7,13.6,1.7],[8.7,2.5,5.5,3.2,1.8,3.0]];
 const m1=[[4.5,4.0],[8,8.2,15.8,10.5,20.8,9.8],[23.4,9.1,20.8,7.1,17.5,6.8],[12.4,6.1,8.0,5.0,4.5,4.0]];
 const m2=[[5.1,3.5],[10,5.6,17,6.1,18.6,4.7],[20,2.6,16.2,2.4,13.0,2.7],[9.8,3.0,7.2,3.4,5.1,3.5]];
 mesh(extr(shape(motif),.24,.25,(u,y,z)=>reliefWarp(u,y,z+.05)),rose,deco,"Side butterfly relief");
 for(let [j,k] of [m1,m2].entries())mesh(extr(shape(k),.16,.16,(u,y,z)=>reliefWarp(u,y,z+.55)),peach,deco,"Side butterfly peach inlay "+j);
 const vine=[[21,5.5],[27,5.8],[33,8.1],[38,8.0],[44,5.5],[50,5.0],[56,6.5],[62,5.4],[67,6.8]];
 tube(deco,ivory,vine.map(p=>reliefWarp(p[0],p[1],.43)),.38,"Continuous raised floral vine");
 leaf(deco,32.8,7.8,6.3,-3);leaf(deco,57,5.8,5.1,-2.4);leaf(deco,63,5.8,5.0,3.0);
 flower(deco,outerSurface(44)+.65,5.5,-51.2,2.4,"Temple blossom",true);
 const padPath=[[108,-12.0],[112,-12.7,121,-19,124,-23],[125.0,-25.3,122,-26.2,119.1,-24.8],[114.3,-22.6,107.4,-16.3,106.5,-14.0],[105.9,-12.8,106.6,-12.1,108,-12.0]];
 // Both external cosmetic pad and interior grip, as implied by inconsistent side/rear references.
 for(let sign of [1,-1]){let pshape=shape(padPath);let geo=extr(pshape,.28,.20,(u,y,z)=>[xc(u)+sign*(1.55*thickness(u)+z),y,-7.2-u],20);if(sign<0){let a=geo.index.array;for(let j=0;j<a.length;j+=3){let t=a[j+1];a[j+1]=a[j+2];a[j+2]=t}geo.index.needsUpdate=true;geo.computeVertexNormals()}mesh(geo,padMat,grip,sign===1?"External cream insert":"Inner grip insert");
 for(let [u,y] of [[109.0,-14.1],[111.1,-15.8],[113.4,-16.7],[112.5,-18.2],[115.5,-18.8],[114.8,-20.4],[117.9,-20.9],[117.1,-22.2],[120.0,-22.9],[121.4,-24.1]])ell(grip,ivory,[xc(u)+sign*(1.55*thickness(u)+.51),y,-7.2-u],[.33,.42,.42],"Grip bump")}
 // Pink endpiece physically links the wide wing to the hinge, with three alternating barrels.
 let ep=shape([[54.5,3],[57,3,61,3,61.1,5],[62,7,62,10,60.7,12],[57.8,13,55,12,54.5,10],[54.5,8,54.5,5,54.5,3]]);
 mesh(extr(ep,4.8,.42,(x,y,z)=>[x,y,-8.4+z]),pink,fixed,"Integral endpiece");
 block(fixed,"Fixed hinge leaf",57.6,7.5,-5.3,3.0,6.0,2.1);
 hinge(fixed,"Fixed upper knuckle",59.6,9.5,-7.2,1.03,1.8);hinge(fixed,"Fixed lower knuckle",59.6,5.5,-7.2,1.03,1.8);
 hinge(hardware,"Moving middle knuckle",59.6,7.5,-7.2,1.03,2.0);block(hardware,"Temple hinge leaf",58.8,7.5,-9.3,2.4,5.5,2.7);
 hinge(fixed,"Hinge pin",59.6,7.5,-7.2,.47,6.5);hinge(fixed,"Screw head",59.6,10.85,-7.2,1.14,.40);
 let slot=mesh(new T.BoxGeometry(1.32,.08,.23),clay,fixed,"Screw slot");slot.position.set(59.6,11.09,-7.2);
 hingeSets.push({pivot,arm,deco,grip,fixed,hardware,side});exploded.push({side,sign:i===0?1:-1});
 }
 let home=new Map(pieces.map(p=>[p,p.material]));
 function finish(mode,palette="rose"){
 const schemes={rose:[0xe64478,0xf38e80,0xe64b74,0xffbc9b],lilac:[0x9673cf,0xbca1da,0x9875cd,0xe7c5e7],mint:[0x43b5a0,0x83d5bc,0x4eb5a4,0xccead4]};
 const c=schemes[palette]||schemes.rose;[pink,coral,rose,peach].forEach((m,i)=>m.color.setHex(c[i]));
 for(let p of pieces){p.material=mode==="clay"&&home.get(p)!==glass?clay:home.get(p);if(mode==="xray"&&home.get(p)===pink){p.material=pink.clone();p.material.transmission=.85;p.material.roughness=.13}}
 }
 function setFold(deg){let t=(90-Math.max(0,Math.min(90,deg)))/90;hingeSets[0].pivot.rotation.y=Math.PI/2*Math.min(1,t*2);hingeSets[1].pivot.rotation.y=Math.PI/2*Math.max(0,(t-.5)*2)}
 function setExplode(v){for(let {side,sign} of exploded)side.position.set(sign*v*18,0,-v*20);frontDetails.position.z=8*v;lenses.position.z=14*v}
 function setVisibility(o){frame.visible=o.frame!==false;frontDetails.visible=o.details!==false;lenses.visible=o.lenses!==false;for(let h of hingeSets){h.arm.visible=o.arms!==false;h.deco.visible=o.details!==false&&o.arms!==false;h.grip.visible=o.details!==false&&o.arms!==false;h.fixed.visible=o.hardware!==false;h.hardware.visible=o.hardware!==false&&o.arms!==false}}
 return {root,frame,lenses,frontDetails,hingeSets,pieces,materials,finish,setFold,setExplode,setVisibility,reference};
}