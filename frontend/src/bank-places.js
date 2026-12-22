// Scenic coastlines for the exercise. Each place is centred on its
// inhabited cay so a close view can use the near shoreline in its chart.
export const banks = [
  {bank:'LOAITA', name:'Loaita Bank', lat:10.68, lon:114.43,
    box:[-4800,-4400,6400,4350], reach:23800},
  {bank:'NORTH-DANGER', name:'North Danger Reef', lat:11.42898, lon:114.33064,
    box:[-6100,-6900,9250,7400], reach:30000},
].map(p => ({...p, id:'BANK-'+p.bank, key:'BANK_'+p.bank.replaceAll('-','_'),
  extent_m:Math.max(p.box[2]-p.box[0],p.box[3]-p.box[1]), variant:'true', issued:0, deceivable:false}));
