// Three 28 m barrel vaults beside the fighter stands. The original row
// faces -V, so bay zero (open to the apron) is at the high-U end.
import fascia from './bautista-apron-fascia.js';
import doors from './bautista-apron-doors.js';
import {siteDetail} from './site-detail.js';

export function bautistaApron(g, F) {
  const front = F.apron.far + 24 - 36/2;
  const row = [92,120,148].map(u => [u,0,front]);
  siteDetail(g,'Bautista hangar frontage',fascia,row,F);
  siteDetail(g,'Bautista sliding doors',doors,row.slice(0,2),F);
}
