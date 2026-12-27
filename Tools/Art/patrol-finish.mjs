// Supplemental finish inside the original airborne fighter envelope.
// The author's ten overlapping petals per collar end in a 40 point lip.
// Continue the rhythm into the dark bore. No new light source or flame.
import {src} from './visitors.mjs';
const {aircraftKit,aircraftTone:tone,COAT}=await import(src+'aircraft-finish.js');
const {indexAirframe}=await import(src+'aircraft-lod.js');
const {strip}=await import(src+'traffic-aircraft.js');

export function patrolFinish() {
    const k=aircraftKit(), tau=2*Math.PI;
    // Keep each local sensor response tied to the parent surface in
    // target-vehicles.js. The liner and collar have different finishes.
    const alloy=rgb=>tone(rgb,1,.92,COAT.alloy);
    const bore=rgb=>tone(rgb,.3,1,COAT.alloy);
    for (const side of [-1,1]) {
        // Local metre coordinates in the original +Y-up aircraft frame.
        const at=(x,r,a)=>[x,2.37+r*Math.cos(a),1.23*side+r*Math.sin(a)];
        const lip=a=>.061*(1+Math.cos(10*a));
        const rim=(x,from,to,paint,depth=0)=>
            strip(k,(r,a)=>at(x+depth*(r-from),r,a),from,0,to-from,tau,paint,0,40);
        // Recessed rings, bevel and radial webs show at a rear aspect.
        // The original black end plate stays in place behind the rings.
        rim(-10.665,.150,.167,bore(0x35302d),-1.2);
        rim(-10.686,.167,.181,bore(0x211f20),1.5);
        rim(-10.678,.313,.334,bore(0x342d2b),-.77);
        rim(-10.694,.334,.351,bore(0x242121),.95);
        rim(-10.658,.425,.452,bore(0x362f2c),-1.);
        for (let i=0;i<10;i++) {
            const angle=i*tau/10;
            const tint=i%3===0?0x716b62:i%3===1?0x57595b:0x655d57;
            strip(k,(r,a)=>at(-10.657,r,a),.17,angle-.033,.258,.066,bore(0x292626),0,1);
            // Dull inner seal behind each scallop, inset from the rim.
            strip(k,(r,a)=>at(-10.976+lip(a),r,a),.456,angle+.008,.034,
                tau/10-.016,bore(i%2?0x48413e:0x514642),0,4);
            // Raised edges, locking tabs and the retaining band on the
            // fixed end of each petal catch different amounts of sky.
            strip(k,(u,a)=>at(-10.978+.603*u+lip(a)*(1-.44*u),.565+.124*u,a),
                0,angle-.023,1,.046,alloy(tint),0,1);
            strip(k,(u,a)=>at(-10.31+.112*u,.709-.009*u,a),
                0,angle-.059,1,.118,alloy(0x847b70),0,2);
        }
        strip(k,(u,a)=>at(-10.192+.042*u,.698+.004*u,a),0,0,1,tau,alloy(0x827b71),0,40);
    }
    return indexAirframe(k.geometry());
}
