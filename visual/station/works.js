// The ring turns around the fixed siphon. All dimensions are in station units.
export function works(model){
 const tau=2*Math.PI,sites=[],rotors=[],lights=[]
 let vessel,departure=-1e5,belt,focus,flash,packets,pad,glare,stationWidth,stationHeight
 let yaw=Math.PI/8,goal=yaw,last=-1
 const projection=[]
 const view={
  paused:false,intensity:.74,refresh(){},stats(fps){document.querySelector('#fps').textContent=fps?fps+' FPS':'Paused'},
  layout(w,h,y,r,base,scale){
   stationWidth=w;stationHeight=h
   this.hole={x:w*.5,y:h-y,r}
   this.center={x:w*.5,y:h-base,scale}
  },
  mount({T,rig,pump,group,part,blocks,steel,graphite,trim,lit,white,glowTex}){
   this.pump=pump
   const dark=new T.MeshStandardMaterial({color:0x191921,roughness:.77})
   const rust=new T.MeshStandardMaterial({color:0x9f4119,roughness:.72})
   const ceramic=new T.MeshStandardMaterial({color:0xb9b8ae,roughness:.61})
   const orange=new T.MeshBasicMaterial({color:0xff872e})
   const ice=new T.MeshBasicMaterial({color:0x79e1f6})
   const liquid=new T.MeshBasicMaterial({color:0xffce73})
   const cyl=(g,m,r,y,h,rt=r,x=0,z=0,n=24)=>part(g,new T.CylinderGeometry(rt,r,h,n),m,x,y,z)
   const rim=(g,m,r,y,w=.38)=>{const o=part(g,new T.TorusGeometry(r,w,5,64),m,0,y);o.rotation.x=Math.PI/2;return o}
   function glow(g,x,y,z,color,size){
    const sp=new T.Sprite(new T.SpriteMaterial({map:glowTex,transparent:true,blending:T.AdditiveBlending,depthWrite:false,color}))
    sp.scale.set(size,size,1);sp.position.set(x,y,z);g.add(sp);return sp
   }
   const spinPart=(g,speed,axis='y')=>rotors.push([g,speed,axis])
   const rigLight=new T.HemisphereLight(0xd3dfff,0xad7768,.78)
   rig.add(rigLight)
   belt=group(rig)
   // Terraced foundation, outer truss and the two independent distribution loops.
   cyl(belt,dark,108,-12,12,105,0,0,96)
   cyl(belt,graphite,105,-5,3,104,0,0,96)
   cyl(belt,dark,70,-2.5,3,70,0,0,96)
   for(const r of [34,42,57,67,104])rim(belt,steel,r,-1.7,1.1)
   for(const r of [45,47,100])rim(belt,orange,r,-1.3,.4)
   rim(belt,ice,62,-.9,.48)
   blocks(belt,add=>{
    for(let i=0;i<160;i++){
     const a=tau*i/160,x=Math.sin(a),z=Math.cos(a)
     const panel=(m,r,y,w,h,d)=>add(m,r*x,y,r*z,w,h,d,0,a)
     panel(i%4?graphite:steel,106,-9,3.6,10,4)
     panel(i%5?lit:ice,108.2,-6.5,2,.66,.55)
     panel(dark,107,-12,3,.95,3)
     if(i%4===0)panel(trim,106,-4,3,1,5)
     if(i%2===0){
     panel(dark,73,-1.2,2.9,1.5,12)
     panel(i%4?rust:steel,75,-.25,2.7,.55,4)
     panel(dark,94,-1,3.1,2,8)
     panel(i%6?graphite:trim,101,-.65,2.5,1.6,4)
    }
    panel(i%3?steel:graphite,53,-.4,1.9,1,6)
     panel(i%5?graphite:steel,86,-3,3,1.8,30)
    }
    for(let i=0;i<8;i++){
     const a=tau*i/8,x=Math.sin(a),z=Math.cos(a)
     for(let j=-2;j<=2;j++){
      add(j===0?orange:steel,x*52+j*1.8*z,1,z*52-j*1.8*x,j===0?1.7:1,1,49,0,a)
     }
     for(let k=0;k<9;k++){
      const r=36+k*4.1
      add(graphite,x*r,1,z*r,11,1.4,1,0,a)
      add(k%3===0?ice:liquid,x*r,1.9,z*r,2,.4,1,0,a)
     }
    }
   })
   packets=new T.InstancedMesh(new T.BoxGeometry(),white,48);packets.frustumCulled=false;belt.add(packets)
   pad=new T.Object3D()
   sites.push(pump)
   function stack(g,x,z,r,h,material=steel){
    cyl(g,material,r,h/2,h,r*.92,x,z,14)
    blocks(g,add=>{
     for(let j=0;j<8;j++){
      const a=tau*j/8
      add(j%2?graphite:steel,x+Math.sin(a)*r,h*.45,z+Math.cos(a)*r,.68,h*.74,.65,0,a)
     }
    })
    for(const f of [.22,.73,.92])cyl(g,f===.73?lit:graphite,r*1.07,h*f,f===.73?.68:1.4,r*1.07,x,z,14)
    cyl(g,trim,r,h,1.4,r*.77,x,z,14)
    cyl(g,dark,r*.7,h+.8,.5,r*.7,x,z,14)
   }
   function wheel(g,x,y,z,r,material,speed,vertical=false){
    const axle=group(g,x,y,z)
    if(vertical)axle.rotation.x=Math.PI/2
    const rotor=group(axle)
    rim(rotor,steel,r,0,1.6);rim(rotor,material,r-.9,0,.85)
    spinPart(rotor,speed)
    blocks(rotor,add=>{
     for(let j=0;j<16;j++){
      const a=tau*j/16
      add(j%2?trim:graphite,(r+1)*Math.sin(a),0,(r+1)*Math.cos(a),2.1,3.4,1.5,0,a)
     }
    })
   }
   for(let i=1;i<=8;i++){
    const sector=group(belt);sector.rotation.y=tau*(i-1)/8
    const g=group(sector,0,0,85)
    sites.push(g)
    cyl(g,dark,21,-1,5,20);cyl(g,steel,20,2,2,18)
    rim(g,i===8?ice:orange,19,2.1,.46)
    const head=group(g,0,3)
    const mat=i===8?ice:liquid
    // Access galleries and the incremental annexes that appear at milestones.
    blocks(head,add=>{
     for(let j=0;j<24;j++){
      const a=tau*j/24,x=Math.sin(a),z=Math.cos(a)
      const h=3+(j*7+i)%4
      add(j%3?graphite:steel,x*15,h/2,z*15,3.6,h,5,0,a)
      add(j%4?mat:white,x*17.6,h-1,z*17.6,2.4,.6,.4,0,a)
     }
     for(let j=0;j<9;j++)add(j%2?dark:steel,(j%3-1)*8,3,(Math.floor(j/3)-1)*7,7.4,7,6.5)
    })
    // Pipe runs, ladders, safety bands and power transformers on the service deck.
    blocks(head,add=>{
     for(let j=0;j<12;j++){
      const a=tau*j/12,x=Math.sin(a),z=Math.cos(a)
      const lug=(m,r,y,w,h,d)=>add(m,r*x,y,r*z,w,h,d,0,a)
      lug(steel,18.5,1.35,4,2.5,2)
      lug(dark,19.55,1.2,3,1.5,.45)
      lug(j%3===1?ice:liquid,19.84,1.45,j%4===1?1.4:2.5,.42,.23)
      lug(j%3?graphite:trim,14,6.5,2,.7,5)
      if(j%3===0){
       lug(steel,15,8,1.05,8,1.3)
       lug(orange,15,11.9,1.4,1.1,1.4)
      }
     }
     for(const x of [-1,1]){
      for(let j=-1;j<=1;j++){
       add(j?steel:rust,12*x,7+j,0,1,.68,21)
       add(graphite,11*x,9+j,10,2,.51,1)
      }
      for(const z of [-9,9]){
       add(dark,11*x,6,z,3,4.5,3)
       add(steel,11*x,9,z,3,.72,3)
       add(orange,11*x,8,z,3.4,.52,3.4)
      }
     }
     const height=[0,16,12,21,18,19,12,24,10][i]
     for(let k=0;k<2;k++){
      const x=k?13:-13,z=k?-7:7
      add(steel,x,height/2,z,1.15,height,1.2)
      add(trim,x+1.45,height/2,z,.56,height,1.2)
      for(let j=7;j<height;j+=3)add(dark,x+.6,j,z,3.35,.63,2)
      add(orange,x,height,z,1.5,.82,1.55)
      add(graphite,x,height+2,z,.6,3,.55)
      add(white,x,height+3.5,z,.74,.85,.77)
     }
    })
    const addons=[]
    for(let n=0;n<8;n++){
     const a=n*2.4,addon=group(head,Math.sin(a)*16,4,Math.cos(a)*16)
     addon.rotation.y=a
     blocks(addon,add=>{
      add(n%2?graphite:steel,0,2,0,5,5,4)
      add(trim,0,4.7,0,4.5,.7,3.4)
      add(mat,0,2.6,2.1,3,.7,.3)
      add(steel,1,6,0,.65,5,.65)
     })
     addons.push(addon)
    }
    g.userData.addons=addons
    if(i===1){
     // Twin upright magnetic jaws.
     for(const z of [-5,5])wheel(head,0,17,z,12,liquid,z*.18,true)
     blocks(head,add=>{
      for(const x of [-12,12]){
       add(ceramic,x,10,0,5,18,15)
       for(const y of [14,16,18])add(graphite,x,y,0,5.5,.82,15.5)
      }
      add(orange,0,9,0,21,3,10)
     })
    }else if(i===2){
     // A centrifuge mounted between two armoured bearings.
     cyl(head,rust,11,11,11,8);wheel(head,0,16,0,14,mat,1.35)
     cyl(head,ceramic,8,19,6,5);cyl(head,graphite,4,24,6,2)
     wheel(head,0,24,0,7,lit,-1.6)
    }else if(i===3){
     for(const [x,z,h] of [[-9,0,23],[0,-4,31],[9,1,19],[0,8,15]])stack(head,x,z,4,h,ceramic)
     blocks(head,add=>{for(const h of [12,17])add(rust,0,h,1,23,1.8,4)})
    }else if(i===4){
     for(const x of [-7,7]){
      cyl(head,graphite,7,11,16,6,x,0,10)
      cyl(head,orange,6.5,19,3,6.5,x,0,10)
      blocks(head,add=>{
       for(let n=0;n<10;n++){
        const a=n*tau/10
        add(steel,x+7*Math.sin(a),14,7*Math.cos(a),1.6,13,1.6,0,a)
       }
      })
      cyl(head,trim,8,21,2,8,x,0,10)
      cyl(head,liquid,6.8,22,1,6.8,x,0,10)
      glow(head,x,24,0,0xff610c,28)
     }
    }else if(i===5){
     for(const x of [-8,8])stack(head,x,0,6,22)
     blocks(head,add=>{
      for(const z of [-6,6])for(const y of [9,19]){
       add(trim,0,y,z,26,4,4);add(lit,0,y,z+2.2,18,.8,.3)
      }
     })
     cyl(head,orange,4,14,10)
    }else if(i===6){
     for(let j=0;j<3;j++){
      const arm=group(head);arm.rotation.y=j*tau/3
      blocks(arm,add=>{
       add(trim,0,14,12,3,18,4)
       add(rust,0,24,8,4,3,14,-.42)
       for(let k=0;k<5;k++)add(steel,0,21.4+k*1.2,2.4+k*2.6,5,3.6,.85,-.42)
       add(white,0,21,2,1.5,3,1.5)
      })
     }
     part(head,new T.OctahedronGeometry(4),lit,0,16);glow(head,0,16,0,0xff9911,22)
    }else if(i===7){
     for(const x of [-10,10])for(const z of [-6,6])stack(head,x,z,2.4,22)
     blocks(head,add=>{
      for(const z of [-8.6,8.6])for(const y of [22,24])add(graphite,0,y,z,25,1,.5)
      for(const x of [-10,-5,0,5,10])add(orange,x,23,0,1,1,17.65)
      add(steel,0,23,0,26,5,17);add(trim,0,26,0,22,2,15);add(rust,0,17,0,12,8,12)
      add(orange,0,12,0,14,2,12)
      for(const x of [-8,0,8])for(const z of [-5,-3,-1,1,3,5])add(graphite,x,28,z,5,2,1.4)
     })
    }else{
     cyl(head,graphite,14,8,7,12)
     part(head,new T.SphereGeometry(10,24,14),ice,0,12)
     for(const h of [10,15,20])wheel(head,0,h,0,14-(h-10)*.44,ice,h*.04)
     glow(head,0,18,3,0x40dfff,39)
    }
    lights.push(glow(head,0,14,10,i===8?0x46d8ff:0xff6a19,33))
   }
   // Fold each facility's small static box batches into two coloured instance sets.
   // Append annexes last so a milestone only needs to change the active count.
   function batch(root,annexes=[]){
    const buckets=[[],[]],ranges=[]
    const matrix=new T.Matrix4(),local=new T.Matrix4()
    const rotating=new Set(rotors.map(([part])=>part))
    root.updateWorldMatrix(true,true)
    const inverse=root.matrixWorld.clone().invert()
    function collect(g){
     for(const m of [...g.children]){
      if(rotating.has(m)||annexes.includes(m)||m===packets)continue
      if(m.isInstancedMesh){
       const bin=buckets[m.material.isMeshBasicMaterial?1:0]
       local.multiplyMatrices(inverse,m.matrixWorld)
       for(let k=0;k<m.count;k++){
        m.getMatrixAt(k,matrix)
        bin.push([matrix.clone().premultiply(local),m.material.color])
       }
       g.remove(m);m.dispose()
      }else if(m.isGroup)collect(m)
     }
     if(g===root||annexes.includes(g))ranges.push(buckets.map(b=>b.length))
    }
    collect(root)
    for(const m of annexes)collect(m)
    const merged=buckets.map((items,layer)=>{
     const mat=layer?new T.MeshBasicMaterial():new T.MeshStandardMaterial({metalness:.42,roughness:.55})
     const mesh=new T.InstancedMesh(new T.BoxGeometry(),mat,items.length)
     items.forEach(([matrix,c],j)=>{mesh.setMatrixAt(j,matrix);mesh.setColorAt(j,c)})
     mesh.computeBoundingSphere();root.add(mesh)
     return mesh
    })
    root.userData.level=n=>merged.forEach((mesh,j)=>mesh.count=ranges[n][j])
   }
   for(const g of sites.slice(1))batch(g,g.userData.addons)
   // Departure preview leaves the lower dock, then banks toward the photon ring.
   vessel=group(rig)
   blocks(vessel,add=>{
    add(trim,0,0,0,3.8,2.9,13)
    add(graphite,0,1,0,3,2,7)
    add(ice,0,1.2,-3,2.6,1.5,1.5)
    for(const side of [-1,1]){
     add(steel,side*3,0,2,5,.95,5,0,-side*.42)
     add(graphite,side*4,0,3,1.9,2,7)
     add(orange,side*4,0,1,2.2,2.1,1)
     add(ice,side*4,0,7,1.5,1.5,1.2)
     glow(vessel,side*4,0,8,0x58dfff,10)
    }
   })
   vessel.visible=false
   const route=new T.CatmullRomCurve3([new T.Vector3(),new T.Vector3(),new T.Vector3(),new T.Vector3()])
   this.launch=()=>{
    const top=(this.hole.y-this.center.y)/-this.center.scale/.827
    route.points[0].set(-69,12,63)
    route.points[1].set(-84,70,28)
    route.points[2].set(-58,top*.73,12)
    route.points[3].set(0,top,0)
    departure=performance.now()
    model.notice('Kestrel · Launching')
    this.refresh()
   }
   this.depart=now=>{
    const f=(now-departure)/3600
    vessel.visible=f<1
    if(!vessel.visible)return
    const k=f*f*.6+f*.4
    vessel.position.copy(route.getPoint(k))
    vessel.lookAt(vessel.localToWorld(new T.Vector3(0,0,0)).sub(route.getTangent(k)))
    vessel.scale.setScalar(Math.min(1.5,(1-f)*3))
    if(this.paused)this.refresh()
   }
   focus=rim(rig,white,22,0,.52)
   flash=glow(rig,0,0,0,0xff9228,80)
   glare=new T.PointLight(0xff8c37,500,100,1.5);rig.add(glare)
   this.project=(object,y)=>{
    const p=new T.Vector3(0,y,0).applyMatrix4(object.matrixWorld)
    p.project(this.camera)
    return {x:(p.x+1)*stationWidth/2,y:(1-p.y)*stationHeight/2}
   }
  },
  turn(i){
   const to=i?-(i-1)*tau/8+Math.PI/9:Math.PI/8
   goal=yaw+Math.atan2(Math.sin(to-yaw),Math.cos(to-yaw))
   this.refresh()
  },
  hit(x,y){
   if(!this.hole)return
   if(Math.hypot(x-this.hole.x,y-this.hole.y)<this.hole.r*1.16)return model.abyss()
   let best=Infinity,pick=-1
   projection.forEach(({x:cx,y:cy},i)=>{
    const d=Math.hypot(x-cx,(y-cy)*(i?1:.58))
    if(d<best&&d<Math.max(23,(i?24:28)*this.center.scale)){best=d;pick=i}
   })
   if(pick>=0)model.select(pick)
  },
  frame(t,camera,paused){
   this.camera=camera
   const now=performance.now(),dt=Math.min(1,(now-last)/1000);last=now
   this.depart(now)
   const i=model.index
   yaw+=(goal-yaw)*(paused?1:1-Math.exp(-dt*7))
   belt.rotation.y=yaw
   const pulse=paused?0:Math.max(0,1-(now-model.impact)/720)
   const charge=model.charging&&!paused ? .5+.5*Math.sin(now*.016):0
   const power=model.power
   this.intensity=Math.min(1,.49+.31*power+.25*pulse+.16*charge)
   const growth=1+.11*pulse+.045*charge
   this.pump.scale.set(.85,.99+.30*power+model.stage(0)*.043,.85).multiplyScalar(!i?growth:1)
   for(let n=1;n<9;n++){
    const g=sites[n],tier=model.stage(n)
    g.userData.level(tier)
    g.scale.set(1,.87+tier*.065,1).multiplyScalar(i===n?growth:1)
    lights[n-1].material.opacity=.18+(n===i ? .45:0)+.06*Math.sin(t*3+n)
   }
   for(const [g,speed,axis] of rotors)g.rotation[axis]=t*speed
   for(let j=0;j<48;j++){
    const a=j*tau/8,f=(t*.43+j/48*8)%1
    const r=36+f*34
    pad.position.set(Math.sin(a)*r,2.5,Math.cos(a)*r)
    pad.rotation.y=a;pad.scale.set(.88,.55,1.6);pad.updateMatrix();packets.setMatrixAt(j,pad.matrix)
   }
   packets.instanceMatrix.needsUpdate=true
   camera.updateMatrixWorld();belt.parent.updateMatrixWorld(true)
   sites.forEach((g,j)=>projection[j]=this.project(g,j?17:35))
   const a=yaw+tau*(i-1)/8
   focus.position.set(i?Math.sin(a)*85:0,2.5,i?Math.cos(a)*85:0)
   focus.scale.setScalar(i?1:1.65)
   flash.position.copy(focus.position);flash.position.y=i?23:42
   flash.material.opacity=pulse*2+charge*.47
   glare.position.copy(flash.position);glare.position.y+=21
   glare.intensity=(1450+charge*3600+9000*pulse)*this.center.scale**1.5
   glare.distance=this.center.scale*68
   model.track(projection[i])
  }
 }
 return view
}
