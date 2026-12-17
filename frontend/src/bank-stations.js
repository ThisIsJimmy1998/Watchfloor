// Small civilian stopping places on the two sand cays. Each route is
// drawn in the local metre frame of the island it traverses.
import {porch,picnic,laundry,rainTank,store,racks} from './bank-courtyard.js';
import {trail,lantern} from './bank-trail.js';
import {P,paint} from './target-works.js';
import {solarBank,helipad} from './scenic-props.js';

const dust = paint(0xb4a58b,P.sandbag);

function pad(d,x,z,yaw,size,seed) {
  helipad(d,x,z,{yaw,size,seed});
  d.claim(x,z,size,size,2.83,yaw);
}
function panels(d,x,z,length,width,yaw,seed) {
  solarBank(d,x,z,{length,width,yaw,seed});
  d.claim(x,z,length,width,.86,yaw);
}

// A footpath crosses the clearing and a second sandy track leads
// through the darker palms to the little group of huts in the south.
export function groveHouses(d,trips=[]) {
  pad(d,3,-112,.764,15,46);
  trail(d,[[-78,-117],[-53,-115],[-39,-114],[-25,-118],[-19,-117],[-11,-114],[-7,-114]],1.19,{
    trips,posts:[26,-62],walkers:[{variant:4,phase:.32,speed:1.17,pause:18}],
  });
  trail(d,[[6,-103],[11,-98],[14,-90],[14,-78],[16,-66],[14,-44],[15,-19],[12,-3],
    [18,3],[25,14],[29,22],[40,24],[46,23],[54,24],[61,34],[83,34],[93,33]],1.24,{
    trips,posts:[-9,33,-65,102,-181],walkers:[
      {variant:3,phase:.28,speed:1.26,pause:14,side:.29},
      {variant:1,phase:.68,speed:1.14,pause:21,side:-.29},
    ],
  });
  trail(d,[[-45,-115],[-43,-126],[-47,-136],[-46,-146]],1.05);
  porch(d,16,22,11.8,9.1,1.48,23);
  porch(d,35,16,9.6,6.7,.38,19);
  porch(d,52,32,8.8,7.5,2.46,14);
  panels(d,65,24,13,9.1,.39,72);
  rainTank(d,42,12,1.47);
  picnic(d,33,30,.39);
  laundry(d,27,9,-.43,3);
  racks(d,63,15,.39);
  lantern(d,24.5,20,1.15,true);
  lantern(d,44,16,-.84,true);
  lantern(d,74,26,-.3);
  trail(d,[[20.6,24.1],[24.1,23],[29,22]],.9);
  trail(d,[[34.7,20.5],[34.3,23],[33.9,26],[33.4,29]],.9);
  trail(d,[[51.3,28.8],[51.8,26],[52.9,23.9]],.94);
}

export function cayHouses(d,trips=[]) {
  pad(d,108,-24,.287,16,87);
  trail(d,[[-73,13],[-40,12],[-14,5],[7,4],[39,-13],[71,-34],[85,-48],[108,-34]],1.47,{
    trips,posts:[-28,44,-90,141,-181],walkers:[
      {variant:3,phase:.71,speed:1.11,pause:8,side:-.28},
      {variant:0,phase:.44,speed:1.37,pause:12,side:.28},
    ],
  });
  trail(d,[[84.5,-49.72],[82,-59],[98,-61],[118,-64],[150,-75]],1.81,{
    trips,posts:[14,-63],walkers:[{variant:5,phase:.07,speed:1.36,pause:14}],
  });
  trail(d,[[-66,13],[-91,7],[-113,-18],[-116,-26]],1.05);
  d.plate(96,-74,34,26,dust,.008,.255);
  porch(d,91,-85,16,10,.244,38);
  porch(d,94,-72,12.3,10,.244,21);
  porch(d,128,-82,11.1,7.2,.289,30);
  panels(d,114,-84,11.3,6.3,.19,94);
  rainTank(d,78,-80,1.55);
  rainTank(d,141,-84,.88);
  picnic(d,106,-72,.23,P.roofDark);
  picnic(d,71,-52,.21);
  laundry(d,120,-73,.2,1);
  racks(d,77,-67,.17);
  store(d,67,-72,2.61,9.3,.23,P.roofGrey);
  store(d,71,-73,2.61,9.3,.23,P.roofGrey);
  store(d,-54,18,9.32,3.96,Math.PI+.29,P.roofDark);
  store(d,-30,16,9.32,3.96,Math.PI+.34,P.roofGreen);
  racks(d,-44,18,.15);
  lantern(d,73,-61,.1,true);
  lantern(d,114,-67,-1.7,true);
  lantern(d,97,-22,-1.24);
  trail(d,[[93,-67],[93.4,-64],[94.2,-60.3]],.95);
  trail(d,[[106,-70],[105,-62]],.95);
  trail(d,[[128,-78],[128,-71],[127,-67]],1.12);
  trail(d,[[66,-67],[66,-62],[68,-57],[71,-52]],1.13);
}
